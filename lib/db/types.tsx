//Bunch of different types to help with database queries.
//  Use prisma generated types where possible.

import { Prisma } from "@/generated/prisma/client"

//Sort order type
export type SortOrder = 'asc' | 'desc'

//Possible fields to order EventType by
export type LiveTimeEventOrderBy = 'id' | 'name' | 'entries' | 'drivers' | 'laps' | 'startedAt' | 'createdAt' | 'updatedAt'
//Possible fields to order TrackEvent by
export type TrackEventOrderBy = 'id' | 'typeId' | 'name' | 'createdAt' | 'updatedAt' | 'start' | 'end'

// What to load along with an event. Live videos are in the order they were streamed.
export const trackEventInclude = {
    liveTimeEvent: true,
    liveVideos: { orderBy: { startedAt: 'asc' } },
} as const satisfies Prisma.TrackEventInclude

// Type for event with its relations included
export type TrackEventWithLiveTime = Prisma.TrackEventGetPayload<{
    include: typeof trackEventInclude
}>