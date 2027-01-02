import { useState } from 'react'
import API from '@/lib/api/api'
import { EventResultsByRound, TrackEvent } from '@/lib/api/types'
import useApi from '@/lib/api/use.api'
import TrackScheduleUtils from '@/lib/utils/track.schedule.utils'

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

/** An event's results, without rounds that are listed on LiveTime but haven't been raced yet */
async function getRacedRounds(eventId: number): Promise<EventResultsByRound> {
	const resultsByRound = await API.getEventResults(eventId)
	return Object.fromEntries(Object.entries(resultsByRound)
		.filter(([, resultsByClass]) => Object.values(resultsByClass).some((results) => results.length > 0)))
}

/** Today's event once it has results, otherwise the last finished one. Expects the newest event first. */
async function getDefaultEvent(events: TrackEvent[]): Promise<TrackEvent | undefined> {
	for (const event of events) {
		if (TrackScheduleUtils.eventIsFinished(event)) return event
		const rounds = await getRacedRounds(event.livetimeID!).catch(() => ({}))
		if (Object.keys(rounds).length > 0) return event
	}
	return events[0]
}

/** Events that have started, and the one to show first */
async function getStartedEvents(initialEventId?: number) {
	// Only events synced with LiveTime have results, and the API can include events that haven't started
	const events = (await API.getPreviousEvents(false, 500))
		.filter((event) => event.livetimeID !== null && TrackScheduleUtils.eventHasStarted(event))
	const initialEvent = events.find((event) => event.livetimeID === initialEventId) ?? await getDefaultEvent(events)
	return { events, initialEventId: initialEvent?.livetimeID ?? null }
}

/** Loads past events and their results, and tracks the selected event, round, and class */
export default function useRaceResults(initialEventId?: number) {
	// What the visitor picked. Anything not picked, or not available in the current results, falls back to a default below.
	const [pickedEventId, setPickedEventId] = useState<number | null>(null)
	const [pickedRound, setPickedRound] = useState<string>('')
	const [pickedClass, setPickedClass] = useState<string>('')

	const started = useApi(`events/previous/${initialEventId ?? 'latest'}`, () => getStartedEvents(initialEventId))
	const selectedEventId = pickedEventId ?? started.data?.initialEventId ?? null
	const eventResults = useApi(
		selectedEventId === null ? null : `events/results/${selectedEventId}`,
		() => getRacedRounds(selectedEventId!)
	)

	// The latest round raced so far, which is the main events once they're in
	const resultsByRound = eventResults.data ?? {}
	const rounds = sortRoundNames(Object.keys(resultsByRound))
	const selectedRound = rounds.includes(pickedRound) ? pickedRound : (rounds.at(-1) ?? '')

	const resultsByClass = resultsByRound[selectedRound] ?? {}
	const classes = Object.keys(resultsByClass)
	const selectedClass = classes.includes(pickedClass) ? pickedClass : (classes[0] ?? '')

	function setSelectedEventId(eventId: number) {
		setPickedEventId(eventId)
		setPickedRound('')
	}

	return {
		events: started.data?.events ?? [], selectedEventId, setSelectedEventId,
		rounds, selectedRound, setSelectedRound: setPickedRound,
		classes, selectedClass, setSelectedClass: setPickedClass,
		results: resultsByClass[selectedClass] ?? [],
		isLoadingEvents: started.isLoading, isLoadingResults: eventResults.isLoading,
	}
}
