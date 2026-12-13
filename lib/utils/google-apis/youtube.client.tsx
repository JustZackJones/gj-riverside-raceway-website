import GoogleApiClient from './google.api.client'

export interface YouTubeSearchResponse {
    items?: Array<{
        id?: {
            videoId?: string
        }
    }>
}

export default class YoutubeClient extends GoogleApiClient {
    baseUrl(path?: string) {
        return super.baseUrl("youtube/v3/" + (path ?? ""))
    }

    async getLiveVideoId(apiKey: string, channelId: string) {
        const searchParameters = new URLSearchParams({
            part: 'id',
            channelId,
            eventType: 'live',
            maxResults: '1',
            type: 'video',
            key: apiKey,
        })
        const response = await this.get(`search?${searchParameters}`)

        let liveVideoId = null
        if (!response.ok) {
            console.error('Unable to retrieve YouTube live-stream status:', response.status)
        } else {
            const result = await response.json() as YouTubeSearchResponse
            liveVideoId = result.items?.[0]?.id?.videoId ?? null
        }

        return liveVideoId
    }
}