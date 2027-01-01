'use client'

import { ComponentProps } from 'react'
import Select from '@/components/ui/select'
import { Column, ContentWithIcon } from '@/components/ui/ui'

/** A dropdown with a link below it to the selected item's results on LiveTime */
export default function RaceResultsSelect({
	linkHref,
	linkLabel,
	showLink = true,
	...selectProps
}: Omit<ComponentProps<typeof Select>, 'showNavigation'> & {
	linkHref: string
	linkLabel: string
	showLink?: boolean
}) {
	return (
		<Column gap={1}>
			<Select showNavigation {...selectProps} />
			{showLink && (
				<ContentWithIcon icon="fa-solid fa-arrow-up-right-from-square" className="underline">
					<a href={linkHref}>{linkLabel}</a>
				</ContentWithIcon>
			)}
		</Column>
	)
}
