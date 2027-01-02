import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { join } from 'node:path'
import test from 'node:test'
import { parse } from 'node-html-parser'
import { parseCompletedAt, parseEntryList, parseEventList, parseEventPage, parseHeatSheet, parseRaceResult, parseSeconds } from './livetime.pages'

// Trimmed copies of real LiveTime pages, with made up drivers
const TIMEZONE = 'America/Denver'
const loadPage = (name: string) => parse(readFileSync(join('lib/jobs/livetime/fixtures', `${name}.html`), 'utf8'))
const race = { id: 7281786, roundID: 11142326, completedAt: new Date('2026-12-09T02:43:00Z') }

test('reads the event list, keeping the calendar date in any server timezone', () => {
    const events = parseEventList(loadPage('event-list'))
    assert.equal(events.length, 3)
    assert.deepEqual(events[1], { id: 527577, name: '12/8/2026 Tuesday Night Oval', date: new Date('2026-12-08T00:00:00Z'), entries: 31, drivers: 18 })
    assert.equal(events[2].date.toISOString(), '2026-07-21T09:00:00.000Z')
})

test('reads the rounds and completed races of an event', () => {
    const page = parseEventPage(loadPage('event'), 527577, TIMEZONE)
    assert.equal(page.track, 'Indoor Carpet Oval')
    assert.equal(page.laps, 4291)
    assert.equal(page.entryListPath, '/results/?p=view_entry_list&id=527577')
    assert.deepEqual(page.rounds.map(({ roundID, name, type, roundNumber }) => [roundID, name, type, roundNumber]), [
        [11142326, 'Qualifier Round 2', 'qualifier', 2],
        [11142048, 'Qualifier Round 1', 'qualifier', 1],
        [11142479, 'Main Events', 'main', null],
    ])
    assert.equal(page.races.length, 6)
    assert.deepEqual(page.races[0], { id: 7281895, roundID: 11142479, completedAt: new Date('2026-12-09T04:26:00Z') })
    assert.deepEqual(page.races.map(({ roundID }) => roundID), [11142479, 11142479, 11142326, 11142326, 11142048, 11142048])
})

test('reads an upcoming event, which has no rounds or races yet', () => {
    const page = parseEventPage(loadPage('event-upcoming'), 529196, TIMEZONE)
    assert.equal(page.track, 'Indoor Carpet Oval')
    assert.deepEqual([page.laps, page.rounds, page.races], [0, [], []])
})

test('reads the entry list', () => {
    const entries = parseEntryList(loadPage('entry-list'), 527577)
    assert.equal(entries.length, 4)
    assert.deepEqual(entries[2], { liveTimeEventID: 527577, className: 'One Rc Open', entryNumber: 3, driverName: 'SPEEDY', fullName: 'Roe, CASEY', transponder: '3333333' })
})

test('reads the lineups on a heat sheet', () => {
    const heats = parseHeatSheet(loadPage('heat-sheet'), 11142326)
    assert.equal(heats.length, 4)
    assert.deepEqual(heats[0], {
        roundID: 11142326, raceResultID: 7281786, className: 'One Rc Open', raceNumber: 1, heatNumber: 1, heatTotal: 1,
        startingPosition: 1, carNumber: 1, driverName: 'SPEEDY', transponder: '3333333', seedNumber: null, seedResult: null,
    })
})

test('reads race results', () => {
    const results = parseRaceResult(loadPage('race-result'), race)
    assert.equal(results.length, 4)
    assert.deepEqual(results[0], {
        roundID: 11142326, raceResultID: 7281786, completedAt: race.completedAt, className: 'One Rc Open (Heat 1/1)', raceNumber: 1,
        finishPosition: 1, driverName: 'DREW', carNumber: 2, driverLapDataID: 904, qualifyingPosition: 2,
        laps: 53, totalTime: 245.04, behind: null, fastestLap: 4.07, fastestLapNumber: 30,
        avgLap: 4.632, avgTop5: 4.112, avgTop10: 4.158, avgTop15: 4.189, top3Consecutive: 12.63, stdDeviation: 0.77, consistency: 83.32,
    })
})

test('keeps a driver who did not start, without making up any times', () => {
    const { driverName, laps, totalTime, fastestLap, avgLap, consistency } = parseRaceResult(loadPage('race-result'), race)[3]
    assert.deepEqual({ driverName, laps, totalTime, fastestLap, avgLap, consistency },
        { driverName: 'ALEX', laps: 0, totalTime: null, fastestLap: null, avgLap: null, consistency: null })
})

test('throws on a page that is not what it should be', () => {
    const errorPage = parse('<html><body><h1>Down for maintenance</h1></body></html>')
    assert.throws(() => parseEventList(errorPage))
    assert.throws(() => parseEventPage(errorPage, 1, TIMEZONE))
    assert.throws(() => parseRaceResult(errorPage, race))
})

test('reads times', () => {
    assert.equal(parseSeconds('12.630'), 12.63)
    assert.equal(parseSeconds('1:02.300'), 62.3)
    assert.equal(parseSeconds('83.32%'), 83.32)
    assert.equal(parseSeconds(''), null)
    assert.equal(parseSeconds('4.6324.632'), null)
})

test('reads completion times in the track timezone, with and without daylight saving', () => {
    assert.equal(parseCompletedAt('Dec 8, 2026 at 9:26pm', TIMEZONE)?.toISOString(), '2026-12-09T04:26:00.000Z')
    assert.equal(parseCompletedAt('Jun 28, 2025 at 12:14pm', TIMEZONE)?.toISOString(), '2025-06-28T18:14:00.000Z')
    assert.equal(parseCompletedAt('Jun 28, 2025 at 12:05am', TIMEZONE)?.toISOString(), '2025-06-28T06:05:00.000Z')
    assert.equal(parseCompletedAt('', TIMEZONE), null)
})
