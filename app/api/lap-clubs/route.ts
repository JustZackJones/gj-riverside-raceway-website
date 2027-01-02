import { lapClubs } from '@/content/lap.clubs'
import Responses from '@/lib/api/responses'
import LiveTimeEventRoundResults from '@/lib/db/livetime.round.results'
import { getLapClubStandings } from '@/lib/utils/lap.clubs'

// Without this it would be worked out once, when the site is built
export const dynamic = 'force-dynamic'

export async function GET() {
  try {
    const tracks = lapClubs.tracks.map((track) => track.liveTimeTrack)
    const results = await LiveTimeEventRoundResults.getForLapClubs(tracks, Object.keys(lapClubs.trackCorrections).map(Number))
    return Responses.ok(getLapClubStandings(lapClubs, results))
  } catch (error) {
    return Responses.serverError('Lap clubs are unavailable', error)
  }
}
