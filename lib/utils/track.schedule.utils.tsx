import API from "@/lib/api/api"
import { events } from "@/content/events"
import { livetime } from "@/content/livetime"
import { getRaceDate, getRaceIcon, getRaceInstant, getTrackDate, resolveRaceSchedule, ResolvedRaceSchedule } from './race.schedule'
export type ScheduleEventStatus = 'cancelled' | 'finished' | 'upcoming' | 'registering' | 'running' | 'today';
type EventTimingInput = {
    start: Date | string;
    end: Date | string;
    cancelled: boolean;
    raceSchedule?: ResolvedRaceSchedule;
};

export interface RawScheduleEvent extends EventTimingInput {
    id: number;
    name: string;
    description?: string | null;
    livetimeID?: number | null;
    liveTimeEvent?: {
        id: number;
        entries?: number | null;
        drivers?: number | null;
        laps?: number | null;
    } | null;
}

export default class TrackScheduleUtils {

    static getEventSchedule(event: Pick<EventTimingInput, 'start' | 'raceSchedule'>): ResolvedRaceSchedule {
        return event.raceSchedule ?? resolveRaceSchedule(getRaceDate(event.start), events);
    }

    //Checks if the event was cancelled
    static eventIsCancelled(event: EventTimingInput): boolean {
        return event.cancelled === true
    }
    //Checks if the event has finished (based on end date)
    static eventIsFinished(event: EventTimingInput, now: Date = new Date()): boolean {
        return getRaceDate(event.end) < getTrackDate(now, events.timezone);
    }

    //Based on the agenda, check if the event is in the "registering" phase
    static eventIsRegistering(event: EventTimingInput, now: Date = new Date()): boolean {
        const schedule = this.getEventSchedule(event);
        const opensAt = getRaceInstant(schedule.date, schedule.profile.doorsOpen, events.timezone);
        const registeringEnds = getRaceInstant(schedule.date, schedule.profile.racingStart, events.timezone);
        return !event.cancelled && now >= opensAt && now < registeringEnds;
    }
        //Based on the agenda, check if the event is in the "running" phase
    static eventIsRunning(event: EventTimingInput, now: Date = new Date()): boolean {
        const schedule = this.getEventSchedule(event);
        const raceStart = getRaceInstant(schedule.date, schedule.profile.racingStart, events.timezone);
        return !event.cancelled && getTrackDate(now, events.timezone) === schedule.date && now >= raceStart;
    }
    //Checks if the event's scheduled racing start time has passed
    static eventHasStarted(event: EventTimingInput, now: Date = new Date()): boolean {
        const schedule = this.getEventSchedule(event);
        return now >= getRaceInstant(schedule.date, schedule.profile.racingStart, events.timezone);
    }
    //Checks if the event is happening today
    static eventIsToday(event: EventTimingInput, now: Date = new Date()): boolean {
        return getRaceDate(event.start) === getTrackDate(now, events.timezone);
    }
    //Checks if the event is happening tomorrow, by the track's calendar date
    static eventIsTomorrow(event: EventTimingInput, now: Date = new Date()): boolean {
        const tomorrow = new Date(`${getTrackDate(now, events.timezone)}T00:00:00Z`);
        tomorrow.setUTCDate(tomorrow.getUTCDate() + 1);
        return getRaceDate(event.start) === getRaceDate(tomorrow);
    }
    //Checks if the event is upcoming (based on start date)
    static eventIsUpcoming(event: EventTimingInput, now: Date = new Date()): boolean {
        return getRaceDate(event.start) > getTrackDate(now, events.timezone);
    }

    static getEventStatus(event: EventTimingInput, now: Date = new Date()): ScheduleEventStatus {
        if (this.eventIsCancelled(event))       return 'cancelled'
        else if (this.eventIsFinished(event, now))   return 'finished'
        else if (this.eventIsRegistering(event, now))return 'registering'
        else if (this.eventIsRunning(event, now))    return 'running'
        else if (this.eventIsToday(event, now))      return 'today'
        else                                    return 'upcoming'
    }

    static getEventStatusText(event: EventTimingInput, now: Date = new Date()): string {
        let status: string;
        const eventInfo = this.getEventSchedule(event).profile;
        if (!TrackScheduleUtils.eventIsToday(event, now)) status = eventInfo.venue === 'indoor' ? 'Indoor' : 'Outdoor'
        else {
            status = this.getEventStatus(event, now);
            status = status.charAt(0).toUpperCase() + status.slice(1); // Capitalize first letter
        }
        return status
    }

    static getEventStatusClassByName(status: ScheduleEventStatus): string {
        let base = `rounded min-w-[75px] flex items-center justify-center`
        if (status === 'cancelled')         return `${base} bg-red-100 text-red-800` 
        else if (status === 'finished')     return `${base} bg-green-100 text-green-800`
        else if (status === 'registering')  return `${base} bg-checkerboard text-white font-bold text-outline-black `
        else if (status === 'running')      return `${base} bg-checkerboard text-white font-bold text-outline-black `
        else if (status === 'today')        return `${base} bg-checkerboard text-white font-bold text-outline-black `
        else                                return `${base} bg-blue-100 text-blue-800`
    }

