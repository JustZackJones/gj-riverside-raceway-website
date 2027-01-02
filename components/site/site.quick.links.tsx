import { quickLinks } from '@/content/content'

/**
 * Jumps around the home page on phones. Stays at the bottom of the screen, within thumb's reach.
 * It's sticky rather than fixed, so at the end of the page it stops above the footer instead of covering it.
 */
export default function SiteQuickLinks() {
    return (
        <nav aria-label="Quick links" className="sticky bottom-0 z-40 grid grid-cols-4 border-t-4 border-accent bg-header text-white md:hidden">
            {quickLinks.map(({ label, icon, href }) => {
                const isExternal = !href.startsWith('#')
                return (
                    <a key={label} href={href} {...(isExternal && { target: '_blank', rel: 'noreferrer' })}
                        className="flex h-14 flex-col items-center justify-center gap-1 text-xs font-semibold active:bg-white/15">
                        <i aria-hidden="true" className={`${icon} text-lg leading-none`} />{label}
                    </a>
                )
            })}
        </nav>
    )
}
