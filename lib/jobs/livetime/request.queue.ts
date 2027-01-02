import Logger from '@/lib/utils/logger'
import { HttpError } from '@/lib/utils/scraper.utils'

/** A range of milliseconds to pick a random wait from */
type Range = [min: number, max: number]

export type RequestTask = {
    /** Identifies the request. A task is ignored if the queue already has one with the same key. */
    key: string
    /** Urgent tasks go first, and with shorter waits */
    urgent: boolean
    /** Higher goes first, among tasks that are equally urgent */
    order: number
    run: () => Promise<void>
    /** Called once it succeeded, or failed for the last time */
    onDone?: (succeeded: boolean) => Promise<void> | void
}

export type RequestQueueOptions = {
    /** How long to wait between requests */
    urgentGap: Range
    normalGap: Range
    /** How long to wait before the first retry. Doubles each time. */
    retryDelay: number
    /** How long to stop entirely when the site says it's overloaded, unless it asks for longer */
    overloadPause: number
    maxAttempts: number
}

/** Makes requests one at a time, with a random wait between them, so that a site never gets a burst of traffic */
export default class RequestQueue {
    private static logger = new Logger('RequestQueue')

    private tasks = new Map<string, RequestTask & { attempts: number, notBefore: number }>()
    private isWorking = false
    private wakeUp: (() => void) | null = null
    private pausedUntil = 0
    private lastRequestAt = 0
    private gapPosition = 0

    constructor(private options: RequestQueueOptions) {}

    add(task: RequestTask): void {
        const existing = this.tasks.get(task.key)
        if (existing) existing.urgent ||= task.urgent
        else this.tasks.set(task.key, { ...task, attempts: 0, notBefore: 0 })

        // It might be able to run sooner than what the queue is waiting for
        this.wakeUp?.()
        if (!this.isWorking) void this.work()
    }

    private async work(): Promise<void> {
        this.isWorking = true
        while (this.tasks.size > 0) {
            const task = this.getNext()
            const [min, max] = task.urgent ? this.options.urgentGap : this.options.normalGap
            const gapEnd = this.lastRequestAt + min + this.gapPosition * (max - min)
            const wait = Math.max(gapEnd, this.pausedUntil, task.notBefore) - Date.now()

            if (wait > 0) await this.sleep(wait)
            else await this.run(task)
        }
        this.isWorking = false
    }

    /** The best task that can run now, or else the first one that will be able to */
    private getNext() {
        const now = Date.now()
        return [...this.tasks.values()].reduce((best, task) => {
            const bestDelay = Math.max(best.notBefore - now, 0)
            const delay = Math.max(task.notBefore - now, 0)
            if (delay !== bestDelay) return delay < bestDelay ? task : best
            if (task.urgent !== best.urgent) return task.urgent ? task : best
            return task.order > best.order ? task : best
        })
    }

    private async run(task: RequestTask & { attempts: number, notBefore: number }): Promise<void> {
        let succeeded = false
        try {
            await task.run()
            succeeded = true
        } catch (error) {
            task.attempts++
            const isOverloaded = error instanceof HttpError && (error.status === 429 || error.status === 503)
            if (isOverloaded) this.pausedUntil = Date.now() + Math.max(error.retryAfter, this.options.overloadPause)
            RequestQueue.logger.warn(`${task.key} failed (attempt ${task.attempts} of ${this.options.maxAttempts}): ${error}`)
        }
        this.lastRequestAt = Date.now()
        this.gapPosition = Math.random()

        if (!succeeded && task.attempts < this.options.maxAttempts) {
            task.notBefore = Date.now() + this.options.retryDelay * 2 ** (task.attempts - 1)
            return
        }

        this.tasks.delete(task.key)
        try {
            await task.onDone?.(succeeded)
        } catch (error) {
            RequestQueue.logger.error(`Finishing ${task.key} failed: ${error}`)
        }
    }

    private async sleep(ms: number): Promise<void> {
        let timer: NodeJS.Timeout | undefined
        await new Promise<void>((resolve) => {
            this.wakeUp = resolve
            timer = setTimeout(resolve, ms)
        })
        clearTimeout(timer)
        this.wakeUp = null
    }
}
