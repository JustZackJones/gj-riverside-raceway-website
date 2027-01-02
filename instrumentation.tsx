/** Runs once when the server starts */
export async function register() {
    // Next.js also loads this file for its edge runtime, which can't connect to the database
    if (process.env.NEXT_RUNTIME === 'nodejs') {
        // For running against a database that another server already keeps in sync, like the live one
        if (process.env.LIVETIME_SYNC === 'off') return

        const { default: LiveTimeSync } = await import('@/lib/jobs/livetime/livetime.sync')
        new LiveTimeSync().start()

        const { default: YoutubeSync } = await import('@/lib/jobs/youtube/youtube.sync')
        new YoutubeSync().start()
    }
}
