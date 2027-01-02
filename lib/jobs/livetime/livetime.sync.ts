import type { HTMLElement } from 'node-html-parser'
import { events as eventConfig } from '@/content/events'
import { livetime } from '@/content/livetime'
import Events from '@/lib/db/events'
import LiveTimeEvents from '@/lib/db/livetime'
import LiveTimeEventEntries from '@/lib/db/livetime.entries'
import LiveTimeEventRoundHeats from '@/lib/db/livetime.round.heats'
import LiveTimeEventRoundResults from '@/lib/db/livetime.round.results'
import LiveTimeEventRounds from '@/lib/db/livetime.rounds'
import ScrapeLogs from '@/lib/db/scrape.logs'
import type { ScrapePageType } from '@/generated/prisma/client'
import { EventPage, ListedEvent, ListedRace, parseEntryList, parseEventList, parseEventPage, parseHeatSheet, parseRaceResult } from '@/lib/jobs/livetime/livetime.pages'
import RequestQueue, { RequestQueueOptions } from '@/lib/jobs/livetime/request.queue'
import { getFinalCheckTime, needsCheck } from '@/lib/jobs/livetime/sync.rules'
import Logger from '@/lib/utils/logger'
import { getRaceDate, getRaceInstant, getTrackDate } from '@/lib/utils/race.schedule'
import { ScraperUtils } from '@/lib/utils/scraper.utils'
import TrackScheduleUtils from '@/lib/utils/track.schedule.utils'

const SECOND = 1000
const MINUTE = 60 * SECOND
const HOUR = 60 * MINUTE

const QUEUE_OPTIONS: RequestQueueOptions = {
    urgentGap: [2 * SECOND, 6 * SECOND],
    normalGap: [5 * SECOND, 15 * SECOND],
    retryDelay: 30 * SECOND,
    overloadPause: 10 * MINUTE,
    maxAttempts: 3,
}

/** How long to leave an event alone after part of it couldn't be fetched. Doesn't apply on race day. */
const FAILED_EVENT_DELAY = 6 * HOUR

type PageTask = { key: string, type: ScrapePageType, path: string, save: (html: HTMLElement) => Promise<void> }

/**
 * Keeps the database matching LiveTime RC, requesting only what's missing or has changed:
 *
 *   event list  -> every event. Queues the ones that are new, recent, or not fully saved yet.
 *   event page  -> its rounds and completed races. Queues whatever isn't saved yet:
 *     entry list, heat sheets, race results
 *
 * The queue is only kept in memory. After a restart, comparing with the database finds what's left to do,
 * so an empty database, a half filled one and a complete one all work the same way.
 */
export default class LiveTimeSync {
    private logger = new Logger('LiveTimeSync')
    private queue: RequestQueue
    /** Events that have pages in the queue, and how many */
    private pagesLeft = new Map<number, { count: number, failed: boolean }>()
    private failedUntil = new Map<number, number>()

    constructor(queueOptions: RequestQueueOptions = QUEUE_OPTIONS) {
        this.queue = new RequestQueue(queueOptions)
    }

    start(): void {
        this.logger.info('Starting')
        this.queueEventList()
        this.repeat(30 * MINUTE, 5 * MINUTE, async () => this.queueEventList())
        this.repeat(5 * MINUTE, 45 * SECOND, () => this.queueTodaysEvents())
    }

    /** Runs something over and over, at times that vary randomly by up to the jitter in either direction */
    private repeat(interval: number, jitter: number, run: () => Promise<void>): void {
        setTimeout(async () => {
            await run().catch((error) => this.logger.error(`${error}`))
            this.repeat(interval, jitter, run)
        }, interval + (Math.random() * 2 - 1) * jitter)
    }

    /** Requests a page and saves what's on it, and adds it to the server log and the ScrapeLog table */
    private async scrape(type: ScrapePageType, path: string, eventID: number | null, save: (html: HTMLElement) => Promise<void>): Promise<void> {
        const url = livetime.getLink(path)
        const startedAt = Date.now()
        const log = async (error?: string) => {
            const durationMs = Date.now() - startedAt
            this.logger.info(`Scraped ${type} ${url} in ${durationMs}ms${error ? `, but it failed: ${error}` : ''}`)
            await ScrapeLogs.create({ type, url, liveTimeEventID: eventID, succeeded: !error, error, durationMs })
                .catch((logError) => this.logger.error(`Logging ${url} failed: ${logError}`))
        }

        try {
            await save(await ScraperUtils.scrapeAsHTML(url))
        } catch (error) {
            await log(String(error))
            throw error
        }
        await log()
    }

