// Types for API responses, derived from what the backend returns so that a database change shows up as a type error in the UI.
// Everything here is a type-only import, so no backend code ends up in the browser.
import type { TrackEventWithLiveTime } from '@/lib/db/types'
import type { EventResultsByRound as DbEventResultsByRound } from '@/lib/db/livetime.round.results'

export type { TrackRuleSet, TrackRuleSetSummary } from '@/lib/services/track.rules.service'
export type { LapClubMember, LapClubRun, LapClubTrackStandings } from '@/lib/utils/lap.clubs'
export type { YoutubeLiveStatus } from '@/lib/services/youtube.data.service'

/** What a value looks like after being sent as JSON, where dates become strings */
type Serialized<T> =
    T extends Date ? string :
    T extends (infer Item)[] ? Serialized<Item>[] :
    T extends object ? { [Key in keyof T]: Serialized<T[Key]> } :
    T

export type TrackEvent = Serialized<TrackEventWithLiveTime>

/** Results keyed by round name, then by class name */
export type EventResultsByRound = Serialized<DbEventResultsByRound>

/** One driver's result in one race */
export type DriverResult = EventResultsByRound[string][string][number]
