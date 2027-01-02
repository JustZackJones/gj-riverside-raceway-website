import { ContentWithIcon } from '@/components/ui/ui'
import BriefContentSection from '@/components/site/brief/brief.content.section'
import BriefContentSkeleton from '@/components/site/brief/brief.content.skeleton'
import RaceUpcomingEvent from '@/components/site/schedule/race.upcoming.event'
import { facebook } from '@/content/content'
import type { ScheduleEvent } from '@/lib/utils/track.schedule.utils'

export default function TrackUpcomingSchedule({ events, isLoading, rows, rowsWhenWide }: {
    events: ScheduleEvent[]
    isLoading: boolean
    /** The most races to show on phones */
    rows: number
    /** The most races to show when the race days are beside them, at least as many as on phones */
    rowsWhenWide: number
}) {
    return (
        <BriefContentSection title="Upcoming Races" icon="fa-solid fa-flag-checkered">
            {isLoading && <BriefContentSkeleton label="Loading upcoming races..." rows={rows} />}
            {!isLoading && events.length === 0 && (
                <ContentWithIcon icon="fa-brands fa-facebook">{facebook.checkMeContent()}</ContentWithIcon>
            )}
            {!isLoading && events.slice(0, rowsWhenWide).map((event, index) => (
                <div key={event.id} className={`w-full ${index >= rows ? 'max-md:hidden' : ''}`}><RaceUpcomingEvent event={event} /></div>
            ))}
        </BriefContentSection>
    )
}
