// Turns LiveTime RC pages into database rows. These only read HTML, so they can be tested against saved pages.
// A page that doesn't look like expected throws, so that a LiveTime redesign can't be mistaken for "there are no results".
import type { HTMLElement } from 'node-html-parser'
import type { Prisma } from '@/generated/prisma/client'
import { getRaceInstant } from '@/lib/utils/race.schedule'

export type ListedEvent = { id: number, name: string, date: Date, entries: number, drivers: number }

/** completedAt is null if LiveTime doesn't show a time that we can read */
export type ListedRace = { id: number, roundID: number, completedAt: Date | null }

export type EventPage = {
    track: string
    laps: number
    entryListPath: string | null
    rounds: Prisma.LiveTimeEventRoundCreateManyInput[]
    races: ListedRace[]
}

const MONTHS = ['jan', 'feb', 'mar', 'apr', 'may', 'jun', 'jul', 'aug', 'sep', 'oct', 'nov', 'dec']

function getText(element: HTMLElement | null | undefined): string {
    return element?.text.replace(/\s+/g, ' ').trim() ?? ''
}

/** A whole number like "4,291". Null for anything else, including 0, which LiveTime uses for "none". */
function toNumber(text: string): number | null {
    return parseInt(text.replace(/,/g, ''), 10) || null
}

function getLinkId(link: HTMLElement | null | undefined): number | null {
    return toNumber(link?.getAttribute('href')?.match(/[?&]id=(\d+)/)?.[1] ?? '')
}

/** Seconds from "12.630", "4:05.040" or "83.32%" */
export function parseSeconds(text: string): number | null {
    const cleaned = text.replace(/[\s,%]/g, '')
    if (!/^(\d+:)*\d+(\.\d+)?$/.test(cleaned)) return null
    return cleaned.split(':').reduce((total, part) => total * 60 + parseFloat(part), 0)
}

/** Averages are repeated in a hidden element that LiveTime sorts by, so read just one of the two */
function parseCellSeconds(cell: HTMLElement): number | null {
    return parseSeconds(getText(cell.querySelector('.hidden') ?? cell))
}

/** The moment of a track-local time like "Dec 8, 2026 at 9:26pm" */
export function parseCompletedAt(text: string, timezone: string): Date | null {
    const match = text.match(/([a-z]{3})[a-z]* (\d{1,2}), (\d{4}) at (\d{1,2}):(\d{2}) ?(am|pm)/i)
    const month = match ? MONTHS.indexOf(match[1].toLowerCase()) + 1 : 0
    if (!match || !month) return null

    const hour = (parseInt(match[4], 10) % 12) + (match[6].toLowerCase() === 'pm' ? 12 : 0)
    const pad = (value: number | string) => String(value).padStart(2, '0')
    return getRaceInstant(`${match[3]}-${pad(month)}-${pad(match[2])}`, `${pad(hour)}:${match[5]}`, timezone)
}

/** Every event at the track, past and upcoming */
export function parseEventList(root: HTMLElement): ListedEvent[] {
    const table = root.querySelector('table#events')
    if (!table) throw new Error('The events page has no events table')

    return table.querySelectorAll('tbody tr').flatMap((row) => {
        const cells = row.querySelectorAll('td')
        const id = getLinkId(cells[0]?.querySelector('a'))
        // Like "2025-12-02 00:00:00". Read as UTC so that the calendar date doesn't depend on the server's timezone.
        const date = new Date(`${getText(cells[1]?.querySelector('span')).replace(' ', 'T')}Z`)
        if (!id || Number.isNaN(date.getTime())) return []

        return [{
            id, date,
            name: getText(cells[0]),
            entries: toNumber(getText(cells[2])) ?? 0,
            drivers: toNumber(getText(cells[3])) ?? 0,
        }]
    })
}

/** An event's rounds, and every race that has been completed so far */
export function parseEventPage(root: HTMLElement, liveTimeEventID: number, timezone: string): EventPage {
    const details = new Map(root.querySelectorAll('tr').map((row) => [getText(row.querySelector('th')), getText(row.querySelector('td'))]))
    if (!details.has('Race Track')) throw new Error(`The page for event ${liveTimeEventID} has no event details`)

    const links = root.querySelectorAll('a')
    const rounds = links.flatMap((link) => {
        const roundID = link.getAttribute('href')?.includes('view_heat_sheet') ? getLinkId(link) : null
        const name = getText(link)
        const qualifier = name.match(/^Qualifier Round (\d+)$/i)
        if (!roundID || !(qualifier || /^Main Events$/i.test(name))) return []
        return [{ roundID, liveTimeEventID, name, type: qualifier ? 'qualifier' : 'main', roundNumber: qualifier ? parseInt(qualifier[1], 10) : null }]
    })

    // The results table has a heading row for each round, followed by the round's races
    const races: ListedRace[] = []
    let roundID: number | undefined
    for (const row of root.querySelectorAll('tr')) {
        const heading = getText(row.querySelector('th'))
        if (heading) roundID = rounds.find((round) => round.name === heading)?.roundID

        const link = row.querySelectorAll('a').find((link) => link.getAttribute('href')?.includes('view_race_result'))
        const id = getLinkId(link)
        if (id && roundID) races.push({ id, roundID, completedAt: parseCompletedAt(getText(row.querySelectorAll('td')[1]), timezone) })
    }

    return {
        track: details.get('Race Track') ?? '',
        laps: toNumber(details.get('Total Race Laps') ?? '') ?? 0,
        entryListPath: links.find((link) => link.getAttribute('href')?.includes('view_entry_list'))?.getAttribute('href') ?? null,
        rounds, races,
    }
}

