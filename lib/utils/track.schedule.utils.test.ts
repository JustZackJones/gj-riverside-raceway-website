import assert from 'node:assert/strict'
import test from 'node:test'
import TrackScheduleUtils from '@/lib/utils/track.schedule.utils'

test('takes the date out of event names', () => {
    const names = {
        '1/2/2027 Indoor Carpet Oval': 'Indoor Carpet Oval',
        '01/06/26 Tuesday Indoor': 'Tuesday Indoor',
        '100th Race Day - 11/21/2026 Carpet Oval': '100th Race Day - Carpet Oval',
        'Club Race - 11/21/2026': 'Club Race',
        'Losi 1/12 Stock Nascar': 'Losi 1/12 Stock Nascar',
    }
    for (const [name, title] of Object.entries(names)) assert.equal(TrackScheduleUtils.withoutDate(name), title)
})

test('keeps a name that is only a date', () => {
    assert.equal(TrackScheduleUtils.withoutDate('07/26/2025'), '07/26/2025')
})
