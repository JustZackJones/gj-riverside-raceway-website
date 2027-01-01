import Responses from '@/lib/api/responses'
import TrackRulesService from '@/lib/services/track.rules.service'

export async function GET(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params
  try {
    const ruleSet = await TrackRulesService.getById(id)
    if (!ruleSet) return Responses.notFound('Rule set not found');
    return Responses.ok(ruleSet)
  } catch (error) {
    return Responses.serverError('Rule set is unavailable', error)
  }
}