    queueEventList(): void {
        this.queue.add({ key: 'event list', urgent: true, order: Infinity, run: () => this.scrape('EVENT_LIST', livetime.eventsPath, null, (html) => this.syncEventList(html)) })
    }

    /** Today's events, from when doors open. Just one page each, unless a race has finished since the last time. */
    private async queueTodaysEvents(): Promise<void> {
        for (const event of await Events.getToday()) {
            const { date, profile } = TrackScheduleUtils.getEventSchedule(event)
            const doorsOpen = getRaceInstant(date, profile.doorsOpen, eventConfig.timezone)
            if (event.livetimeID && new Date() >= doorsOpen) this.queueEvent(event.livetimeID, event.start)
        }
    }

    private async syncEventList(html: HTMLElement): Promise<void> {
        const listedEvents = parseEventList(html)
        const savedEvents = new Map((await Events.getMany() as Awaited<ReturnType<typeof Events.getVisible>>).map((event) => [event.livetimeID, event]))
        const now = new Date()

        let queuedCount = 0
        for (const listed of listedEvents) {
            try {
                const saved = savedEvents.get(listed.id)
                const isSaved = saved?.liveTimeEvent && saved.name === listed.name
                    && saved.start.getTime() === listed.date.getTime() && saved.end.getTime() === listed.date.getTime()
                    && saved.liveTimeEvent.entries === listed.entries && saved.liveTimeEvent.drivers === listed.drivers
                if (!isSaved) await this.saveListedEvent(listed)

                const syncedAt = isSaved ? saved.liveTimeEvent!.syncedAt : null
                if (needsCheck(listed.date, syncedAt, now, eventConfig.timezone) && this.queueEvent(listed.id, listed.date)) queuedCount++
            } catch (error) {
                this.logger.error(`Saving event ${listed.id} failed: ${error}`)
            }
        }
        this.logger.info(`Found ${listedEvents.length} events, and queued ${queuedCount} to check`)
    }

    private async saveListedEvent({ id, name, date, entries, drivers }: ListedEvent): Promise<void> {
        // No longer known to be up to date, now that something about it changed
        await LiveTimeEvents.upsert(id, { id, name, entries, drivers, startedAt: date, syncedAt: null })
        await Events.upsertByLiveTimeId(id, { livetimeID: id, name, start: date, end: date })
    }

    /** @returns Whether it was queued. It isn't while its last check is still being worked on. */
    private queueEvent(id: number, date: Date): boolean {
        const today = getTrackDate(new Date(), eventConfig.timezone)
        const isToday = getRaceDate(date) === today
        if (this.pagesLeft.has(id)) return false
        if (!isToday && Date.now() < (this.failedUntil.get(id) ?? 0)) return false

        this.queue.add({
            key: `event ${id}`,
            urgent: isToday,
            order: date.getTime(),
            run: () => this.scrape('EVENT', `${livetime.resultsPath}${id}`, id, (html) => this.syncEvent(html, id, date, isToday)),
            onDone: (succeeded) => { if (!succeeded) this.failedUntil.set(id, Date.now() + FAILED_EVENT_DELAY) },
        })
        return true
    }

    private async syncEvent(html: HTMLElement, id: number, date: Date, urgent: boolean): Promise<void> {
        const checkedAt = new Date()
        const page = parseEventPage(html, id, eventConfig.timezone)
        const saved = await LiveTimeEvents.getSavedState(id)

        await LiveTimeEvents.update(id, { track: page.track, laps: page.laps })
        await LiveTimeEventRounds.save(page.rounds)

        const tasks = this.getMissingPages(id, page, saved, checkedAt >= getFinalCheckTime(date, eventConfig.timezone))
        if (tasks.length === 0) return this.finishEvent(id, page, checkedAt)

        this.logger.info(`Event ${id} has ${tasks.length} pages to fetch`)
        const progress = { count: tasks.length, failed: false }
        this.pagesLeft.set(id, progress)
        for (const { key, type, path, save } of tasks) {
            this.queue.add({
                key, urgent,
                order: date.getTime(),
                run: () => this.scrape(type, path, id, save),
                onDone: async (succeeded) => {
                    progress.count--
                    progress.failed ||= !succeeded
                    if (progress.count > 0) return

                    this.pagesLeft.delete(id)
                    if (progress.failed) this.failedUntil.set(id, Date.now() + FAILED_EVENT_DELAY)
                    else await this.finishEvent(id, page, checkedAt)
                },
            })
        }
    }

