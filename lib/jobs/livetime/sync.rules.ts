import { getRaceDate, getRaceInstant, getTrackDate } from '@/lib/utils/race.schedule'

const UPCOMING_RECHECK_MS = 6 * 60 * 60 * 1000

/** Noon the day after a race. LiveTime is checked once more after this, to catch late results and corrections, and then no more. */
export function getFinalCheckTime(eventDate: Date, timezone: string): Date {
    const dayAfter = new Date(eventDate)
    dayAfter.setUTCDate(dayAfter.getUTCDate() + 1)
    return getRaceInstant(getRaceDate(dayAfter), '12:00', timezone)
}

/** Whether an event's page is worth requesting. syncedAt is when everything on it was last known to be saved. */
export function needsCheck(eventDate: Date, syncedAt: Date | null, now: Date, timezone: string): boolean {
    if (!syncedAt) return true

    const finalCheckTime = getFinalCheckTime(eventDate, timezone)
    if (now >= finalCheckTime) return syncedAt < finalCheckTime

    const isUpcoming = getRaceDate(eventDate) > getTrackDate(now, timezone)
    return !isUpcoming || now.getTime() - syncedAt.getTime() >= UPCOMING_RECHECK_MS
}
