'use client'
import { getRaceDescription, getRaceIcon, getRaceLabel, RaceDaySchedule } from '@/lib/utils/race.schedule';
import BriefContentRow from '@/components/site/brief/brief.content.row';

export default function RaceEventPricing({schedule}: {schedule: RaceDaySchedule}) {
    const event = schedule.profile;
    return (
        <BriefContentRow icon={getRaceIcon(event)} iconDescription={getRaceDescription(schedule)}
            subtext={`$${event.additional} each additional class`}>
            {getRaceLabel(schedule)}: ${event.entry} for first class
        </BriefContentRow>
    )
}
