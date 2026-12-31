'use client'
import { products, events } from '@/content/content';
import { Column } from '@/components/ui/ui'
import RaceEventPricing from '@/components/site/pricing/race.event.pricing';
import RaceProductPricing from '@/components/site/pricing/race.product.pricing';
import RacePracticePricing from '@/components/site/pricing/race.practice.pricing';
import BriefContentHeader from '@/components/site/brief/brief.content.header';
import { getActiveRaceDays, getTrackDate } from '@/lib/utils/race.schedule';

export default function RacePricing({className, style, width = "350px"}: {className?: string, style?: React.CSSProperties, width?: string}) {
    const raceDays = getActiveRaceDays(getTrackDate(new Date(), events.timezone), events);
    return (
        <Column className={className} style={{ maxWidth: width, width, ...style}}>
            <BriefContentHeader icon="fa-solid fa-dollar-sign">Pricing</BriefContentHeader>
            {raceDays.map(schedule => <RaceEventPricing key={schedule.weekday} schedule={schedule} />)}
            <RacePracticePricing practice={events.practice} />
            <RaceProductPricing product={products.transponder} />
        </Column>
    )
}
