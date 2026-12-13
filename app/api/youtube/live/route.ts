import Responses from '@/lib/api/responses'
import YoutubeDataService from '@/lib/services/youtube.data.service'

export async function GET() {
    const youtubeLiveStatus = await YoutubeDataService.getLiveVideoIdForConfiguredChannel()
    return Responses.ok(youtubeLiveStatus)
}
