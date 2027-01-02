import { header } from '@/content/header'
import { footer } from '@/content/footer'
import { socials } from '@/content/socials'
import { facebook } from '@/content/facebook'
import { youtube } from '@/content/youtube'
import { livetime } from '@/content/livetime'
import { about } from '@/content/about';
import { events } from '@/content/events';
import { lapClubs } from '@/content/lap.clubs';
import { products, Product } from '@/content/products';
import { eventAwards, EventAward } from './event.awards'
import { bannerImages, BannerImage } from './banner.images'

export { 
    header, footer, 
    socials, 
    facebook, youtube, livetime, 
    about, 
    events,
    lapClubs,
    products,
    eventAwards,
    bannerImages
}

export type { RaceProfile, Practice, ResolvedRaceSchedule } from '@/lib/utils/race.schedule';
export type { Product, EventAward, BannerImage }