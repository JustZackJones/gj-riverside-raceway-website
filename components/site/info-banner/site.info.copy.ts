import TrackScheduleUtils, { ScheduleEvent } from '@/lib/utils/track.schedule.utils'
import { getRaceDate, getTrackDate } from '@/lib/utils/race.schedule'
import { events as eventConfig } from '@/content/events'
import TimeUtils from '@/lib/utils/time'

/** How close the race is. 'today' covers race day until racing starts */
export type SiteInfoStage = 'upcoming' | 'tomorrow' | 'today' | 'live';

export type SiteInfoCopy = {
    stage: SiteInfoStage;
    headline: string;
    detail?: string;
}

// Ex: Jan 2
function monthDay(event: ScheduleEvent): string {
    return TimeUtils.formatDate(event.start, 'MMM d');
}

// Ex: Saturday, Jan 9. The year is only included when it differs from the current year at the track
function raceDay(event: ScheduleEvent, now: Date): string {
    const sameYear = getRaceDate(event.start).slice(0, 4) === getTrackDate(now, eventConfig.timezone).slice(0, 4);
    return TimeUtils.formatDate(event.start, sameYear ? 'EEEE, MMM d' : 'EEEE, MMM d, yyyy');
}

/** Wording for the next race, based on how close it is. Null when there is nothing to announce */
export function getSiteInfoCopy(next: ScheduleEvent, now: Date = new Date()): SiteInfoCopy | null {
    if (next.cancelled) {
        if (TrackScheduleUtils.eventIsToday(next, now)) return { stage: 'upcoming', headline: `Today's race is cancelled` };
        if (TrackScheduleUtils.eventIsTomorrow(next, now)) return { stage: 'upcoming', headline: `Tomorrow's race, ${monthDay(next)}, is cancelled` };
        return null;
    }
    const { profile } = next.raceSchedule;
    const doorsOpen = `Doors open at ${TimeUtils.formatTimeFromString(profile.doorsOpen)}`;
    if (TrackScheduleUtils.eventIsToday(next, now)) {
        const status = TrackScheduleUtils.getEventStatus(next, now);
        if (status === 'registering') {
            return { stage: 'today', headline: 'Doors are open!', detail: `Racing starts at ${TimeUtils.formatTimeFromString(profile.racingStart)}` };
        }
        if (status === 'running') return { stage: 'live', headline: `We're racing right now!`, detail: 'Follow along live' };
        return { stage: 'today', headline: `It's race day!`, detail: doorsOpen };
    }
    if (TrackScheduleUtils.eventIsTomorrow(next, now)) {
        return { stage: 'tomorrow', headline: `We're racing tomorrow, ${monthDay(next)}!`, detail: doorsOpen };
    }
    if (TrackScheduleUtils.eventIsUpcoming(next, now)) {
        return { stage: 'upcoming', headline: `Next up: ${raceDay(next, now)}`, detail: profile.venue === 'indoor' ? 'Indoor racing' : 'Outdoor racing' };
    }
    return null;
}
