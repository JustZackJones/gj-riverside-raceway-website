import { events as eventConfig } from '@/content/events'
import YoutubeApiClient from '@/lib/apis/google/youtube.api.client'
import Events from '@/lib/db/events'
import LiveVideos from '@/lib/db/live.videos'
import { matchLiveVideos } from '@/lib/jobs/youtube/live.video.rules'
import EnvironmentService from '@/lib/services/environment.service'
import Logger from '@/lib/utils/logger'

const SYNC_INTERVAL_MS = 30 * 60 * 1000

/**
 * Keeps the live videos in the database matching the YouTube channel.
 * Goes through the whole channel every time, so removed videos and changed event dates are picked up too.
 */
export default class YoutubeSync {
    private logger = new Logger('YoutubeSync')

    start(): void {
        if (!EnvironmentService.googleApiKey || !EnvironmentService.youtubeChannelId) {
            this.logger.warn('Not starting, since GOOGLE_API_KEY or YOUTUBE_CHANNEL_ID is missing')
            return
        }
        this.run()
    }

    private async run(): Promise<void> {
        await this.sync().catch((error) => this.logger.error(`Sync failed: ${error}`))
        setTimeout(() => this.run(), SYNC_INTERVAL_MS)
    }

    async sync(): Promise<void> {
        const videos = await new YoutubeApiClient(EnvironmentService.googleApiKey).getLiveVideos(EnvironmentService.youtubeChannelId)
        // More likely to be a problem with YouTube than every video being gone
        if (videos.length === 0) throw new Error('YouTube returned no live videos, so what was saved is kept')

        const matched = matchLiveVideos(videos, await Events.getMany(), new Date(), eventConfig.timezone)
        // With an empty database, LiveTime may not have filled in the events yet
        if (matched.length === 0) throw new Error('None of the live videos match an event, so what was saved is kept')

        await LiveVideos.replaceAll(matched)
        this.logger.info(`Linked ${matched.length} of ${videos.length} live videos to events`)
    }
}
