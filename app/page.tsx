import { ReactNode } from 'react'
import { linkPreview } from '@/content/content'
import RaceEventRoundClassSelector from '@/components/site/results/race.event.round.class.selector'
import TrackRules from '@/components/site/rules/track.rules'
import SiteHomeBanner from '@/components/site/site.home.banner'
import SiteHomeOverview from '@/components/site/site.home.overview'
import SiteQuickLinks from '@/components/site/site.quick.links'
import TrackSocialsContainer from '@/components/site/socials/track.socials.container'

function Band({ children, className, id }: { children: ReactNode, className: string, id?: string }) {
    return <div id={id} className={`flex w-full flex-col items-center ${className}`}>{children}</div>
}

type HomeProps = {
    /** ?results=<LiveTime event id> opens the results on that event */
    searchParams: Promise<Record<string, string | string[] | undefined>>
}

export default async function Home({ searchParams }: HomeProps) {
    const { results } = await searchParams
    const resultsEventId = parseInt(String(results), 10) || undefined

    return (
        <>
            {/* The logos say this to visitors, and this says it to search engines and screen readers */}
            <h1 className="sr-only">{linkPreview.title}</h1>
            <SiteHomeBanner />
            <section>
                <SiteHomeOverview />
                {/* On phones the cards are full width with no gaps, since their dark title bars show where each one starts */}
                <div className="flex flex-col bg-gray-200 md:gap-4 md:p-4">
                    <Band id="rules" className="class-rules"><TrackRules /></Band>
                    <Band id="results" className="race-results"><RaceEventRoundClassSelector initialEventId={resultsEventId} /></Band>
                    <Band className="track-socials"><TrackSocialsContainer /></Band>
                </div>
            </section>
            <SiteQuickLinks />
        </>
    )
}
