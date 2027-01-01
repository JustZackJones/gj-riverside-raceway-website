import Responses from '@/lib/api/responses'
import TrackRulesService from '@/lib/services/track.rules.service'

export async function GET(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params
  try {
    const pdf = await TrackRulesService.getPdfById(id)
    if (!pdf) return Responses.notFound('Rule set not found');
    return new Response(new Uint8Array(pdf.file), {
      headers: {
        'Content-Type': 'application/pdf',
        'Content-Disposition': `inline; filename*=UTF-8''${encodeURIComponent(pdf.filename)}`,
      },
    })
  } catch (error) {
    return Responses.serverError('Rule set PDF is unavailable', error)
  }
}
