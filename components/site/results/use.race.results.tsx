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

/** Main events first, then the latest qualifier to the earliest */
function sortRoundNames(roundNames: string[]): string[] {
	return [...roundNames].sort((leftName, rightName) => getRoundPriority(rightName) - getRoundPriority(leftName))
}

/** Keeps the current selection when it's still available, otherwise falls back to the first option */
function keepOrFirst(current: string, options: string[]): string {
	return current && options.includes(current) ? current : (options[0] || '')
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
			.then((data) => {
				if (!isCurrent) return
				// Only events synced with LiveTime have results, and the API can include events that haven't started
				const nextEvents = ((Array.isArray(data) ? data : []) as SelectableEvent[])
					.filter((event) => typeof event.livetimeID === 'number' && TrackScheduleUtils.eventHasStarted(event))
				// Newest first. Today's event can be selected once it starts, but isn't the default since its results may not be in yet.
				const initialEvent = nextEvents.find((event) => event.livetimeID === initialEventId)
					?? nextEvents.find((event) => TrackScheduleUtils.eventIsFinished(event))
					?? nextEvents[0]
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
		API.getEventResults(selectedEventId)
			.then((data) => {
				if (!isCurrent) return
				const nextResults = (data || {}) as RaceEventResultsByRound
				setResultsByRound(nextResults)
				setSelectedRound((current) => keepOrFirst(current, sortRoundNames(Object.keys(nextResults))))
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
