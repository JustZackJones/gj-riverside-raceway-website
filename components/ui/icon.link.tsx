/** An icon that opens a link in a new tab. The label is its tooltip and what screen readers announce. */
export default function IconLink({ href, label, icon, className = 'text-2xl' }: {
    href: string
    label: string
    icon: string
    className?: string
}) {
    return (
        <a href={href} target="_blank" rel="noopener noreferrer" aria-label={label} title={label}
            className={`flex h-9 w-9 shrink-0 items-center justify-center rounded transition-colors hover:bg-gray-500/30 ${className}`}>
            <i aria-hidden="true" className={icon} />
        </a>
    )
}
