import { ReactNode } from 'react'
import RaceAwards from '@/components/site/awards/race.awards'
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

// Explorer cards fill the whole band on phones, from edge to edge
const EXPLORER = `${ALTERNATING} max-md:py-0 md:px-4`

type HomeProps = {
    /** ?results=<LiveTime event id> opens the results on that event, and ?awards shows the awards */
    searchParams: Promise<Record<string, string | string[] | undefined>>
}

export default async function Home({ searchParams }: HomeProps) {
    const { results, awards } = await searchParams
    const resultsEventId = parseInt(String(results), 10) || undefined

    return (
        <>
            <SiteHomeBanner />
            <section>
                <SiteHomeOverview />
                {/* The gap is a pause between the full width sections on phones, so it's clear where each one starts */}
                <div className="flex flex-col bg-gray-200 max-md:gap-6">
                    {awards !== undefined && <Band className={`race-awards ${ALTERNATING}`}><RaceAwards /></Band>}
                    <Band className={`class-rules ${EXPLORER}`}><TrackRules /></Band>
                    <Band className={`race-results ${EXPLORER}`}><RaceEventRoundClassSelector initialEventId={resultsEventId} /></Band>
                </div>
                {/* Always gray, to stand apart from the white footer */}
                <Band className="track-socials bg-gray-200 md:px-4"><TrackSocialsContainer /></Band>
            </section>
        </>
    )
}
