'use client'

import { useEffect, useState } from 'react'
import SiteNewHere from '@/components/site/site.new.here'
import { quickLinks } from '@/content/content'

const ITEM = 'flex h-14 flex-col items-center justify-center gap-1 text-xs font-semibold transition-colors active:bg-white/15 aria-[current]:bg-accent'
const ICON = 'text-lg leading-none'

/** The link to the part of the page being looked at, like "#rules". Undefined above, below and between those parts. */
function useCurrentSection(): string | undefined {
    const [current, setCurrent] = useState<string>()
    useEffect(() => {
        // Shrinks the watched area to a line a bit above the middle of the screen. Right where two sections meet, both are on it.
        const onLine = new Set<string>()
        const observer = new IntersectionObserver((entries) => {
            for (const { target, isIntersecting } of entries) {
                if (isIntersecting) onLine.add(`#${target.id}`)
                else onLine.delete(`#${target.id}`)
            }
            setCurrent(quickLinks.findLast(({ href }) => onLine.has(href))?.href)
        }, { rootMargin: '-40% 0px -60% 0px' })

        for (const { href } of quickLinks) {
            const section = href.startsWith('#') && document.getElementById(href.slice(1))
            if (section) observer.observe(section)
        }
        return () => observer.disconnect()
    }, [])
    return current
}

/**
 * Jumps around the home page on phones, and opens the pop-up for first-timers. Stays at the bottom of the screen, within thumb's reach.
 * It's sticky rather than fixed, so at the end of the page it stops above the footer instead of covering it.
 */
export default function SiteQuickLinks() {
    const currentSection = useCurrentSection()
    // Only known in the browser, so until then every link is the regular one
    const [userAgent, setUserAgent] = useState('')
    useEffect(() => setUserAgent(navigator.userAgent), [])

    return (
        <nav aria-label="Quick links" className="sticky bottom-0 z-40 grid grid-cols-5 border-t-4 border-accent bg-header text-white md:hidden">
            {quickLinks.map(({ label, icon, href, getAppHref }) => {
                const appHref = getAppHref?.(userAgent)
                // Links to apps stay out of a new tab, since that would leave an empty one behind
                const opensNewTab = !appHref && !href.startsWith('#')
                return (
                    <a key={label} href={appHref ?? href} {...(opensNewTab && { target: '_blank', rel: 'noreferrer' })}
                        aria-current={href === currentSection ? 'location' : undefined} className={ITEM}>
                        <i aria-hidden="true" className={`${icon} ${ICON}`} />{label}
                    </a>
                )
            })}
            <SiteNewHere className={ITEM} iconClassName={ICON} />
        </nav>
    )
}
