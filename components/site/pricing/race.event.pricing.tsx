'use client'
import { getRaceDescription, getRaceIcon, getWeekdayLabel, RaceDaySchedule } from '@/lib/utils/race.schedule';
import BriefContentRow from '@/components/site/brief/brief.content.row';

export default function RaceEventPricing({schedule}: {schedule: RaceDaySchedule}) {
    const event = schedule.profile;
    return (
        <BriefContentRow icon={getRaceIcon(event)} iconDescription={getRaceDescription(schedule)}
            chipClass={event.chipClass} name={getWeekdayLabel(schedule.weekday)}
            titleClassName="min-w-0 flex-1 text-sm font-normal"
            subtext={`$${event.additional} each additional class`}>
            ${event.entry} for first class
        </BriefContentRow>
    )
}
