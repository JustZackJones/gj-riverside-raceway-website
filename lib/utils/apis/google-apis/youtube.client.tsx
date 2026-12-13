import Logger from '@/lib/utils/logger'
import GoogleApiClient from '@/lib/utils/apis/google-apis/google.api.client'

export interface YouTubeSearchResponse {
    items?: Array<{
        id?: {
            videoId?: string
        }
    }>
}

export default class YoutubeClient extends GoogleApiClient {
    static logger: Logger = new Logger('YoutubeClient')

    baseUrl(path?: string) {
        return super.baseUrl("youtube/v3/" + (path ?? ""))
    }

    async getLiveVideoId(channelId: string) {
        const searchParameters = new URLSearchParams({
            part: 'id',
            channelId,
            eventType: 'live',
            maxResults: '1',
            type: 'video',
            key: this.apiKey,
        })
        const response = await this.get(`search?${searchParameters}`)

        let liveVideoId = null
        if (!response.ok) {
            YoutubeClient.logger.error('Unable to retrieve YouTube live-stream status:' + response.status)
        } else {
            const responseJson = await response.json()
            YoutubeClient.logger.info(`YouTube API response with ${JSON.stringify(responseJson).length} chars`)
            const result = responseJson as YouTubeSearchResponse
            liveVideoId = result.items?.[0]?.id?.videoId ?? null
        }

        return liveVideoId
    }
}