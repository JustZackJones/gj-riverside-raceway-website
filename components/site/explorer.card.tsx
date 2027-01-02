'use client'

import { ComponentProps, CSSProperties, ReactNode } from 'react'
import BriefContentHeader from '@/components/site/brief/brief.content.header'
import LinkedSelect from '@/components/ui/linked.select'

// Both rows use the card's columns, so the dropdowns line up. On small screens everything stacks.
const ROW_CLASS = 'col-span-full grid grid-cols-subgrid items-center gap-y-2 px-3'

/** A card for browsing content, with a dropdown in its header that picks what the card shows. On phones it's a full width section, without a border. */
export default function ExplorerCard({ title, icon, select, toolbar, titleWidth, sidebarWidth, children, className = '', style, width = '1100px' }: {
    title: string
    icon: string
    select: ComponentProps<typeof LinkedSelect>
    /** Two items for a second row, placed below the title and below the dropdown */
    toolbar?: ReactNode
    /** Space for the title, and for the toolbar's first item below it. Fits the title when left out. Ignored on phones, where everything stacks. */
    titleWidth?: string
    /** Lines the dropdown up with the edge of a sidebar this wide in the content, on screens where the sidebar is open */
    sidebarWidth?: string
    children: ReactNode
    className?: string
    style?: CSSProperties
    width?: string
}) {
    // Less the column gap, and the sidebar's border so that the two borders form one line
    const titleColumn = {
        '--title-width': titleWidth,
        '--title-column': sidebarWidth && `calc(${sidebarWidth} - 1rem - 1px)`,
    } as CSSProperties

    return (
        <section aria-label={title} className={`grid w-full grid-cols-1 gap-x-4 overflow-hidden border-gray-300 bg-white md:rounded md:border sm:grid-cols-[var(--title-width,auto)_minmax(0,1fr)] md:grid-cols-[var(--title-column,var(--title-width,auto))_minmax(0,1fr)] ${className}`}
            style={{ maxWidth: width, ...titleColumn, ...style }}>
            <div className={`${ROW_CLASS} border-b-4 border-accent bg-header py-3 text-white`}>
                <div><BriefContentHeader icon={icon}>{title}</BriefContentHeader></div>
                <LinkedSelect {...select} />
            </div>
            {toolbar && <div className={`${ROW_CLASS} border-b border-gray-300 bg-panel py-2`}>{toolbar}</div>}
            <div className="col-span-full min-w-0">{children}</div>
        </section>
    )
}
