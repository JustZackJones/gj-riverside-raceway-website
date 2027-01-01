'use client'
import { useState, useEffect } from 'react'
import TrackScheduleUtils, { ScheduleEvent } from '@/lib/utils/track.schedule.utils'
import { ContentWithIcon, Column } from '@/components/ui/ui'
import BriefContentHeader from '@/components/site/brief/brief.content.header';
import BriefContentSkeleton from '@/components/site/brief/brief.content.skeleton';
import RaceUpcomingEvent from '@/components/site/schedule/race.upcoming.event';
import { facebook } from '@/content/content';

const MAX_UPCOMING_EVENTS = 4;

export default function TrackUpcomingSchedule({className, style, width = "350px"}: {className?: string, style?: React.CSSProperties, width?: string}) {
    const [events, setEvents] = useState<ScheduleEvent[]>([])
    const [isLoadingEvents, setIsLoadingEvents] = useState<boolean>(true);
    useEffect(TrackScheduleUtils.getUpcomingEventsEvents.bind(null, onUpcomingEventsLoaded, true, MAX_UPCOMING_EVENTS), [])

    function onUpcomingEventsLoaded(events: ScheduleEvent[]) {
        setEvents(events)
        setIsLoadingEvents(false);
    }

    function EventRows() {
        return (
            <>
                {isLoadingEvents && (
                    <BriefContentSkeleton label="Loading upcoming races..." rows={MAX_UPCOMING_EVENTS} />
                )}
                {!isLoadingEvents && events.length === 0 && (
                    <ContentWithIcon icon="fa-brands fa-facebook">
                        {facebook.checkMeContent()}
                    </ContentWithIcon>
                )}
                {events.map((event) => (
                    <RaceUpcomingEvent key={event.id} event={event} />
                ))}
            </>
        )
    }

    return (
        <Column className={className} style={{maxWidth: width, width, ...style}}>
            <BriefContentHeader icon="fa-solid fa-flag-checkered">Upcoming Races</BriefContentHeader>
            <EventRows/>
        </Column>
    )
}
