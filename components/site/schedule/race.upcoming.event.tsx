'use client'
import BriefContentRow from '@/components/site/brief/brief.content.row';
import { ScheduleEvent } from '@/lib/utils/track.schedule.utils';
import { getRaceDescription } from '@/lib/utils/race.schedule';
import TimeUtils from '@/lib/utils/time';

export default function RaceUpcomingEvent({event}: {event: ScheduleEvent}) {
    let dateString = TimeUtils.getShortDateString(event.start);
    let opensAt = TimeUtils.formatTimeFromString(event.raceSchedule.profile.doorsOpen);
    return (
        <BriefContentRow icon={event.statusIcon} iconDescription={getRaceDescription(event.raceSchedule)}
            subtext={`${dateString} - Doors Open at ${opensAt}`}>
            {event.title}
        </BriefContentRow>
    )
}
