'use client'

import type { ScheduleEvent } from '@/lib/utils/track.schedule.utils'
import { SiteFaceBookMessageDisplayForPractice } from '../site.facebook.message.display'
import SiteInfoContent from './site.info.content'
import { getSiteInfoCopy } from './site.info.copy'
import SiteInfoRibbon, { LiveBadge } from './site.info.ribbon'
import LiveTimeEventButton from '../buttons/livetime.event.button'
import { facebook } from '@/content/content'
import { Skeleton, SkeletonGroup } from '@/components/ui/ui'
import { getRaceDescription } from '@/lib/utils/race.schedule'

function SiteFacebook() { return (<SiteFaceBookMessageDisplayForPractice className="px-4"/>) }

function LoadingInfo() {
    return (
        <SiteInfoRibbon>
            <SiteInfoContent aIcon="skeleton h-5 w-5 rounded" c={<SiteFacebook/>}
                a={<SkeletonGroup label="Loading upcoming race..."><Skeleton className="h-6 w-72" /></SkeletonGroup>} />
        </SiteInfoRibbon>
    )
}

function DefaultInfo() {
    return (
        <SiteInfoRibbon>
            <SiteInfoContent aIcon="fa-brands fa-facebook" a={facebook.checkMeContent()} c={<SiteFacebook/>} />
        </SiteInfoRibbon>
    )
}

export function RaceInfo({event, now}: {event: ScheduleEvent, now?: Date}) {
    const copy = getSiteInfoCopy(event, now);
    if (!copy) return <DefaultInfo/>;

    const { stage, headline, detail } = copy;
    const isLive = stage === 'live';
    const isRaceDay = isLive || stage === 'today';
    return (
        <SiteInfoRibbon stage={stage} session={event.raceSchedule.profile.session}>
            <SiteInfoContent aIcon={isLive ? undefined : event.statusIcon} aIconDescription={getRaceDescription(event.raceSchedule)}
                a={isLive ? <><LiveBadge/>{headline}</> : headline} b={detail}
                c={isRaceDay ? undefined : <SiteFacebook/>}
                d={isRaceDay ? <LiveTimeEventButton event={event} /> : undefined} />
        </SiteInfoRibbon>
    )
}

export default function SiteInfoBanner({event, isLoading}: {event?: ScheduleEvent, isLoading: boolean}) {
    if (isLoading) return <LoadingInfo/>;
    return event ? <RaceInfo event={event}/> : <DefaultInfo/>;
}
