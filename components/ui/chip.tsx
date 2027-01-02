import { CSSProperties, ReactNode } from 'react'

interface ChipProps {
    children: ReactNode
    /** Colors, padding and placement. The chip's shape and text style are set here, so that every chip on the site matches. */
    className?: string
    style?: CSSProperties
    /** The least space it takes up, for chips that line up with each other */
    width?: string
    /** For positions, times and other numbers: digits that line up, and smaller text on phones */
    numeric?: boolean
}

/** A small colored label */
export default function Chip({ children, className = '', style, width, numeric = false }: ChipProps) {
    return (
        <span className={`flex items-center justify-center whitespace-nowrap rounded ${numeric ? 'font-mono text-xs font-semibold sm:text-sm' : 'text-sm'} ${className}`}
            style={{ minWidth: width, ...style }}>
            {children}
        </span>
    )
}
