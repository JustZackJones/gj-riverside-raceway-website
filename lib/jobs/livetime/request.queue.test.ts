import assert from 'node:assert/strict'
import test from 'node:test'
import { HttpError } from '@/lib/utils/scraper.utils'
import RequestQueue, { RequestQueueOptions } from './request.queue'

const OPTIONS: RequestQueueOptions = { urgentGap: [20, 30], normalGap: [60, 80], retryDelay: 30, overloadPause: 200, maxAttempts: 3 }

/** Adds tasks that record when they ran, and waits for all of them to be done */
async function runTasks(tasks: { key: string, urgent?: boolean, order?: number, fail?: (attempt: number) => Error | null }[]) {
    const queue = new RequestQueue(OPTIONS)
    const runs: { key: string, at: number }[] = []
    const outcomes: Record<string, boolean> = {}
    await Promise.all(tasks.map(({ key, urgent = false, order = 0, fail }) => new Promise<void>((resolve) => {
        let attempt = 0
        queue.add({
            key, urgent, order,
            run: async () => {
                runs.push({ key, at: Date.now() })
                const error = fail?.(++attempt)
                if (error) throw error
            },
            onDone: (succeeded) => { outcomes[key] = succeeded; resolve() },
        })
    })))
    return { keys: runs.map(({ key }) => key), gaps: runs.slice(1).map(({ at }, index) => at - runs[index].at), outcomes }
}

test('goes by urgency, then by order', async () => {
    const { keys } = await runTasks([{ key: 'first' }, { key: 'old', order: 1 }, { key: 'new', order: 2 }, { key: 'live', urgent: true }])
    assert.deepEqual(keys, ['first', 'live', 'new', 'old'])
})

test('waits between requests, and for less time when urgent', async () => {
    const normal = await runTasks([{ key: 'a' }, { key: 'b' }, { key: 'c' }])
    assert.ok(normal.gaps.every((gap) => gap >= 58), `${normal.gaps}`)
    const urgent = await runTasks([{ key: 'a', urgent: true }, { key: 'b', urgent: true }])
    assert.ok(urgent.gaps[0] >= 18 && urgent.gaps[0] < 58, `${urgent.gaps}`)
})

test('ignores a request that is already queued', async () => {
    const queue = new RequestQueue(OPTIONS)
    let runs = 0
    const add = (key: string, onDone?: () => void) => queue.add({ key, urgent: false, order: 0, run: async () => { runs++ }, onDone })
    add('a'); add('a'); add('a')
    await new Promise<void>((resolve) => add('b', resolve))
    assert.equal(runs, 2)
})

test('retries a failure, and then gives up without holding up the rest', async () => {
    const { keys, outcomes } = await runTasks([
        { key: 'flaky', fail: (attempt) => attempt === 1 ? new Error('timeout') : null },
        { key: 'broken', fail: () => new Error('broken') },
        { key: 'fine' },
    ])
    assert.deepEqual(outcomes, { flaky: true, broken: false, fine: true })
    assert.equal(keys.filter((key) => key === 'flaky').length, 2)
    assert.equal(keys.filter((key) => key === 'broken').length, 3)
})

test('pauses everything when the site is overloaded', async () => {
    const { keys, gaps } = await runTasks([
        { key: 'limited', fail: (attempt) => attempt === 1 ? new HttpError('url', 429, 0) : null },
        { key: 'other', urgent: true },
    ])
    assert.equal(keys.length, 3)
    assert.ok(gaps[0] >= 195, `${gaps}`)
})
