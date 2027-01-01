'use client'

import Image from 'next/image'
import { ruleIcons } from '@/content/rules/rule.icons'

/** Decorative, since the class name is always next to it */
export function TrackRulesIcon({ sectionId }: { sectionId: string }) {
    const icon = ruleIcons[sectionId]
    if (!icon) return <i aria-hidden="true" className="fa-solid fa-car-side" />
    return <Image src={icon.src} alt="" width={40} height={30} className="h-full w-full object-cover" />
}

/** The photo licenses require naming the author, the license, and that the photo was changed */
export function TrackRulesIconCredits({ sectionIds }: { sectionIds: string[] }) {
    const icons = sectionIds.map((id) => ruleIcons[id]).filter((icon) => icon !== undefined)
    if (icons.length === 0) return null
    return (
        <details className="open:w-full">
            <summary className="cursor-pointer">Photo credits</summary>
            <p className="pt-1">Photos show the style of car, not the exact RC model. All were cropped and resized.</p>
            <ul>
                {icons.map(({ src, title, creator, license, licenseUrl, sourceUrl }) => (
                    <li key={src}>
                        <a href={sourceUrl} target="_blank" rel="noopener noreferrer" className="underline">{title}</a> by {creator},{' '}
                        {licenseUrl ? <a href={licenseUrl} target="_blank" rel="noopener noreferrer" className="underline">{license}</a> : license}
                    </li>
                ))}
            </ul>
        </details>
    )
}
