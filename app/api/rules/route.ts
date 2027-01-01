import Responses from '@/lib/api/responses'
import TrackRulesService from '@/lib/services/track.rules.service'

export async function GET() {
  return Responses.ok(TrackRulesService.getAvailable())
}
