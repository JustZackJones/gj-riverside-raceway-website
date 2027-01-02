import { ReactNode } from 'react'
import RaceAwards from '@/components/site/awards/race.awards'
import LapClubs from '@/components/site/lap-clubs/lap.clubs'
import RaceEventRoundClassSelector from '@/components/site/results/race.event.round.class.selector'
import TrackRules from '@/components/site/rules/track.rules'
import SiteHomeBanner from '@/components/site/site.home.banner'
import SiteHomeOverview from '@/components/site/site.home.overview'
import TrackSocialsContainer from '@/components/site/socials/track.socials.container'

function Band({ children, className }: { children: ReactNode, className: string }) {
    return <div className={`flex w-full flex-col items-center py-4 ${className}`}>{children}</div>
}

// Alternates with the bands around it, whichever of them are shown
const ALTERNATING = 'odd:bg-white even:bg-gray-200'

type HomeProps = {
    /** ?results=<LiveTime event id> opens the results on that event, ?awards shows the awards,
     *  and ?preview shows sections that aren't ready for everyone yet */
    searchParams: Promise<Record<string, string | string[] | undefined>>
}

export default async function Home({ searchParams }: HomeProps) {
    const { results, awards, preview } = await searchParams
    const resultsEventId = parseInt(String(results), 10) || undefined

    return (
        <>
            <SiteHomeBanner />
            <section>
                <SiteHomeOverview />
                <div>
                    {awards !== undefined && <Band className={`race-awards ${ALTERNATING}`}><RaceAwards /></Band>}
                    {preview !== undefined && <Band className={`lap-clubs ${ALTERNATING}`}><LapClubs /></Band>}
                    <Band className={`class-rules ${ALTERNATING}`}><TrackRules /></Band>
                    <Band className={`race-results ${ALTERNATING}`}><RaceEventRoundClassSelector initialEventId={resultsEventId} /></Band>
                </div>
                {/* Always gray, to stand apart from the white footer */}
                <Band className="track-socials bg-gray-200"><TrackSocialsContainer /></Band>
            </section>
        </>
    )
}
