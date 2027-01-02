'use client'

import { useEffect, useState } from 'react'
import Image from 'next/image'
import { Banner } from '@/components/ui/ui'
import { Carousel } from '@/components/ui/carousel'
import { bannerImages, BannerImage } from '@/content/content';
import API from '@/lib/api/api';

const LIVE_STATUS_POLL_INTERVAL_MS = 15 * 60 * 1000;

export default function SiteHomeBanner() {
    const defaultDisplayTimeMs = 5000;
    const [liveVideoId, setLiveVideoId] = useState<string | null>(null);

    useEffect(() => {
        async function updateLiveStream() {
            try {
                const stream = await API.checkIfStreamIsLive();
                setLiveVideoId(stream.liveVideoId);
                //For testing, force the live video ID to a known live stream
                //setLiveVideoId("gBcNYp-EBmQ");
            } catch {
                setLiveVideoId(null);
            }
        }

        updateLiveStream();
        const interval = window.setInterval(updateLiveStream, LIVE_STATUS_POLL_INTERVAL_MS);
        return () => window.clearInterval(interval);
    }, []);

    /** Fills the banner. Goes through next/image, so that phones get a photo sized for their screen instead of the original. */
    function BannerImageDisplay({ img, isFirst }: { img: BannerImage, isFirst: boolean }) {
        const isContain = img.objectFit === 'contain';
        const photo = { src: img.src, alt: '', fill: true, sizes: '100vw' };
        return (
            <div style={{ position: 'relative', width: '100%', height: '100%', overflow: 'hidden', cursor: img.link ? 'pointer' : 'default' }}
                onClick={() => { if (img.link) window.location.href = img.link; }}>
                {/* Photos that don't fill the banner get a blurred copy behind them */}
                {isContain && <Image {...photo} alt="" loading="eager"
                    style={{ objectFit: 'cover', objectPosition: img.objectPosition, filter: 'blur(2px) brightness(0.6)' }} />}
                {/* The carousel only adds a photo shortly before it's needed, so it should load right away */}
                <Image {...photo} alt="" priority={isFirst} loading={isFirst ? undefined : 'eager'}
                    style={{ objectFit: img.objectFit, objectPosition: img.objectPosition }} />
            </div>
        );
    }

    function getActiveBannerImages() {
        const activeImages = bannerImages.filter(img => img.active);
        return activeImages.length > 0 ? activeImages : bannerImages;
    }

    const activeBannerImages = getActiveBannerImages();
    const bannerIntervals = activeBannerImages.map((img) => img.displayTimeMs ?? defaultDisplayTimeMs);

    return (
        <Banner
            style={{ height: "68vw", maxHeight: "600px", minHeight: "100px", position: "relative", overflow: "hidden" }}
            media={liveVideoId ? (
                <iframe
                    src={`https://www.youtube.com/embed/${liveVideoId}?autoplay=1&mute=1&rel=0`}
                    title="GJ Riverside Raceway live stream"
                    allow="autoplay; encrypted-media; picture-in-picture"
                    style={{ width: '100%', height: '100%', border: 0 }}
                />
            ) : (
                <Carousel interval={defaultDisplayTimeMs} intervals={bannerIntervals} transitionDuration={1500} timeLeftVariant={'clock'}>
                    {activeBannerImages.map((img, i) =>
                        <BannerImageDisplay img={img} isFirst={i === 0} key={img.src} />
                    )}
                </Carousel>
            )}
            mediaStyle={{ width: "100%", height: "100%" }}
        >
        </Banner>
    )
}