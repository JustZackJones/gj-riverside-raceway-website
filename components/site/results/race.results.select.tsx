'use client'

import { ComponentProps } from 'react'
import Select from '@/components/ui/select'
import { Column, ContentWithIcon, Skeleton } from '@/components/ui/ui'

/** A dropdown with a link below it to the selected item's results on LiveTime */
export default function RaceResultsSelect({
	linkHref,
	linkLabel,
	isLoading,
	emptyMessage,
	...selectProps
}: Omit<ComponentProps<typeof Select>, 'showNavigation'> & {
	linkHref: string
	linkLabel: string
	isLoading: boolean
}) {
	return (
		<Column gap={1}>
			<Select showNavigation emptyMessage={isLoading ? 'Loading...' : emptyMessage} {...selectProps} />
			{isLoading ? <Skeleton className="my-1 h-4 w-48" /> : (
				<ContentWithIcon icon="fa-solid fa-arrow-up-right-from-square" className="underline">
					<a href={linkHref}>{linkLabel}</a>
				</ContentWithIcon>
			)}
		</Column>
	)
}
