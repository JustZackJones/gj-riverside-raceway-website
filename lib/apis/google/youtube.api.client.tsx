import Logger from '@/lib/utils/logger'
import GoogleApiClient from '@/lib/apis/google/google.api.client'

export interface YouTubeSearchResponse {
    items?: Array<{
        id?: {
            videoId?: string
        }
    }>
}

interface YouTubeUploadsResponse {
    items?: { contentDetails: { videoId: string } }[]
    nextPageToken?: string
}

interface YouTubeVideosResponse {
    items?: {
        id: string
        /** Only there for videos that are, were, or will be a live stream */
        liveStreamingDetails?: { actualStartTime?: string, actualEndTime?: string }
    }[]
}

export interface YouTubeLiveVideo {
    videoID: string
    startedAt: Date
    /** Null while it's still live */
    endedAt: Date | null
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

    /**
     * Every live stream on the channel that has started, including the ones that are over. Regular uploads are left out.
     * Goes through all of the channel's videos, 50 at a time, which is far cheaper than using YouTube's search.
     */
    async getLiveVideos(channelId: string): Promise<YouTubeLiveVideo[]> {
        const liveVideos: YouTubeLiveVideo[] = []
        let pageToken: string | undefined
        do {
            const uploads: YouTubeUploadsResponse = await this.getJson('playlistItems', {
                part: 'contentDetails',
                // A channel's uploads playlist has the same ID as the channel, other than starting with UU
                playlistId: channelId.replace(/^UC/, 'UU'),
                maxResults: '50',
                ...(pageToken && { pageToken }),
            })
            const videoIds = (uploads.items ?? []).map((item) => item.contentDetails.videoId)
            if (videoIds.length > 0) {
                const videos: YouTubeVideosResponse = await this.getJson('videos', { part: 'liveStreamingDetails', id: videoIds.join(','), maxResults: '50' })
                for (const { id, liveStreamingDetails: live } of videos.items ?? []) {
                    if (!live?.actualStartTime) continue
                    liveVideos.push({
                        videoID: id,
                        startedAt: new Date(live.actualStartTime),
                        endedAt: live.actualEndTime ? new Date(live.actualEndTime) : null,
                    })
                }
            }
            pageToken = uploads.nextPageToken
        } while (pageToken)
        return liveVideos
    }

    private async getJson(path: string, parameters: Record<string, string>) {
        const response = await this.get(`${path}?${new URLSearchParams({ ...parameters, key: this.apiKey })}`)
        return response.json()
    }
}