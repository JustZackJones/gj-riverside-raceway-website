'use client'

import { CSSProperties, MouseEvent } from 'react'
import Image from 'next/image'
import { Social } from '@/content/socials'

// Darkens the picture's edges, and its bottom where the text sits
const VIGNETTE = [
    'linear-gradient(to top, rgb(0 0 0 / 0.95) 0%, rgb(0 0 0 / 0.85) 40%, transparent 85%)',
    'radial-gradient(ellipse at 50% 35%, transparent 35%, rgb(0 0 0 / 0.7) 100%)',
].join(', ')

// For the short cards on phones and tablets: dark on the left behind the text, with the picture showing on the right
const SIDE_SHADE = 'linear-gradient(to right, rgb(0 0 0 / 0.9) 0%, rgb(0 0 0 / 0.75) 50%, rgb(0 0 0 / 0.3) 100%)'

// How far the picture drifts, as a percentage of the card. The hover zoom hides 6% on each side, so its edges never show.
const MAX_DRIFT = 4

/** Drifts the picture away from the mouse, which makes it look set back behind the text */
function driftPicture(event: MouseEvent<HTMLElement>) {
    const card = event.currentTarget
    const { left, top, width, height } = card.getBoundingClientRect()
    const drift = (position: number) => `${(0.5 - position) * 2 * MAX_DRIFT}%`
    card.style.setProperty('--drift-x', drift((event.clientX - left) / width))
    card.style.setProperty('--drift-y', drift((event.clientY - top) / height))
}

/** A link to one of the track's pages on another site. The whole card is clickable. */
export default function SocialCard({ social }: { social: Social }) {
    return (
        <a href={social.url} target="_blank" rel="noopener noreferrer" onMouseMove={driftPicture}
            className="group relative flex h-28 items-center lg:h-52 lg:items-end overflow-hidden bg-black md:rounded text-white shadow focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-black">
            <Image src={social.image} alt="" fill sizes="(min-width: 1024px) 400px, 100vw"
                className={`object-cover object-(--short-position) lg:object-(--position) transition-transform duration-300 ease-out motion-safe:group-hover:translate-x-[var(--drift-x,0)] motion-safe:group-hover:translate-y-[var(--drift-y,0)] motion-safe:group-hover:scale-112 ${social.dimImage ? 'brightness-[0.65]' : ''}`}
                style={{ '--position': social.imagePosition, '--short-position': social.shortImagePosition } as CSSProperties} />
            <span aria-hidden="true" className="absolute inset-0 lg:hidden" style={{ background: SIDE_SHADE }} />
            <span aria-hidden="true" className="absolute inset-0 max-lg:hidden" style={{ background: VIGNETTE }} />
            <span className="relative flex w-full items-center gap-4 p-4">
                <span aria-hidden="true" style={{ backgroundColor: social.tileColor }}
                    className="flex h-14 w-14 shrink-0 items-center justify-center rounded text-3xl">
                    <i className={social.icon} />
                </span>
                <span className="min-w-0 flex-1">
                    <span className="block text-lg font-bold leading-tight group-hover:underline">{social.name}</span>
                    <span className="block truncate font-semibold">{social.handle}</span>
                    <span className="block text-sm text-gray-300">{social.description}</span>
                </span>
                <i aria-hidden="true" className="fa-solid fa-arrow-up-right-from-square shrink-0 text-gray-300 transition-colors group-hover:text-white" />
            </span>
        </a>
    )
}
