import { ComponentProps } from 'react'
import IconLink from '@/components/ui/icon.link'
import Select from '@/components/ui/select'

export type SelectLink = Omit<ComponentProps<typeof IconLink>, 'href'> & {
    /** Left out while there is nothing to link to. The link keeps its space, so the dropdown doesn't change size. */
    href?: string
}

/** Icon links for the selected item, to go beside whatever selects it */
export function SelectLinks({ links }: { links: SelectLink[] }) {
    return links.map(({ href, ...link }) => (
        <div key={link.icon} className="h-9 w-9 shrink-0">
            {href && <IconLink href={href} {...link} />}
        </div>
    ))
}

/** A dropdown with previous/next buttons, and icon links for the selected item beside it */
export default function LinkedSelect({ links, ...selectProps }: Omit<ComponentProps<typeof Select>, 'showNavigation' | 'labelClassName' | 'selectClassName'> & {
    links: SelectLink[]
}) {
    return (
        <div className="flex w-full min-w-0 items-center gap-1">
            {/* Offsets the space Select leaves for a visible label */}
            <div className="-mt-2 min-w-0 flex-1">
                <Select
                    showNavigation
                    labelClassName="sr-only"
                    selectClassName="w-full rounded border border-gray-300 bg-white px-2 py-2.5 text-sm"
                    {...selectProps}
                />
            </div>
            <SelectLinks links={links} />
        </div>
    )
}
