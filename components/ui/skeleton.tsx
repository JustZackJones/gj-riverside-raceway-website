import React from 'react'

/** A shimmering placeholder bar. Size it with className to match the content it stands in for. */
export default function Skeleton({ className = '' }: { className?: string }) {
    return <span aria-hidden="true" className={`skeleton block max-w-full rounded ${className}`} />
}

/** Wraps a set of placeholders, telling screen readers what is loading */
export function SkeletonGroup({ label, className = '', children }: {
    label: string
    className?: string
    children: React.ReactNode
}) {
    return (
        <div role="status" className={className}>
            <span className="sr-only">{label}</span>
            {children}
        </div>
    )
}
