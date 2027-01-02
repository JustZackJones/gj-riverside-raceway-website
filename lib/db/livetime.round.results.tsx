import { prisma } from '@/lib/prisma'
import { LiveTimeEventRoundResult, Prisma } from '@/generated/prisma/client'
import type { LapClubResult } from '@/lib/utils/lap.clubs'
import { getRaceDate } from '@/lib/utils/race.schedule'
import LiveTimeEvents from './livetime'
import LiveTimeEventRounds from './livetime.rounds'

export type RoundResultsByClass = Record<string, LiveTimeEventRoundResult[]>
export type EventResultsByRound = Record<string, RoundResultsByClass>


export default class LiveTimeEventRoundResults {

    static async getEventResults(eventID: number): Promise<EventResultsByRound> {
        const rounds = await LiveTimeEventRounds.getRoundsByEventId(eventID);
        const resultsByType: Map<string, RoundResultsByClass> = new Map<string, RoundResultsByClass>();
        for (const round of rounds) {
            const results = await this.getRoundResults(round.roundID);
            resultsByType.set(round.name, results);
        }
        return Object.fromEntries(resultsByType);
    }

    static async getRoundResults(roundID: number): Promise<RoundResultsByClass> {
        const results = await prisma.liveTimeEventRoundResult.findMany({
            where: { roundID },
            orderBy: [{ raceResultID: 'asc' }, { finishPosition: 'asc' }],
        });

        const resultsByClass: Map<string, LiveTimeEventRoundResult[]> = new Map<string, LiveTimeEventRoundResult[]>();
        for (const result of results) {
            const className = result.className || 'Unknown Class';
            if (!resultsByClass.has(className)) {
                resultsByClass.set(className, []);
            }
            resultsByClass.get(className)!.push(result);
        }
        return Object.fromEntries(resultsByClass);
    }
    
    /** Every result at these tracks, and at these events whatever their track */
    static async getForLapClubs(tracks: string[], eventIDs: number[]): Promise<LapClubResult[]> {
        const results = await prisma.liveTimeEventRoundResult.findMany({
            where: { round: { liveTimeEvent: { startedAt: { not: null }, OR: [{ track: { in: tracks } }, { id: { in: eventIDs } }] } } },
            select: {
                raceResultID: true, completedAt: true, className: true, finishPosition: true, driverName: true, laps: true, totalTime: true,
                round: { select: { name: true, liveTimeEvent: { select: { id: true, track: true, startedAt: true } } } },
            },
        })
        return results.map(({ round: { name, liveTimeEvent: { id, track, startedAt } }, ...result }) => ({
            ...result, roundName: name, eventID: id, track, date: getRaceDate(startedAt!),
            // Not saved yet, so the length is worked out from the leader's time
            raceLength: null,
        }))
    }

    /** Swaps one race's results in a single step, so visitors never see them missing */
    static async replaceForRace(raceResultID: number, data: Prisma.LiveTimeEventRoundResultCreateManyInput[]): Promise<void> {
        await prisma.$transaction([
            prisma.liveTimeEventRoundResult.deleteMany({ where: { raceResultID } }),
            prisma.liveTimeEventRoundResult.createMany({ data }),
        ])
    }

    static async deleteRaces(raceResultIDs: number[]): Promise<void> {
        await prisma.liveTimeEventRoundResult.deleteMany({ where: { raceResultID: { in: raceResultIDs } } })
    }
}
