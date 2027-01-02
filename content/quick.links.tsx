import { about } from '@/content/about'
import { getMapsAppUrl } from '@/lib/utils/directions'

type QuickLink = {
    label: string
    icon: string
    href: string
    /** Replaces href on phones that have an app for it */
    getAppHref?: (userAgent: string) => string | undefined
}

/** The bar at the bottom of the home page on phones. Links starting with # jump to the part of the page with that id. */
export const quickLinks: QuickLink[] = [
    { label: 'Schedule', icon: 'fa-solid fa-calendar-days', href: '#schedule' },
    { label: 'Rules', icon: 'fa-solid fa-book', href: '#rules' },
    { label: 'Results', icon: 'fa-solid fa-flag-checkered', href: '#results' },
    {
        label: 'Directions', icon: 'fa-solid fa-location-dot', href: about.directionsUrl,
        getAppHref: (userAgent) => getMapsAppUrl(about.address, userAgent),
    },
]
