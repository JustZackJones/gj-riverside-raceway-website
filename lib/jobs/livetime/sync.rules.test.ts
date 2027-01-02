import assert from 'node:assert/strict'
import test from 'node:test'
import { needsCheck } from './sync.rules'

const RACE = new Date('2026-12-08T00:00:00Z')
const check = (syncedAt: string | null, now: string) => needsCheck(RACE, syncedAt ? new Date(syncedAt) : null, new Date(now), 'America/Denver')

test('checks an event that was never fully saved, however old', () => {
    assert.equal(check(null, '2030-01-01T00:00:00-07:00'), true)
})
test('checks an upcoming event a few times a day', () => {
    assert.equal(check('2026-12-01T08:00:00-07:00', '2026-12-01T13:00:00-07:00'), false)
    assert.equal(check('2026-12-01T08:00:00-07:00', '2026-12-01T14:00:00-07:00'), true)
})
test('always checks on race day, and until noon the day after', () => {
    assert.equal(check('2026-12-08T17:59:00-07:00', '2026-12-08T18:00:00-07:00'), true)
    assert.equal(check('2026-12-08T23:30:00-07:00', '2026-12-08T23:59:00-07:00'), true)
    assert.equal(check('2026-12-09T11:30:00-07:00', '2026-12-09T11:59:00-07:00'), true)
})
test('checks once more after that, and then never again', () => {
    assert.equal(check('2026-12-09T11:59:00-07:00', '2026-12-09T12:10:00-07:00'), true)
    assert.equal(check('2026-12-09T12:10:00-07:00', '2026-12-09T12:40:00-07:00'), false)
    assert.equal(check('2026-12-09T12:10:00-07:00', '2030-01-01T00:00:00-07:00'), false)
})