    private getMissingPages(id: number, page: EventPage, saved: Awaited<ReturnType<typeof LiveTimeEvents.getSavedState>>, isFinalCheck: boolean): PageTask[] {
        const savedResults = saved.rounds.flatMap((round) => round.results)
        const savedTimes = new Map(savedResults.map((result) => [result.raceResultID, result.completedAt?.getTime()]))
        const heatSheetRaces = new Map(saved.rounds.map((round) => [round.roundID, new Set(round.heats.map((heat) => heat.raceResultID))]))

        // LiveTime doesn't show that a result was corrected, other than by the event's total laps
        let races = page.races.filter((race) => race.completedAt && savedTimes.get(race.id) !== race.completedAt.getTime())
        const savedLaps = savedResults.reduce((total, result) => total + (result.laps ?? 0), 0)
        if (races.length === 0 && isFinalCheck && savedLaps !== page.laps) races = page.races

        // A heat sheet links to its races once they finish, so one without all of the links is out of date
        const rounds = page.rounds.filter(({ roundID }) => {
            const linkedRaces = heatSheetRaces.get(roundID)
            return !linkedRaces?.size || page.races.some((race) => race.roundID === roundID && !linkedRaces.has(race.id))
        })

        const tasks: PageTask[] = [
            ...races.map((race) => ({
                key: `race ${race.id}`, type: 'RACE_RESULT' as const, path: `results/?p=view_race_result&id=${race.id}`,
                save: (html: HTMLElement) => this.saveRace(race, parseRaceResult(html, race), savedTimes.has(race.id)),
            })),
            ...rounds.map(({ roundID }) => ({
                key: `round ${roundID}`, type: 'HEAT_SHEET' as const, path: `results/?p=view_heat_sheet&id=${roundID}`,
                save: async (html: HTMLElement) => {
                    const heats = parseHeatSheet(html, roundID)
                    if (heats.length > 0) await LiveTimeEventRoundHeats.replaceForRound(roundID, heats)
                },
            })),
        ]
        if (page.entryListPath && saved._count.eventEntries !== saved.entries) {
            tasks.push({
                key: `entries ${id}`, type: 'ENTRY_LIST', path: page.entryListPath,
                save: async (html) => {
                    const entries = parseEntryList(html, id)
                    if (entries.length > 0 || saved.entries === 0) await LiveTimeEventEntries.replaceForEvent(id, entries)
                },
            })
        }
        return tasks
    }

    private async saveRace(race: ListedRace, results: ReturnType<typeof parseRaceResult>, hasSavedResults: boolean): Promise<void> {
        if (results.length === 0 && hasSavedResults) throw new Error(`Race ${race.id} came back empty, so its saved results were kept`)
        await LiveTimeEventRoundResults.replaceForRace(race.id, results)
    }

    /** Once everything on LiveTime is saved, removes what's no longer there and marks the event as up to date */
    private async finishEvent(id: number, page: EventPage, checkedAt: Date): Promise<void> {
        const saved = await LiveTimeEvents.getSavedState(id)
        const listedRaces = new Set(page.races.map((race) => race.id))
        const listedRounds = new Set(page.rounds.map((round) => round.roundID))
        const oldRaces = [...new Set(saved.rounds.flatMap((round) => round.results.map((result) => result.raceResultID)))].filter((raceID) => !listedRaces.has(raceID))
        const oldRounds = saved.rounds.map((round) => round.roundID).filter((roundID) => !listedRounds.has(roundID))

        // An event that suddenly has nothing at all is more likely to be a problem on LiveTime than a real change
        if ((oldRaces.length > 0 && listedRaces.size === 0) || (oldRounds.length > 0 && listedRounds.size === 0)) {
            this.logger.warn(`Event ${id} has nothing on LiveTime anymore, so what's saved was kept`)
            this.failedUntil.set(id, Date.now() + FAILED_EVENT_DELAY)
            return
        }
        if (oldRaces.length > 0 || oldRounds.length > 0) {
            this.logger.warn(`Event ${id}: removing races [${oldRaces}] and rounds [${oldRounds}], which are no longer on LiveTime`)
            await LiveTimeEventRoundResults.deleteRaces(oldRaces)
            await LiveTimeEventRounds.delete(oldRounds)
        }
        await LiveTimeEvents.update(id, { syncedAt: checkedAt })

        const savedLaps = saved.rounds.flatMap((round) => round.results).filter((result) => listedRaces.has(result.raceResultID)).reduce((total, result) => total + (result.laps ?? 0), 0)
        this.logger.info(`Event ${id} is up to date`)
        if (savedLaps !== page.laps) this.logger.warn(`Event ${id} has ${savedLaps} laps saved, but LiveTime counts ${page.laps}`)
    }
}
