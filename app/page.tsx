'use client'

import TrackSocialsContainer from '@/components/site/socials/track.socials.container'
import SiteHomeBanner from '@/components/site/site.home.banner'

import { Row } from '@/components/ui/ui'

import TrackUpcomingSchedule from '@/components/site/schedule/track.upcoming.schedule'
import RacePricing from '@/components/site/pricing/race.pricing'
import RaceAgenda from '@/components/site/agenda/race.agenda'
import SiteInfoBanner from '@/components/site/info-banner/site.info.banner'
import RaceAwards from '@/components/site/awards/race.awards'
import TrackRules from '@/components/site/rules/track.rules'
import RaceEventRoundClassSelector from '@/components/site/results/race.event.round.class.selector'

export default function Home() {

    function FullWidthRow({children, className}: {children: React.ReactNode, className?: string}) {
        return (
            <Row collapsible fullWidth justify="center" align="center" className={`${className} py-4`}>
                {children}
            </Row>
        )    
    }

    //A cell of the schedule, agenda & pricing grid. On phones it is a full width band with centered content
    function OverviewSection({children, className}: {children: React.ReactNode, className?: string}) {
        return (
            <div className={`min-w-0 px-3 py-4 md:p-0 ${className}`}>
                <div className='mx-auto max-w-[350px]'>{children}</div>
            </div>
        )
    }

    function checkQueryParam(param: string, readValue: boolean): string | boolean | null {
        if (typeof window !== 'undefined') {
            const params = new URLSearchParams(window.location.search);
            if (readValue) return params.get(param);
            return params.has(param);
        } else {
            if (readValue) return null;
            return false;
        }
    }

    function getQueryParam(param: string) { return checkQueryParam(param, true); }

    function hasQueryParam(param: string) { return checkQueryParam(param, false); }

    function getResultsEventId(): number | null {
        const value = getQueryParam('results');
        if (typeof value !== 'string') return null;

        const eventId = parseInt(value, 10);
        return Number.isFinite(eventId) ? eventId : null;
    }

    function withAwards() { return hasQueryParam('awards');}

    let whiteRow = true;
    //Alternate row colors for the home page rows
    function getNextRowClass(whiteOverride: boolean | undefined = undefined): string {
        let isWhite = whiteOverride ?? whiteRow;
        const rowClass = isWhite ? 'bg-white' : 'bg-gray-200';
        whiteRow = !isWhite;
        return rowClass;
    }

    // Main body of the home page
    function SiteHomeBody() {
        const resultsEventId = getResultsEventId();

        return (
            <>
                {/* Home page banner is identical for any screen size*/}
                <SiteHomeBanner />
                <section>
                    {/* Dynamic Info Row is identical for any screen size */}
                    <SiteInfoBanner/>

                    {/* Schedule, agenda & pricing: full width bands on phones, two columns on tablets, three on larger screens.
                        The columns shrink to fit rather than wrapping */}
                    <div className={`grid grid-cols-1 justify-center md:grid-cols-[repeat(2,minmax(0,350px))] md:gap-x-8 md:gap-y-6 md:px-4 md:py-4 lg:grid-cols-[repeat(3,minmax(0,350px))] lg:gap-x-4 ${getNextRowClass(false)}`}>
                        <OverviewSection className='track-schedule md:row-span-2 lg:row-span-1'>
                            <TrackUpcomingSchedule width='100%'/>
                        </OverviewSection>
                        <OverviewSection className='race-agenda bg-white md:bg-transparent'>
                            <RaceAgenda width='100%'/>
                        </OverviewSection>
                        <OverviewSection className='race-pricing'>
                            <RacePricing width='100%'/>
                        </OverviewSection>
                    </div>

                    {/* Awards Container */}
                    {withAwards() && (
                    <FullWidthRow className={`race-awards ${getNextRowClass()}`}>
                        <RaceAwards style={{margin: "0px auto"}}/>
                    </FullWidthRow>
                    )}

                    {/* Class Rules Container is identical for any screen size */}
                    <FullWidthRow className={`class-rules ${getNextRowClass()}`}>
                        <TrackRules style={{margin: '0px auto'}}/>
                    </FullWidthRow>

                    <FullWidthRow className={`race-results ${getNextRowClass()}`}>
                        <RaceEventRoundClassSelector
                            initialEventId={resultsEventId ?? undefined}
                            width="100%"
                            style={{margin: '0px auto', maxWidth: '1100px'}}
                        />
                    </FullWidthRow>

                    {/* Socials Container is identical for any screen size. Always gray, to stand apart from the white footer */}
                    <FullWidthRow className={`track-socials ${getNextRowClass(false)}`}>
                        <TrackSocialsContainer />
                    </FullWidthRow>
                </section>
            </>
        )
    }

    return (<SiteHomeBody/>)
}