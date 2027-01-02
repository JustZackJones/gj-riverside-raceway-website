'use client'
import BriefContentRow from '@/components/site/brief/brief.content.row';
import TrackScheduleUtils, { ScheduleEvent } from '@/lib/utils/track.schedule.utils';
import { getRaceDescription, getWeekdayLabel } from '@/lib/utils/race.schedule';
import TimeUtils from '@/lib/utils/time';

// The chip shows cancellations first, then the live status on race day, "Tomorrow" the day before, and otherwise the weekday
function getChip(event: ScheduleEvent): { name: string, chipClass: string } {
    const { profile, weekday } = event.raceSchedule;
    if (event.cancelled) return { name: 'Cancelled', chipClass: TrackScheduleUtils.getEventStatusClassByName('cancelled') };
    if (TrackScheduleUtils.eventIsToday(event)) return { name: event.statusText, chipClass: event.statusClass };
    if (TrackScheduleUtils.eventIsTomorrow(event)) return { name: 'Tomorrow', chipClass: `${profile.chipClass} font-bold` };
    return { name: getWeekdayLabel(weekday), chipClass: profile.chipClass };
}

export default function RaceUpcomingEvent({event}: {event: ScheduleEvent}) {
    let dateString = TimeUtils.getShortDateString(event.start);
    let opensAt = TimeUtils.formatTimeFromString(event.raceSchedule.profile.doorsOpen);
    let { name, chipClass } = getChip(event);
    return (
        <BriefContentRow icon={event.statusIcon} iconDescription={getRaceDescription(event.raceSchedule)}
            chipClass={chipClass} name={name}
            titleClassName="min-w-0 flex-1 text-sm font-normal"
            subtext={event.cancelled ? dateString : `${dateString} - Doors Open at ${opensAt}`}>
            {event.title}
        </BriefContentRow>
    )
}
