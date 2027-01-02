'use client'

import { ReactNode } from 'react'
import RaceAgenda from '@/components/site/agenda/race.agenda'
import SiteInfoBanner from '@/components/site/info-banner/site.info.banner'
import RacePricing from '@/components/site/pricing/race.pricing'
import TrackUpcomingSchedule from '@/components/site/schedule/track.upcoming.schedule'
import API from '@/lib/api/api'
import useApi from '@/lib/api/use.api'
import TrackScheduleUtils, { ScheduleEvent } from '@/lib/utils/track.schedule.utils'

const MAX_UPCOMING_EVENTS = 4

async function getUpcomingEvents() {
    return TrackScheduleUtils.formatEvents(await API.getUpcomingEvents(true, MAX_UPCOMING_EVENTS))
}

/** The next race. A cancelled one only counts when it's today or tomorrow, so that visitors hear about it in time. */
function getEventToAnnounce(events: ScheduleEvent[]): ScheduleEvent | undefined {
    return events.find((event) => !event.cancelled || TrackScheduleUtils.eventIsToday(event) || TrackScheduleUtils.eventIsTomorrow(event))
}

/** A cell of the grid. On phones it's a full width band with centered content. */
function OverviewCell({ children, className }: { children: ReactNode, className: string }) {
    return <div className={`min-w-0 px-3 py-4 md:p-0 ${className}`}>{children}</div>
}

/** The next race, then the schedule, agenda & pricing. Loads the upcoming events once for everything that shows them. */
export default function SiteHomeOverview() {
    const { data, isLoading } = useApi('events/upcoming', getUpcomingEvents)
    const events = data ?? []

    return (
        <>
            <SiteInfoBanner event={getEventToAnnounce(events)} isLoading={isLoading} />
            {/* One column on phones, two on tablets, and three on larger screens. The columns shrink to fit rather than wrapping. */}
            <div className="grid grid-cols-1 justify-center bg-gray-200 md:grid-cols-[repeat(2,minmax(0,350px))] md:gap-x-8 md:gap-y-6 md:px-4 md:py-4 lg:grid-cols-[repeat(3,minmax(0,350px))] lg:gap-x-4">
                <OverviewCell className="track-schedule md:row-span-2 lg:row-span-1">
                    <TrackUpcomingSchedule events={events} isLoading={isLoading} placeholderRows={MAX_UPCOMING_EVENTS} />
                </OverviewCell>
                <OverviewCell className="race-agenda bg-white md:bg-transparent"><RaceAgenda /></OverviewCell>
                <OverviewCell className="race-pricing"><RacePricing /></OverviewCell>
            </div>
        </>
    )
}
