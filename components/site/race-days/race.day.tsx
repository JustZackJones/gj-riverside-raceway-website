'use client'
import BriefContentRow from '@/components/site/brief/brief.content.row'
import { getRaceDescription, getRaceIcon, getWeekdayLabel, RaceDaySchedule } from '@/lib/utils/race.schedule'
import TimeUtils from '@/lib/utils/time'

/** The times and prices for one day of the week. Kept to three short lines, so that a week with several race days still fits on a phone. */
export default function RaceDay({ schedule }: { schedule: RaceDaySchedule }) {
    const { profile, weekday } = schedule
    const [doorsOpen, registrationClose, racingStart] = [profile.doorsOpen, profile.registrationClose, profile.racingStart]
        .map((time) => TimeUtils.formatTimeFromString(time))
    return (
        <BriefContentRow icon={getRaceIcon(profile)} iconDescription={getRaceDescription(schedule)}
            chipClass={profile.chipClass} name={getWeekdayLabel(weekday)}
            subtext={<>
                <span className="block">Opens at {doorsOpen} - Register by {registrationClose}</span>
                <span className="block"><b className="font-semibold text-black">${profile.entry}</b> first class, <b className="font-semibold text-black">${profile.additional}</b> each additional</span>
            </>}>
            {profile.venue === 'indoor' ? 'Indoor' : 'Outdoor'} racing at <b className="font-semibold">{racingStart}</b>
        </BriefContentRow>
    )
}
