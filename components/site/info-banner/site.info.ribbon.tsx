'use client'
import type { RaceProfile } from '@/lib/utils/race.schedule'
import type { SiteInfoStage } from './site.info.copy'
import styles from './site.info.ribbon.module.css'

type SiteInfoRibbonProps = {
    stage?: SiteInfoStage;
    session?: RaceProfile['session'];
    children: React.ReactNode;
}

/** Full-width dark strip whose color builds as the race gets closer. Without a stage it has no decoration */
export default function SiteInfoRibbon({ stage, session, children }: SiteInfoRibbonProps) {
    return (
        <div className={`track-info ${styles.ribbon}`} data-stage={stage} data-session={session}>
            {stage && <div className={styles.decoration} aria-hidden="true">
                <span className={`${styles.end} ${styles.left}`} />
                <span className={`${styles.end} ${styles.right}`} />
            </div>}
            <div className={styles.body}>{children}</div>
        </div>
    )
}

export function LiveBadge() {
    return <span className={styles.live}>Live</span>
}
