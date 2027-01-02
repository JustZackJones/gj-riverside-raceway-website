import { prisma } from '@/lib/prisma'
import { LiveTimeEventRound, Prisma } from '@/generated/prisma/client'

export default class LiveTimeEventRounds {
    static async getByEventId(liveTimeEventID: number): Promise<LiveTimeEventRound[]> {
        return prisma.liveTimeEventRound.findMany({
            where: { liveTimeEventID },
            orderBy: [{ type: 'asc' }, { roundNumber: 'asc' }, { name: 'asc' }],
        })
    }

    static async getRoundsByEventId(liveTimeEventID: number): Promise<LiveTimeEventRound[]> {
        return prisma.liveTimeEventRound.findMany({
            where: { liveTimeEventID },
            orderBy: [{ type: 'asc' }, { roundNumber: 'asc' }, { name: 'asc' }],
        })
    }

    static async getMainRoundByEventId(liveTimeEventID: number): Promise<LiveTimeEventRound | null> {
        const rounds = await LiveTimeEventRounds.getRoundsByEventId(liveTimeEventID);
        return rounds.find(round => round.type === 'main') || null;
    }

    static async getQualifierRoundsByEventId(liveTimeEventID: number): Promise<LiveTimeEventRound[]> {
        const rounds = await LiveTimeEventRounds.getRoundsByEventId(liveTimeEventID);
        return rounds.filter(round => round.type === 'qualifier');
    }

    /** Adds or updates rounds. What's saved under them is left alone. */
    static async save(rounds: Prisma.LiveTimeEventRoundCreateManyInput[]): Promise<void> {
        await prisma.$transaction(rounds.map((round) => (
            prisma.liveTimeEventRound.upsert({ where: { roundID: round.roundID }, create: round, update: round })
        )))
    }

    /** Deletes rounds along with their lineups and results */
    static async delete(roundIDs: number[]): Promise<void> {
        const where = { roundID: { in: roundIDs } }
        await prisma.$transaction([
            prisma.liveTimeEventRoundHeat.deleteMany({ where }),
            prisma.liveTimeEventRoundResult.deleteMany({ where }),
            prisma.liveTimeEventRound.deleteMany({ where }),
        ])
    }
}
