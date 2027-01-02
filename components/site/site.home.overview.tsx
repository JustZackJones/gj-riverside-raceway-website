'use client'

import SiteInfoBanner from '@/components/site/info-banner/site.info.banner'
import RaceDays from '@/components/site/race-days/race.days'
import TrackUpcomingSchedule from '@/components/site/schedule/track.upcoming.schedule'
import { events as eventConfig } from '@/content/events'
import API from '@/lib/api/api'
import useApi from '@/lib/api/use.api'
import { getActiveRaceDays, getTrackDate } from '@/lib/utils/race.schedule'
import TrackScheduleUtils, { ScheduleEvent } from '@/lib/utils/track.schedule.utils'

const MIN_UPCOMING_EVENTS = 6
const MAX_UPCOMING_EVENTS = 12

async function getUpcomingEvents() {
    return TrackScheduleUtils.formatEvents(await API.getUpcomingEvents(true, MAX_UPCOMING_EVENTS))
}

/** How many upcoming races are about as tall as the race days card beside them, so that neither card has a big empty space */
function getUpcomingRowsBeside(raceDayCount: number): number {
    // In pixels, with the gap below each row. Practice, transponders, the line above them and the button below them always follow the race days.
    const RACE_DAY = 76, UPCOMING_RACE = 56, OTHER_ROWS = 189
    const rows = Math.round((raceDayCount * RACE_DAY + OTHER_ROWS) / UPCOMING_RACE)
    return Math.min(MAX_UPCOMING_EVENTS, Math.max(MIN_UPCOMING_EVENTS, rows))
}

/** The next race. A cancelled one only counts when it's today or tomorrow, so that visitors hear about it in time. */
function getEventToAnnounce(events: ScheduleEvent[]): ScheduleEvent | undefined {
    return events.find((event) => !event.cancelled || TrackScheduleUtils.eventIsToday(event) || TrackScheduleUtils.eventIsTomorrow(event))
}

/** The next race, then the schedule & race days. Loads the upcoming events once for everything that shows them. */
export default function SiteHomeOverview() {
    const { data, isLoading } = useApi('events/upcoming', getUpcomingEvents)
    const events = data ?? []
    const raceDays = getActiveRaceDays(getTrackDate(new Date(), eventConfig.timezone), eventConfig)

    return (
        <>
            <SiteInfoBanner event={getEventToAnnounce(events)} isLoading={isLoading} />
            {/* Side by side from tablets up, as wide as the cards below */}
            <div id="schedule" className="bg-gray-200 md:px-4 md:pt-4">
                <div className="mx-auto grid max-w-[1100px] md:grid-cols-2 md:gap-4">
                    <TrackUpcomingSchedule events={events} isLoading={isLoading}
                        rows={MIN_UPCOMING_EVENTS} rowsWhenWide={getUpcomingRowsBeside(raceDays.length)} />
                    <RaceDays raceDays={raceDays} />
                </div>
            </div>
        </>
    )
}
