'use client'
import { ContentWithIcon } from '@/components/ui/ui'
import styles from './site.info.content.module.css'

type SiteInfoContentProps = {
    aIcon?: string;
    aIconDescription?: string;
    a: React.JSX.Element | string;
    b?: React.JSX.Element | string;
    c?: React.JSX.Element | string;
    d?: React.JSX.Element | string;
}
export default function SiteInfoContent({aIcon, aIconDescription, a, b, c, d}: SiteInfoContentProps) {
    return (
        <div className={styles.content}>
            <div className={`${styles.row} font-bold text-xl`}>
                {aIcon ? <ContentWithIcon icon={aIcon} iconDescription={aIconDescription}>
                    <span tabIndex={0} className={styles.scroll}>{a}</span>
                </ContentWithIcon> : <span tabIndex={0} className={styles.scroll}>{a}</span>}
            </div>
            {b && <div className={`${styles.row} font-bold text-lg`}>
                <div tabIndex={0} className={styles.scroll}>{b}</div>
            </div>}
            {c && <div className={`${styles.row} text-md`}>
                <div tabIndex={0} className={styles.scroll}>{c}</div>
            </div>}
            {d && <div className={`${styles.row} text-sm`}>
                <div tabIndex={0} className={styles.scroll}>{d}</div>
            </div>}
        </div>
    )
}