'use client'
import { events } from '@/content/content';
import { Column } from '@/components/ui/ui'
import BriefContentHeader from '@/components/site/brief/brief.content.header';
import RaceEventAgenda from '@/components/site/agenda/race.event.agenda';
import { SiteFaceBookMessageDisplayForPractice } from '../site.facebook.message.display';
import { getActiveRaceDays, getTrackDate } from '@/lib/utils/race.schedule';

export default function RaceAgenda({className, style, width = "350px"}: {className?: string, style?: React.CSSProperties, width?: string}) {
    const raceDays = getActiveRaceDays(getTrackDate(new Date(), events.timezone), events);
    return (
        <Column className={className} style={{ maxWidth: width, width, ...style}}>
            <BriefContentHeader icon="fa-solid fa-clock">Agenda</BriefContentHeader>
            {raceDays.map(schedule => <RaceEventAgenda key={schedule.weekday} schedule={schedule} />)}
            <SiteFaceBookMessageDisplayForPractice/>
        </Column>
    )
}
