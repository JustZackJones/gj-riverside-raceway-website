'use client'

import { formatInTimeZone } from 'date-fns-tz'
import ExplorerCard from '@/components/site/explorer.card'
import RaceEventRoundClassDriverResults from '@/components/site/results/race.event.round.class.driver.results'
import RaceResultsSkeleton from '@/components/site/results/race.results.skeleton'
import useRaceResults from '@/components/site/results/use.race.results'
import ButtonGroup from '@/components/ui/button.group'
import LinkedSelect, { SelectLink, SelectLinks } from '@/components/ui/linked.select'
import { ContentWithIcon, Skeleton } from '@/components/ui/ui'
import { livetime, youtube } from '@/content/content'
import { events as eventConfig } from '@/content/events'
import type { TrackEvent } from '@/lib/api/types'

function getEventLabel(event?: TrackEvent): string {
	return event?.name || event?.liveTimeEvent?.name || `Event #${event?.id ?? 'Unknown'}`
}

function toOptions(names: string[]) {
	return names.map((name) => ({ value: name, label: name }))
}

/** Short enough for every round to fit in a row on a phone: "Q1", "Q2", "Q3", "Mains" */
function getShortRoundName(name: string): string {
	return name.replace(/^main events$/i, 'Mains').replace(/^qualifier round\s+(\d+)$/i, 'Q$1')
}

function getResultsLink(name: string, href?: string | false): SelectLink {
	return {
		href: href || undefined,
		label: `Open ${name} results on LiveTime`,
		icon: 'fa-solid fa-arrow-up-right-from-square',
		className: 'text-base',
	}
}

/** The event's results on LiveTime. Becomes a list when there are live videos too, so it always takes up the same space. */
function getEventLink(event?: TrackEvent): SelectLink {
	const resultsLink = getResultsLink(getEventLabel(event), event?.livetimeID != null && livetime.getEventResultsLink(event.livetimeID))
	if (!event?.liveVideos.length || !resultsLink.href) return resultsLink

	const youtubeIcon = 'fa-brands fa-youtube text-red-600'
	return {
		...resultsLink,
		label: `${getEventLabel(event)} live stream and results`,
		badge: youtubeIcon,
		items: [
			// There's more than one video when the stream was restarted during the event
			...event.liveVideos.map(({ videoID, startedAt }, index) => ({
				href: youtube.getVideoLink(videoID),
				label: event.liveVideos.length === 1 ? 'Watch live stream'
					: `Watch part ${index + 1} - ${formatInTimeZone(startedAt, eventConfig.timezone, 'h:mm a')}`,
				icon: youtubeIcon,
			})),
			{ href: resultsLink.href, label: 'Results on LiveTime', icon: 'fa-solid fa-clock' },
		],
	}
}

export default function RaceEventRoundClassSelector({
	initialEventId,
	className = '',
	style,
	width = '1100px',
}: {
	initialEventId?: number
	className?: string
	style?: React.CSSProperties
	width?: string
}) {
	const {
		events, selectedEventId, setSelectedEventId,
		rounds, selectedRound, setSelectedRound,
		classes, selectedClass, setSelectedClass,
		results, isLoadingEvents, isLoadingResults,
	} = useRaceResults(initialEventId)
	const isLoading = isLoadingEvents || isLoadingResults
	// Every driver in a class shares the same round and race
	const heat = isLoading ? undefined : results[0]
	const selectedEvent = events.find((event) => event.livetimeID === selectedEventId)

	return (
		<ExplorerCard
			title="Race Results"
			titleWidth="18.1rem"
			icon="fa-solid fa-flag-checkered"
			className={className}
			style={style}
			width={width}
			select={{
				label: 'Event',
				value: String(selectedEventId ?? ''),
				onChange: (value) => setSelectedEventId(Number(value)),
				disabled: isLoadingEvents || events.length === 0,
				emptyMessage: isLoadingEvents ? 'Loading...' : 'No events available',
				options: events.map((event) => ({ value: String(event.livetimeID), label: getEventLabel(event) })),
				links: [getEventLink(selectedEvent)],
			}}
			toolbar={<>
				<div className="flex w-full min-w-0 items-center gap-1">
					<div className="min-w-0 flex-1">
						{rounds.length > 0 && (
							<ButtonGroup
								label="Round"
								value={selectedRound}
								onChange={setSelectedRound}
								disabled={isLoading}
								options={rounds.map((name) => ({ value: name, label: getShortRoundName(name), title: name }))}
							/>
						)}
						{rounds.length === 0 && isLoading && <Skeleton className="h-[42px] w-full" />}
						{rounds.length === 0 && !isLoading && <span className="text-sm text-gray-500">No rounds available</span>}
					</div>
					<SelectLinks links={[getResultsLink(selectedRound, heat && livetime.getRoundResultsLink(heat.roundID))]} />
				</div>
				<LinkedSelect
					label="Class"
					value={selectedClass}
					onChange={setSelectedClass}
					disabled={isLoading || classes.length === 0}
					emptyMessage={isLoading ? 'Loading...' : 'No classes available'}
					options={toOptions(classes)}
					links={[getResultsLink(selectedClass, heat && livetime.getHeatResultsLink(heat.raceResultID))]}
				/>
			</>}
		>
			{/* Tall enough for most heats, so the page rarely jumps while switching */}
			<div className="min-h-48 sm:min-h-72">
				{isLoading && <RaceResultsSkeleton />}
				{!isLoading && results.length > 0 && (
					<div className="divide-y divide-gray-300">
						{results.map((result) => <RaceEventRoundClassDriverResults key={result.id} result={result} />)}
					</div>
				)}
				{!isLoading && results.length === 0 && (
					<ContentWithIcon icon="fa-solid fa-circle-info" className="p-3">
						No class results available for the current selection.
					</ContentWithIcon>
				)}
			</div>
		</ExplorerCard>
	)
}
