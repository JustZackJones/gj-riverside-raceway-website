import Service from '@/lib/services/service';
import Cache from '@/lib/db/cache';
import Logger from '@/lib/utils/logger';
import EnvironmentService from '@/lib/services/environment.service';
import YoutubeApiClient from '@/lib/utils/apis/google-apis/youtube.client';

export interface YoutubeLiveStatus {
    liveVideoId: string | null
}

export default class YoutubeDataService extends Service {
    static logger: Logger = new Logger('YoutubeDataService')
    
    static get YOUTUBE_LIVE_VIDEO_CACHE_TTL() {
        return 15 * 60 * 1000; // 15 minutes in milliseconds
    }
    static get YOUTUBE_LIVE_VIDEO_ID_CACHE_KEY() {
        return 'youtube_live_video_id';
    }

    //Service for interacting with the YouTube Data API
    static async getLiveVideoIdForConfiguredChannel(): Promise<YoutubeLiveStatus> {
        const cachedVideoId = await Cache.get(this.YOUTUBE_LIVE_VIDEO_ID_CACHE_KEY);

        //Note that the cache might still be null here
        //  We will let that value remain null until it expires to avoid 429s
        if (cachedVideoId) {
            this.logger.info(`Found cached video ID: ${cachedVideoId.value}`);
            return { liveVideoId: cachedVideoId.value };
        } else {
            let youtubeClient = new YoutubeApiClient(EnvironmentService.googleApiKey)
            const liveVideoId = await youtubeClient.getLiveVideoId(EnvironmentService.youtubeChannelId)
            this.logger.info(`Fetched live video ID: ${liveVideoId}`);
            await Cache.set(this.YOUTUBE_LIVE_VIDEO_ID_CACHE_KEY, liveVideoId, this.YOUTUBE_LIVE_VIDEO_CACHE_TTL / 1000)
            return { liveVideoId }
        }
    }
}