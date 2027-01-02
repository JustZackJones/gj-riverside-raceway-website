'use client'
import BriefContentRow from '@/components/site/brief/brief.content.row'
import BriefContentSection from '@/components/site/brief/brief.content.section'
import RaceDay from '@/components/site/race-days/race.day'
import SiteNewHere from '@/components/site/site.new.here'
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
            {/* Phones have this in the quick links bar instead */}
            <div className="hidden w-full md:block">
                <SiteNewHere iconClassName="text-gray-500"
                    className="flex min-h-11 w-full items-center justify-center gap-2 rounded-md border border-gray-300 bg-panel text-sm font-semibold hover:bg-gray-200" />
            </div>
        </BriefContentSection>
    )
}
