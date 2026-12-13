import Logger from '@/lib/utils/logger'
import GoogleApiClient from '@/lib/apis/google/google.api.client'

export interface YouTubeSearchResponse {
    items?: Array<{
        id?: {
            videoId?: string
        }
    }>
}

export default class YoutubeApiClient extends GoogleApiClient {
    static logger: Logger = new Logger('YoutubeApiClient')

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
            YoutubeApiClient.logger.error('Unable to retrieve YouTube live-stream status:' + response.status)
        } else {
            const responseJson = await response.json()
            YoutubeApiClient.logger.info(`YouTube API response with ${JSON.stringify(responseJson).length} chars`)
            const result = responseJson as YouTubeSearchResponse
            liveVideoId = result.items?.[0]?.id?.videoId ?? null
        }

        return liveVideoId
    }
}