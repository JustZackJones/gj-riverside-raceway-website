import { header } from '@/content/header'
import { footer } from '@/content/footer'
import { socials } from '@/content/socials'
import { facebook } from '@/content/facebook'
import { youtube } from '@/content/youtube'
import { livetime } from '@/content/livetime'
import { about } from '@/content/about';
import { events } from '@/content/events';
import { products, Product } from '@/content/products';
import { bannerImages, BannerImage } from './banner.images'

export { 
    header, footer, 
    socials, 
    facebook, youtube, livetime, 
    about, 
    events,
    products,
    bannerImages
}

export type { RaceProfile, Practice, ResolvedRaceSchedule } from '@/lib/utils/race.schedule';
export type { Product, BannerImage }