import { ComponentProps } from 'react'
import IconLink from '@/components/ui/icon.link'
import IconLinkMenu from '@/components/ui/icon.link.menu'
import Select from '@/components/ui/select'

export type SelectLink = Omit<ComponentProps<typeof IconLink>, 'href'> & {
    /** Left out while there is nothing to link to. The link keeps its space, so the dropdown doesn't change size. */
    href?: string
    /** Several links to choose from, instead of the one. Takes up the same space. */
    items?: ComponentProps<typeof IconLinkMenu>['items']
    badge?: string
}

/** Icon links for the selected item, to go beside whatever selects it */
export function SelectLinks({ links }: { links: SelectLink[] }) {
    return links.map(({ href, items, badge, ...link }) => (
        <div key={link.label} className="h-9 w-9 shrink-0">
            {items ? <IconLinkMenu items={items} badge={badge} {...link} /> : href && <IconLink href={href} {...link} />}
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
                    selectClassName="w-full rounded border border-gray-300 bg-white px-2 py-2.5 text-sm text-black"
                    {...selectProps}
                />
            </div>
            <SelectLinks links={links} />
        </div>
    )
}