/** Who signed up for each class */
export function parseEntryList(root: HTMLElement, liveTimeEventID: number): Prisma.LiveTimeEventEntryCreateManyInput[] {
    return root.querySelectorAll('div.tab-pane table').flatMap((table) => {
        const className = getText(table.querySelector('.class_header'))
        return table.querySelectorAll('tbody tr').flatMap((row) => {
            const [numberCell, driverCell, transponderCell] = row.querySelectorAll('td')
            const entryNumber = toNumber(getText(numberCell))
            // The full name is hidden in front of the displayed one
            const hiddenName = getText(driverCell?.querySelector('.hidden'))
            const driverName = getText(driverCell).slice(hiddenName.length).trim() || hiddenName
            if (!className || !entryNumber || !driverName) return []
            return [{ liveTimeEventID, className, entryNumber, driverName, fullName: hiddenName || driverName, transponder: getText(transponderCell) || null }]
        })
    })
}

/** The lineup of every race in a round */
export function parseHeatSheet(root: HTMLElement, roundID: number): Prisma.LiveTimeEventRoundHeatCreateManyInput[] {
    const rows: Prisma.LiveTimeEventRoundHeatCreateManyInput[] = []
    let race: Pick<Prisma.LiveTimeEventRoundHeatCreateManyInput, 'className' | 'raceNumber' | 'heatNumber' | 'heatTotal' | 'raceResultID'> | null = null

    for (const row of root.querySelectorAll('table.heat_sheet tbody tr')) {
        const raceNumber = toNumber(getText(row.querySelector('.race_num')))
        if (raceNumber) {
            const title = getText(row.querySelector('.class_header'))
            const heat = title.match(/^(.*?) ?\(Heat (\d+)\/(\d+)\)$/i)
            race = {
                raceNumber,
                className: heat ? heat[1] : title,
                heatNumber: heat ? parseInt(heat[2], 10) : null,
                heatTotal: heat ? parseInt(heat[3], 10) : null,
                raceResultID: getLinkId(row.querySelector('.race_status a')),
            }
            continue
        }

        const cells = row.querySelectorAll('td')
        if (!race || cells.length < 4) continue

        const startingPosition = toNumber(getText(cells[0]))
        const carNumberText = getText(cells[1].querySelector('.car_num'))
        const driverName = getText(cells[1]).slice(carNumberText.length).trim()
        if (!startingPosition || !driverName) continue

        rows.push({
            ...race, roundID, startingPosition, driverName,
            carNumber: toNumber(carNumberText),
            transponder: getText(cells[3]) || null,
            seedNumber: toNumber(getText(cells[4])),
            seedResult: getText(cells[5]) || null,
        })
    }
    return rows
}

/** Every driver's result in one race */
export function parseRaceResult(root: HTMLElement, race: ListedRace): Prisma.LiveTimeEventRoundResultCreateManyInput[] {
    const table = root.querySelector('table.race_result')
    const className = getText(table?.querySelector('.class_header'))
    if (!table || !className) throw new Error(`The page for race ${race.id} has no results table`)

    return table.querySelectorAll('tbody tr').flatMap((row) => {
        const cells = row.querySelectorAll('td')
        if (cells.length < 13) return []

        const finishPosition = toNumber(getText(cells[0]))
        const driverName = getText(cells[1].querySelector('.driver_name'))
        if (!finishPosition || !driverName) return []

        // Like "53/4:05.040", or just one of the two
        const lapsAndTime = getText(cells[3]).split('/')
        const hasLaps = lapsAndTime.length > 1 || /^\d+$/.test(lapsAndTime[0])
        // The lap it was set on is in superscript, right after the time
        const fastestLapNumberText = getText(cells[5].querySelector('sup'))
        const fastestLapText = getText(cells[5])

        return [{
            roundID: race.roundID,
            raceResultID: race.id,
            completedAt: race.completedAt,
            className,
            raceNumber: toNumber(getText(table.querySelector('.race_num'))),
            finishPosition,
            driverName,
            carNumber: toNumber(getText(cells[1].querySelector('.car_num'))),
            driverLapDataID: toNumber(cells[1].querySelector('a.driver_laps')?.getAttribute('data-driver-id') ?? ''),
            qualifyingPosition: toNumber(getText(cells[2])),
            laps: hasLaps && /^\d+/.test(lapsAndTime[0].trim()) ? parseInt(lapsAndTime[0], 10) : null,
            totalTime: lapsAndTime.length > 1 ? parseSeconds(lapsAndTime[1]) : hasLaps ? null : parseSeconds(lapsAndTime[0]),
            behind: getText(cells[4]) || null,
            fastestLap: parseSeconds(fastestLapText.slice(0, fastestLapText.length - fastestLapNumberText.length)),
            fastestLapNumber: toNumber(fastestLapNumberText),
            avgLap: parseCellSeconds(cells[6]),
            avgTop5: parseCellSeconds(cells[7]),
            avgTop10: parseCellSeconds(cells[8]),
            avgTop15: parseCellSeconds(cells[9]),
            top3Consecutive: parseCellSeconds(cells[10]),
            stdDeviation: parseCellSeconds(cells[11]),
            consistency: parseCellSeconds(cells[12]),
        }]
    })
}
