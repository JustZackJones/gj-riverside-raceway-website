import { ContentWithIcon } from '@/components/ui/ui'
import BriefContentSection from '@/components/site/brief/brief.content.section'
import BriefContentSkeleton from '@/components/site/brief/brief.content.skeleton'
import RaceUpcomingEvent from '@/components/site/schedule/race.upcoming.event'
import { facebook } from '@/content/content'
import type { ScheduleEvent } from '@/lib/utils/track.schedule.utils'

export default function TrackUpcomingSchedule({ events, isLoading, placeholderRows }: {
    events: ScheduleEvent[]
    isLoading: boolean
    /** How many rows to show while loading */
    placeholderRows: number
}) {
    return (
        <BriefContentSection title="Upcoming Races" icon="fa-solid fa-flag-checkered">
            {isLoading && <BriefContentSkeleton label="Loading upcoming races..." rows={placeholderRows} />}
            {!isLoading && events.length === 0 && (
                <ContentWithIcon icon="fa-brands fa-facebook">{facebook.checkMeContent()}</ContentWithIcon>
            )}
            {!isLoading && events.map((event) => <RaceUpcomingEvent key={event.id} event={event} />)}
        </BriefContentSection>
    )
}
