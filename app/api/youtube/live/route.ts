import Responses from '@/lib/api/responses'
import YoutubeApiClient from '@/lib/utils/apis/google-apis/youtube.client'

const LIVE_STATUS_CACHE_MS = 15 * 60 * 1000

export const revalidate = 900

interface LiveStatus {
    liveVideoId: string | null
}

let cachedStatus: LiveStatus | null = null
let cacheExpiresAt = 0
let pendingStatus: Promise<LiveStatus> | null = null

export async function GET() {
    const now = Date.now()
    let result: LiveStatus | null = { liveVideoId: null }

    if (cachedStatus && now < cacheExpiresAt) {
        result = cachedStatus
        console.log("Using cached live status:", result);
    } else {
        console.log("Fetching new live status...");
        
        const channelId = process.env.YOUTUBE_CHANNEL_ID ?? ""
        const apiKey = process.env.GOOGLE_API_KEY ?? ""

        if (false && channelId && apiKey) {
            try {
                let youtubeClient = new YoutubeApiClient(apiKey)
                const liveVideoId = await youtubeClient.getLiveVideoId(channelId)

                cachedStatus = { liveVideoId }
                result = cachedStatus
                cacheExpiresAt = Date.now() + LIVE_STATUS_CACHE_MS
            } finally {
                pendingStatus = null
            }
        }
    }
    return Responses.ok(result)
}
