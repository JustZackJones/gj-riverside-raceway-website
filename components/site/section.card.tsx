import { CSSProperties, ReactNode } from 'react'

/**
 * The card every titled section of the site is built on: a dark title bar with the content below it.
 * On phones it's a full width section, without a border.
 */
export default function SectionCard({ title, icon, headerContent, headerClassName = 'py-2', className = '', style, children }: {
    title: string
    icon: string
    /** Goes in the title bar, after the title */
    headerContent?: ReactNode
    headerClassName?: string
    className?: string
    style?: CSSProperties
    children: ReactNode
}) {
    return (
        <section aria-label={title} className={`w-full min-w-0 border-gray-300 bg-white md:rounded md:border ${className}`} style={style}>
            {/* Rounded on its own, since the card can't clip its corners without also cutting off the icon tooltips */}
            <div className={`border-b-4 border-accent bg-header px-3 text-white md:rounded-t-[3px] ${headerClassName}`}>
                {/* The icon is as wide as the ones in BriefContentRow, so that titles line up with the rows below them */}
                <h1 className="flex w-full items-center gap-2 text-2xl font-bold">
                    <i aria-hidden="true" className={`${icon} w-6 shrink-0 text-center`} />{title}
                </h1>
                {headerContent}
            </div>
            {children}
        </section>
    )
}
