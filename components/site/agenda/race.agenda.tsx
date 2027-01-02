'use client'
import { events } from '@/content/content';
import BriefContentSection from '@/components/site/brief/brief.content.section';
import RaceEventAgenda from '@/components/site/agenda/race.event.agenda';
import { SiteFaceBookMessageDisplayForPractice } from '../site.facebook.message.display';
import { getActiveRaceDays, getTrackDate } from '@/lib/utils/race.schedule';

export default function RaceAgenda() {
    const raceDays = getActiveRaceDays(getTrackDate(new Date(), events.timezone), events);
    return (
        <BriefContentSection title="Agenda" icon="fa-solid fa-clock">
            {raceDays.map(schedule => <RaceEventAgenda key={schedule.weekday} schedule={schedule} />)}
            <SiteFaceBookMessageDisplayForPractice/>
        </BriefContentSection>
    )
}
