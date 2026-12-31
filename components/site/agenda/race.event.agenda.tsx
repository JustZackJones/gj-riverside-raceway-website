'use client'
import { getRaceDescription, getRaceIcon, getRaceLabel, RaceDaySchedule } from '@/lib/utils/race.schedule';
import BriefContentRow from '@/components/site/brief/brief.content.row';
import TimeUtils from '@/lib/utils/time';

export default function RaceEventAgenda({schedule}: {schedule: RaceDaySchedule}) {
    const event = schedule.profile;
    let doorsOpenTime = TimeUtils.formatTimeFromString(event.doorsOpen);
    let registrationCloseTime = TimeUtils.formatTimeFromString(event.registrationClose);
    let racingStartTime = TimeUtils.formatTimeFromString(event.racingStart);

    return (
        <BriefContentRow 
            icon={getRaceIcon(event)} iconDescription={getRaceDescription(schedule)}
            subtext={`Opens at ${doorsOpenTime} - Registration closes at ${registrationCloseTime}`}>
            {getRaceLabel(schedule)}: Racing starts at {racingStartTime}
        </BriefContentRow>

    )
}
