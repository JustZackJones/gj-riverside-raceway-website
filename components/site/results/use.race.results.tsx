import { useEffect, useMemo, useState } from 'react'
import { RaceEventDriverResult } from '@/components/site/results/race.event.round.class.driver.results'
import API from '@/lib/api/api'
import TrackScheduleUtils from '@/lib/utils/track.schedule.utils'

type RaceEventRoundResultsByClass = Record<string, RaceEventDriverResult[]>
type RaceEventResultsByRound = Record<string, RaceEventRoundResultsByClass>

export type SelectableEvent = {
	id: number
	livetimeID?: number | null
	name: string
	start: string
	end: string
	cancelled: boolean
	liveTimeEvent?: {
		name?: string | null
	} | null
}

function getRoundPriority(roundName: string): number {
	if (/^main events$/i.test(roundName.trim())) return 1000

	const qualifierMatch = roundName.match(/^qualifier round\s+(\d+)$/i)
	if (qualifierMatch) {
		return parseInt(qualifierMatch[1], 10)
	}

	return -1
}

/** The order they're raced in: qualifiers from first to last, then the main events */
function sortRoundNames(roundNames: string[]): string[] {
	return [...roundNames].sort((leftName, rightName) => getRoundPriority(leftName) - getRoundPriority(rightName))
}

/** Keeps the current selection when it's still available, otherwise falls back to the first option */
function keepOrFirst(current: string, options: string[]): string {
	return current && options.includes(current) ? current : (options[0] || '')
}

/** An event's results, without rounds that are listed on LiveTime but haven't been raced yet */
async function getRacedRounds(eventId: number): Promise<RaceEventResultsByRound> {
	const resultsByRound = ((await API.getEventResults(eventId)) || {}) as RaceEventResultsByRound
	return Object.fromEntries(Object.entries(resultsByRound)
		.filter(([, resultsByClass]) => Object.values(resultsByClass).some((results) => results.length > 0)))
}

/** Today's event once it has results, otherwise the last finished one. Expects the newest event first. */
async function getDefaultEvent(events: SelectableEvent[]): Promise<SelectableEvent | undefined> {
	for (const event of events) {
		if (TrackScheduleUtils.eventIsFinished(event)) return event
		const rounds = await getRacedRounds(event.livetimeID!).catch(() => ({}))
		if (Object.keys(rounds).length > 0) return event
	}
	return events[0]
}

/** Loads past events and their results, and tracks the selected event, round, and class */
export default function useRaceResults(initialEventId?: number) {
	const [events, setEvents] = useState<SelectableEvent[]>([])
	const [selectedEventId, setSelectedEventId] = useState<number | null>(null)
	const [resultsByRound, setResultsByRound] = useState<RaceEventResultsByRound>({})
	const [selectedRound, setSelectedRound] = useState<string>('')
	const [selectedClass, setSelectedClass] = useState<string>('')
	const [isLoadingEvents, setIsLoadingEvents] = useState<boolean>(true)
	const [loadedEventId, setLoadedEventId] = useState<number | null>(null)
	// Derived so that old or empty results never show for a moment after the event changes
	const isLoadingResults = selectedEventId !== loadedEventId

	useEffect(() => {
		let isCurrent = true
		setIsLoadingEvents(true)

		API.getPreviousEvents(false, 500)
			.then(async (data) => {
				// Only events synced with LiveTime have results, and the API can include events that haven't started
				const nextEvents = ((Array.isArray(data) ? data : []) as SelectableEvent[])
					.filter((event) => typeof event.livetimeID === 'number' && TrackScheduleUtils.eventHasStarted(event))
				const initialEvent = nextEvents.find((event) => event.livetimeID === initialEventId)
					?? await getDefaultEvent(nextEvents)
				if (!isCurrent) return
				setEvents(nextEvents)
				setSelectedEventId(initialEvent?.livetimeID ?? null)
			})
			.catch(() => {
				if (!isCurrent) return
				setEvents([])
				setSelectedEventId(null)
			})
			.finally(() => { if (isCurrent) setIsLoadingEvents(false) })
		return () => { isCurrent = false }
	}, [initialEventId])

	useEffect(() => {
		if (selectedEventId === null) {
			setResultsByRound({})
			setSelectedRound('')
			setLoadedEventId(null)
			return
		}

		// Ignore a slow response when another event has been selected since
		let isCurrent = true
		getRacedRounds(selectedEventId)
			.then((nextResults) => {
				if (!isCurrent) return
				setResultsByRound(nextResults)
				// Start on the latest round raced so far, which is the main events once they're in
				setSelectedRound(sortRoundNames(Object.keys(nextResults)).at(-1) ?? '')
			})
			.catch(() => {
				if (!isCurrent) return
				setResultsByRound({})
				setSelectedRound('')
			})
			.finally(() => { if (isCurrent) setLoadedEventId(selectedEventId) })
		return () => { isCurrent = false }
	}, [selectedEventId])

	// Also clears the class when there are no results
	useEffect(() => {
		setSelectedClass((current) => keepOrFirst(current, Object.keys(resultsByRound[selectedRound] ?? {})))
	}, [resultsByRound, selectedRound])

	const rounds = useMemo(() => sortRoundNames(Object.keys(resultsByRound)), [resultsByRound])
	const resultsByClass = resultsByRound[selectedRound] ?? {}

	return {
		events, selectedEventId, setSelectedEventId,
		rounds, selectedRound, setSelectedRound,
		classes: Object.keys(resultsByClass), selectedClass, setSelectedClass,
		results: resultsByClass[selectedClass] ?? [],
		isLoadingEvents, isLoadingResults,
	}
}
