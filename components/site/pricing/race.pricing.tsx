'use client'
import { products, events } from '@/content/content';
import RaceEventPricing from '@/components/site/pricing/race.event.pricing';
import RaceProductPricing from '@/components/site/pricing/race.product.pricing';
import RacePracticePricing from '@/components/site/pricing/race.practice.pricing';
import BriefContentSection from '@/components/site/brief/brief.content.section';
import { getActiveRaceDays, getTrackDate } from '@/lib/utils/race.schedule';

export default function RacePricing() {
    const raceDays = getActiveRaceDays(getTrackDate(new Date(), events.timezone), events);
    return (
        <BriefContentSection title="Pricing" icon="fa-solid fa-dollar-sign">
            {raceDays.map(schedule => <RaceEventPricing key={schedule.weekday} schedule={schedule} />)}
            <RacePracticePricing practice={events.practice} />
            <RaceProductPricing product={products.transponder} />
        </BriefContentSection>
    )
}
