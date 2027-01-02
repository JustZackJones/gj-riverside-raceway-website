import assert from 'node:assert/strict'
import test from 'node:test'
import { matchLiveVideos } from '@/lib/jobs/youtube/live.video.rules'

const TIMEZONE = 'America/Denver'
const NOW = new Date('2026-12-31T00:00:00Z')

function video(videoID: string, startedAt: string, endedAt: string | null) {
    return { videoID, startedAt: new Date(startedAt), endedAt: endedAt ? new Date(endedAt) : null }
}
function event(id: number, start: string, cancelled = false) {
    return { id, start: new Date(start), cancelled }
}
function match(videos: ReturnType<typeof video>[], events: ReturnType<typeof event>[], now = NOW) {
    return matchLiveVideos(videos, events, now, TIMEZONE).map(({ videoID, trackEventID }) => [videoID, trackEventID])
}

test('links every stream of a day to its event', () => {
    const videos = [video('a', '2026-12-08T23:40:00Z', '2026-12-08T23:49:48Z'), video('b', '2026-12-08T23:50:00Z', '2026-12-09T04:35:00Z')]
    assert.deepEqual(match(videos, [event(1, '2026-12-08T07:00:00Z'), event(2, '2026-12-09T07:00:00Z')]), [['a', 1], ['b', 1]])
})

test("uses the track's date for a stream that starts after midnight UTC", () => {
    const videos = [video('a', '2026-03-18T00:35:00Z', '2026-03-18T01:13:00Z')]
    assert.deepEqual(match(videos, [event(1, '2026-03-17T06:00:00Z'), event(2, '2026-03-18T06:00:00Z')]), [['a', 1]])
})

test('leaves out false starts, including one that only just went live', () => {
    const events = [event(1, '2026-03-17T06:00:00Z')]
    assert.deepEqual(match([video('a', '2026-03-17T20:00:00Z', '2026-03-17T20:00:20Z')], events), [])

    const live = [video('a', '2026-03-17T20:00:00Z', null)]
    assert.deepEqual(match(live, events, new Date('2026-03-17T20:01:00Z')), [])
    assert.deepEqual(match(live, events, new Date('2026-03-17T20:10:00Z')), [['a', 1]])
})

test('links a stream to an event LiveTime has a day early, unless that day has its own stream', () => {
    const events = [event(1, '2026-05-29T06:00:00Z')]
    const nextDay = video('a', '2026-05-30T16:43:00Z', '2026-05-30T23:26:00Z')
    assert.deepEqual(match([nextDay], events), [['a', 1]])

    const sameDay = video('b', '2026-05-29T16:43:00Z', '2026-05-29T23:26:00Z')
    assert.deepEqual(match([nextDay, sameDay], events), [['b', 1]])
})

test('leaves out practice the day before a race, and cancelled events', () => {
    const videos = [video('a', '2026-12-04T18:04:00Z', '2026-12-05T03:06:00Z')]
    assert.deepEqual(match(videos, [event(1, '2026-12-05T07:00:00Z'), event(2, '2026-12-04T07:00:00Z', true)]), [])
})
