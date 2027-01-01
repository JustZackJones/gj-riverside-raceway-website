'use client'

import BriefContentHeader from '@/components/site/brief/brief.content.header'
import RaceEventRoundClassResults from '@/components/site/results/race.event.round.class.results'
import RaceResultsSelect from '@/components/site/results/race.results.select'
import useRaceResults, { SelectableEvent } from '@/components/site/results/use.race.results'
import { Column, ContentWithIcon } from '@/components/ui/ui'
import { livetime } from '@/content/content'

function getEventLabel(event?: SelectableEvent): string {
	return event?.name || event?.liveTimeEvent?.name || `Event #${event?.id ?? 'Unknown'}`
}

function toOptions(names: string[]) {
	return names.map((name) => ({ value: name, label: name }))
}

export default function RaceEventRoundClassSelector({
	initialEventId,
	className,
	style,
	width = '1100px',
	startCollapsed = false,
}: {
	initialEventId?: number
	className?: string
	style?: React.CSSProperties
	width?: string
	startCollapsed?: boolean
}) {
	const {
		events, selectedEventId, setSelectedEventId,
		rounds, selectedRound, setSelectedRound,
		classes, selectedClass, setSelectedClass,
		results, isLoadingEvents, isLoadingResults,
	} = useRaceResults(initialEventId)
	const selectedEvent = events.find((event) => event.livetimeID === selectedEventId)

	return (
		<Column className={`w-full ${className || ''}`} style={{ maxWidth: width, width: '100%', ...style }} gap={3}>
			<Column className="w-full rounded border border-gray-300 bg-white p-3" gap={3}>
				<BriefContentHeader icon="fa-solid fa-filter">Race Results Explorer</BriefContentHeader>

				<div className="grid w-full grid-cols-1 gap-2 sm:grid-cols-3">
					<RaceResultsSelect
						label="Event"
						value={String(selectedEventId ?? '')}
						onChange={(value) => setSelectedEventId(Number(value))}
						disabled={isLoadingEvents || events.length === 0}
						emptyMessage="No events available"
						options={events.map((event) => ({ value: String(event.livetimeID), label: getEventLabel(event) }))}
						linkHref={livetime.getEventResultsLink(selectedEventId ?? 0)}
						linkLabel={`${getEventLabel(selectedEvent)} Results`}
					/>
					<RaceResultsSelect
						label="Round"
						value={selectedRound}
						onChange={setSelectedRound}
						disabled={isLoadingResults || rounds.length === 0}
						emptyMessage="No rounds available"
						options={toOptions(rounds)}
						linkHref={livetime.getRoundResultsLink(results[0]?.roundID ?? 0)}
						linkLabel={`${selectedRound} Results`}
						showLink={!isLoadingResults}
					/>
					<RaceResultsSelect
						label="Class"
						value={selectedClass}
						onChange={setSelectedClass}
						disabled={isLoadingResults || classes.length === 0}
						emptyMessage="No classes available"
						options={toOptions(classes)}
						linkHref={livetime.getHeatResultsLink(results[0]?.raceResultID ?? 0)}
						linkLabel={`${selectedClass} Results`}
						showLink={!isLoadingResults}
					/>
				</div>

				{isLoadingEvents && (
					<ContentWithIcon icon="fa-solid fa-arrows-rotate fa-spin">
						Loading events...
					</ContentWithIcon>
				)}
				{isLoadingResults && (
					<ContentWithIcon icon="fa-solid fa-arrows-rotate fa-spin">
						Loading results...
					</ContentWithIcon>
				)}
			</Column>

			{!isLoadingEvents && !isLoadingResults && (results.length > 0 ? (
				<div className="w-full">
					<RaceEventRoundClassResults
						className={selectedClass}
						results={results}
						startCollapsed={startCollapsed}
					/>
				</div>
			) : (
				<ContentWithIcon icon="fa-solid fa-flag-checkered">
					No class results available for the current selection.
				</ContentWithIcon>
			))}
		</Column>
	)
}
