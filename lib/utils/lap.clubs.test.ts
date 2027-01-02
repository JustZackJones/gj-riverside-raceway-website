import assert from 'node:assert/strict'
import test from 'node:test'
import { lapClubs } from '@/content/lap.clubs'
import { getLapClubStandings, getRaceMinutes, LapClubConfig, LapClubResult, splitClassName, validateLapClubs } from './lap.clubs'

const season = { name: 'Fall', from: '2026-10-24', raceMinutes: 4, classes: [{ name: 'Losi Nascar', clubs: [50, 60, 70] }] }
const config: LapClubConfig = { tracks: [{ name: 'Oval', liveTimeTrack: 'Indoor', seasons: [season] }], trackCorrections: { 9: 'Indoor' } }

let nextRace = 1
function result(driverName: string, laps: number, date: string, changes: Partial<LapClubResult> = {}): LapClubResult {
    return {
        eventID: 1, track: 'Indoor', date, raceResultID: nextRace++, completedAt: new Date(`${date}T20:00:00Z`), roundName: 'Qualifier Round 2',
        className: 'Losi Nascar (Heat 1/2)', finishPosition: 1, driverName, laps, totalTime: 242, raceLength: '4:00 Timed', ...changes,
    }
}
function getClubs(results: LapClubResult[], from = config) {
    return getLapClubStandings(from, results)[0].seasons[0].classes[0].clubs
}
const names = (results: LapClubResult[]) => getClubs(results).map(({ laps, members }) => [laps, members.map((member) => member.driverName)])

test('one run gets a driver into its club and every club below it', () => {
    assert.deepEqual(names([result('CASEY', 61, '2026-11-01')]), [[70, []], [60, ['CASEY']], [50, ['CASEY']]])
})

test('lists the newest member first, with the run that got them in and their best', () => {
    const results = [
        result('CASEY', 72, '2026-12-01', { className: 'LOSI NASCAR A-Main', roundName: 'Main Events' }),
        result('CASEY', 50, '2026-11-01'), result('DREW', 60, '2026-11-08'), result('CASEY', 49, '2026-10-30'),
    ]
    assert.deepEqual(names(results), [[70, ['CASEY']], [60, ['CASEY', 'DREW']], [50, ['DREW', 'CASEY']]])
    const casey = getClubs(results)[2].members[1]
    assert.deepEqual([casey.joined.date, casey.joined.laps, casey.joined.race], ['2026-11-01', 50, 'Qualifier Round 2'])
    assert.deepEqual([casey.best.laps, casey.best.race, casey.highestClub], [72, 'A-Main', 70])
})

test('only counts the season dates, track, class and race length', () => {
    assert.deepEqual(names([
        result('EARLY', 60, '2026-10-23'), result('FIRSTDAY', 50, '2026-10-24'),
        result('DIRT', 60, '2026-11-01', { track: 'Outdoor' }), result('CORRECTED', 50, '2026-11-02', { track: 'Outdoor', eventID: 9 }),
        result('OTHERCLASS', 60, '2026-11-01', { className: 'Mod Losi Nascar A-Main' }),
        result('LONGER', 70, '2026-11-01', { raceLength: '5:00 Timed' }), result('HUNDRED', 100, '2026-11-01', { raceLength: '100 Laps' }),
        result('', 60, '2026-11-01'), result('DNS', 0, '2026-11-01'),
    ]), [[70, []], [60, []], [50, ['CORRECTED', 'FIRSTDAY']]])
})

test('goes by the leader when the race length was not saved', () => {
    const leader = result('LEADER', 60, '2026-11-01', { raceLength: null, totalTime: 243.1 })
    // Broke down, but had already done enough laps
    const other = result('OTHER', 50, '2026-11-01', { raceLength: null, totalTime: 201, finishPosition: 2, raceResultID: leader.raceResultID })
    assert.deepEqual(names([other, leader])[2], [50, ['LEADER', 'OTHER']])
})

test('reads race lengths', () => {
    assert.equal(getRaceMinutes('4:00 Timed', 400), 4)
    assert.equal(getRaceMinutes('100 Laps', 243), null)
    assert.equal(getRaceMinutes(null, 248.31), 4)
    assert.equal(getRaceMinutes(null, 280), null)
    assert.equal(getRaceMinutes(null, 239.9), null)
    assert.equal(getRaceMinutes(null, null), null)
})

test('splits the class from the race', () => {
    assert.deepEqual(splitClassName('13.5 Super Stock (Heat 1/1)'), { name: '13.5 Super Stock', race: 'Heat 1/1' })
    assert.deepEqual(splitClassName('Losi 1/12 Stock Nascar B-Main'), { name: 'Losi 1/12 Stock Nascar', race: 'B-Main' })
    assert.deepEqual(splitClassName('Midget'), { name: 'Midget', race: '' })
})

test('the config is valid, and mistakes in it are caught', () => {
    validateLapClubs(lapClubs)
    const withSeason = (changes: object) => ({ ...config, tracks: [{ ...config.tracks[0], seasons: [{ ...season, ...changes }] }] })
    assert.throws(() => validateLapClubs(withSeason({ from: '10/24/2026' })), /dates/)
    assert.throws(() => validateLapClubs(withSeason({ to: '2026-10-01' })), /dates/)
    assert.throws(() => validateLapClubs(withSeason({ classes: [{ name: 'Losi Nascar', clubs: [] }] })), /clubs/)
})
