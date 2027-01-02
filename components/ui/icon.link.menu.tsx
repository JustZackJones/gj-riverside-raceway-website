'use client'

import { useEffect, useRef, useState } from 'react'

/** Takes up the same space as an IconLink, but opens a list of links to choose from */
export default function IconLinkMenu({ items, label, icon, badge, className = 'text-2xl' }: {
    items: { href: string, label: string, icon: string }[]
    label: string
    icon: string
    /** A small icon in the corner, to hint at what's in the list */
    badge?: string
    className?: string
}) {
    const [isOpen, setIsOpen] = useState(false)
    const container = useRef<HTMLDivElement>(null)

    useEffect(() => {
        if (!isOpen) return
        const onPointerDown = (event: PointerEvent) => {
            if (!container.current?.contains(event.target as Node)) setIsOpen(false)
        }
        const onKeyDown = (event: KeyboardEvent) => {
            if (event.key === 'Escape') setIsOpen(false)
        }
        document.addEventListener('pointerdown', onPointerDown)
        document.addEventListener('keydown', onKeyDown)
        return () => {
            document.removeEventListener('pointerdown', onPointerDown)
            document.removeEventListener('keydown', onKeyDown)
        }
    }, [isOpen])

    return (
        <div ref={container} className="relative h-9 w-9 shrink-0">
            <button type="button" aria-label={label} title={label} aria-expanded={isOpen} onClick={() => setIsOpen(!isOpen)}
                className={`flex h-full w-full items-center justify-center rounded transition-colors hover:bg-gray-500/30 ${className}`}>
                <i aria-hidden="true" className={icon} />
                {/* Brand icons have see-through symbols. The white behind them is smaller than the icon, so it never shows around the edges. Facebook's "f" reaches the edge, so it needs more. */}
                {badge && <i aria-hidden="true" className={`absolute right-0 top-0.5 bg-[radial-gradient(closest-side,white_95%,transparent)] bg-[length:60%_70%] [&.fa-facebook]:bg-[length:98%_98%] bg-center bg-no-repeat text-xs ${badge}`} />}
            </button>
            {isOpen && (
                <ul className="absolute right-0 top-full z-20 mt-1 overflow-hidden whitespace-nowrap rounded border border-gray-300 bg-white text-sm text-black shadow-lg">
                    {items.map((item) => (
                        <li key={item.href} className="border-b border-gray-200 last:border-b-0">
                            <a href={item.href} target="_blank" rel="noopener noreferrer" onClick={() => setIsOpen(false)}
                                className="flex items-center gap-2 px-3 py-2.5 transition-colors hover:bg-gray-100">
                                <i aria-hidden="true" className={`${item.icon} w-5 text-center`} />
                                {item.label}
                            </a>
                        </li>
                    ))}
                </ul>
            )}
        </div>
    )
}
