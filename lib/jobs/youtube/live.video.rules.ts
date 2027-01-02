import type { YouTubeLiveVideo } from '@/lib/apis/google/youtube.api.client'
import { getRaceDate, getTrackDate } from '@/lib/utils/race.schedule'

/** Anything shorter is a false start, like a stream test or OBS crashing right away */
const MIN_DURATION_MS = 5 * 60 * 1000

type MatchableEvent = { id: number, start: Date, cancelled: boolean }

function getDayBefore(date: string): string {
    const day = new Date(`${date}T00:00:00Z`)
    day.setUTCDate(day.getUTCDate() - 1)
    return getRaceDate(day)
}

/**
 * Finds the event each live video is of, leaving out videos that aren't of any.
 * Goes by when the stream really started, since titles often still have the previous race's date.
 */
export function matchLiveVideos(videos: YouTubeLiveVideo[], events: MatchableEvent[], now: Date, timezone: string) {
    const eventsByDate = new Map(events.filter((event) => !event.cancelled).map((event) => [getRaceDate(event.start), event]))
    const streams = videos
        .filter((video) => (video.endedAt ?? now).getTime() - video.startedAt.getTime() >= MIN_DURATION_MS)
        .map((video) => ({ video, date: getTrackDate(video.startedAt, timezone) }))
    const streamedDates = new Set(streams.map(({ date }) => date))

    return streams.flatMap(({ video, date }) => {
        // LiveTime sometimes has an event a day early. Only assumed when nothing was streamed on that earlier day,
        // and never the other way around, since that's usually practice on the day before a race.
        const dayBefore = getDayBefore(date)
        const event = eventsByDate.get(date) ?? (streamedDates.has(dayBefore) ? undefined : eventsByDate.get(dayBefore))
        return event ? [{ ...video, trackEventID: event.id }] : []
    })
}
