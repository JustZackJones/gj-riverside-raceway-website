'use client'
import { CSSProperties, KeyboardEvent, ReactNode, useId, useRef, useState } from 'react'

/** On medium screens and up, where the sidebar is always open. Lets other content line up with its edge. */
export const SIDEBAR_WIDTH = '13rem'

export type SidebarTab = {
    id: string
    label: string
    /** Shown at 40x30. The only thing visible on small screens while the drawer is closed. */
    icon: ReactNode
    content: ReactNode
}

/**
 * A sidebar of tabs attached to the content it switches between.
 * Fills the height of its container, with the sidebar and the content scrolling separately.
 * On small screens the sidebar is a strip of icons that opens as a drawer over the content.
 */
export default function SidebarTabs({ tabs, label }: {
    tabs: SidebarTab[]
    /** Describes the tabs to screen readers */
    label: string
}) {
    const baseId = useId()
    const listRef = useRef<HTMLDivElement>(null)
    const [selected, setSelected] = useState(0)
    const [isDrawerOpen, setIsDrawerOpen] = useState(false)
    const tab = tabs[selected]

    function onKeyDown(event: KeyboardEvent) {
        const targets: Record<string, number> = {
            ArrowDown: selected + 1, ArrowUp: selected - 1, Home: 0, End: tabs.length - 1,
        }
        if (!(event.key in targets)) return
        event.preventDefault()
        const next = (targets[event.key] + tabs.length) % tabs.length
        setSelected(next)
        ;(listRef.current?.children[next] as HTMLElement | undefined)?.focus()
    }

    if (!tab) return null
    return (
        <div className="relative flex h-full w-full overflow-hidden bg-white pl-14 md:pl-0"
            onKeyDown={(event) => { if (event.key === 'Escape') setIsDrawerOpen(false) }}>
            {isDrawerOpen && <div aria-hidden="true" className="absolute inset-0 z-10 bg-black/30 md:hidden" onClick={() => setIsDrawerOpen(false)} />}

            <div className={`absolute inset-y-0 left-0 z-20 flex flex-col overflow-hidden border-r border-gray-300 bg-panel transition-[width] duration-200`
                + ` md:static md:w-(--sidebar-width) md:shrink-0 ${isDrawerOpen ? 'w-56 shadow-lg' : 'w-14'}`}
                style={{ '--sidebar-width': SIDEBAR_WIDTH } as CSSProperties}>
                <button type="button" onClick={() => setIsDrawerOpen((open) => !open)}
                    aria-expanded={isDrawerOpen} aria-controls={`${baseId}-tabs`} aria-label={`${isDrawerOpen ? 'Close' : 'Open'} ${label}`}
                    className="flex h-10 shrink-0 cursor-pointer items-center border-b border-gray-300 pl-5 text-gray-700 hover:bg-gray-200 md:hidden">
                    <i aria-hidden="true" className={`fa-solid ${isDrawerOpen ? 'fa-xmark' : 'fa-bars'}`} />
                </button>
                <div ref={listRef} id={`${baseId}-tabs`} role="tablist" aria-label={label} aria-orientation="vertical" onKeyDown={onKeyDown}
                    className="min-h-0 flex-1 overflow-y-auto overflow-x-hidden">
                    {tabs.map(({ id, label: tabLabel, icon }, index) => (
                        <button
                            key={id}
                            type="button"
                            role="tab"
                            id={`${baseId}-tab-${index}`}
                            aria-controls={`${baseId}-panel`}
                            aria-selected={index === selected}
                            tabIndex={index === selected ? 0 : -1}
                            title={tabLabel}
                            onClick={() => { setSelected(index); setIsDrawerOpen(false) }}
                            className={`flex w-full cursor-pointer items-center gap-2 border-l-4 py-1.5 pl-1.5 pr-2 text-left text-sm transition-colors`
                                + ` focus-visible:outline-2 focus-visible:-outline-offset-2 `
                                + (index === selected ? 'border-accent-dark bg-accent font-semibold text-white' : 'border-transparent hover:border-accent hover:bg-gray-200')}
                        >
                            <span className="flex h-[30px] w-10 shrink-0 items-center justify-center overflow-hidden rounded bg-gray-300 text-gray-700">{icon}</span>
                            <span className={`min-w-0 truncate md:inline ${isDrawerOpen ? '' : 'max-md:sr-only'}`}>{tabLabel}</span>
                        </button>
                    ))}
                </div>
            </div>

            <div key={tab.id} role="tabpanel" id={`${baseId}-panel`} aria-labelledby={`${baseId}-tab-${selected}`} className="h-full min-w-0 flex-1">
                {tab.content}
            </div>
        </div>
    )
}