    static getEventStatusColorByName(status: ScheduleEventStatus): string {
        if (status === 'cancelled')         return '#ef4444' // red
        else if (status === 'finished')     return '#22c55e' // green
        else if (status === 'registering')  return '#ffffff' // white
        else if (status === 'running')      return '#ffffff' // white
        else if (status === 'today')        return '#ffffff' // white
        else                                return '#3b82f6' // blue
    }

    static getEventStatusIconByName(status: ScheduleEventStatus): string {
        if (status === 'cancelled')         return 'fa-solid fa-xmark-circle'
        else if (status === 'finished')     return 'fa-solid fa-check-circle'
        else if (status === 'registering')  return 'fa-solid fa-list-check'
        else if (status === 'running')      return 'fa-solid fa-forward'
        else if (status === 'today')        return 'fa-solid fa-calendar-check'
        else                                return 'fa-solid fa-calendar-day'
    }

    static getEventStatusClass(event: EventTimingInput, now: Date = new Date()): string {
        const eventInfo = this.getEventSchedule(event).profile;
        if (!TrackScheduleUtils.eventIsToday(event, now)) return eventInfo.chipClass
        else return this.getEventStatusClassByName(this.getEventStatus(event, now));
    }

    static getEventStatusColor(event: EventTimingInput, now: Date = new Date()): string {
        return this.getEventStatusColorByName(this.getEventStatus(event, now));
    }

    static getEventStatusIcon(event: EventTimingInput, now: Date = new Date()): string {
        const status = this.getEventStatus(event, now);
        return status === 'upcoming' || status === 'finished' || status === 'today'
            ? getRaceIcon(this.getEventSchedule(event).profile)
            : this.getEventStatusIconByName(status);
    }

    private static toBriefTitle(title: string): string {
        const maxLength = 20;
        const ellipsis = "...";
        if (title.length <= maxLength) return title.trim();

        const lastSpace = title.lastIndexOf(" ");
        // If the last space is within the last 10 chars, cut at the last space and add ellipsis
        if (lastSpace !== -1 && title.length - lastSpace <= 10) {
            return title.substring(0, lastSpace).trim() + ellipsis;
        }
        // Otherwise, chop and add ellipsis
        return title.substring(0, maxLength - ellipsis.length).trim() + ellipsis;
    }

    static formatEvents(rawEvents: RawScheduleEvent[], now: Date = new Date()): ScheduleEvent[] {
        return rawEvents.map(rawEvent => {
            const raceSchedule = resolveRaceSchedule(getRaceDate(rawEvent.start), events);
            const event = { ...rawEvent, raceSchedule };
            return {
                id: event.id,
                title: event.name,
                briefTitle: TrackScheduleUtils.toBriefTitle(event.name),
                start: new Date(event.start),
                end: new Date(event.end),
                cancelled: event.cancelled,
                description: event.description ?? undefined,
                raceSchedule,
                status: TrackScheduleUtils.getEventStatus(event, now),
                statusText: TrackScheduleUtils.getEventStatusText(event, now),
                statusColor: TrackScheduleUtils.getEventStatusColor(event, now),
                statusClass: TrackScheduleUtils.getEventStatusClass(event, now),
                statusIcon: TrackScheduleUtils.getEventStatusIcon(event, now),
                liveTimeId: event.liveTimeEvent?.id ?? event.livetimeID ?? undefined,
                entries: event.liveTimeEvent?.entries ?? undefined,
                drivers: event.liveTimeEvent?.drivers ?? undefined,
                laps: event.liveTimeEvent?.laps ?? undefined,
                link: event.livetimeID ? livetime.getResultLink(event.livetimeID) : undefined,
            };
        })
    }

    static formatAndSetEvents(rawEvents: RawScheduleEvent[], setterCallback: (events: ScheduleEvent[]) => void): ScheduleEvent[] {
        const events = TrackScheduleUtils.formatEvents(rawEvents);
        setterCallback(events);
        return events;
    }

    static getUpcomingEventsEvents(setterCallback: (events: ScheduleEvent[]) => void, includeCancelled: boolean = false, limit: number = 4): void {
        API.getUpcomingEvents(includeCancelled, limit).then((data) => {
            TrackScheduleUtils.formatAndSetEvents(data, setterCallback);
        })
    }
}

export interface ScheduleEvent {
    id: number
    title: string
    briefTitle: string
    start: Date
    end: Date
    cancelled: boolean
    description?: string
    status: ScheduleEventStatus
    statusText: string,
    statusColor: string
    statusClass: string
    statusIcon: string,
    raceSchedule: ResolvedRaceSchedule
    liveTimeId?: number
    entries?: number
    drivers?: number
    laps?: number
    link: string | undefined
}