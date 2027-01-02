'use client'
import BriefContentRow from '@/components/site/brief/brief.content.row'
import BriefContentSection from '@/components/site/brief/brief.content.section'
import RaceDay from '@/components/site/race-days/race.day'
import { events, facebook, products } from '@/content/content'
import type { RaceDaySchedule } from '@/lib/utils/race.schedule'

/** When each race day runs and what it costs, then practice and anything else to pay for */
export default function RaceDays({ raceDays }: { raceDays: RaceDaySchedule[] }) {
    const { practice } = events
    const { transponder } = products
    return (
        <BriefContentSection title="Race Days" icon="fa-solid fa-calendar-days">
            {raceDays.map((schedule) => <RaceDay key={schedule.weekday} schedule={schedule} />)}
            <hr className="w-full border-gray-300" />
            <BriefContentRow icon={practice.icon} chipClass={practice.chipClass} name={practice.name}
                subtext={<>Message {facebook.primaryContactContent()} for practice.</>}>
                ${practice.entry} for entry
            </BriefContentRow>
            <BriefContentRow icon={transponder.icon} chipClass={transponder.chipClass} name={transponder.name} subtext={transponder.brief}>
                ${transponder.price} each
            </BriefContentRow>
        </BriefContentSection>
    )
}
