import { prisma } from '@/lib/prisma'
import { Prisma } from '@/generated/prisma/client'

export default class ScrapeLogs {
    static async create(data: Prisma.ScrapeLogCreateInput): Promise<void> {
        await prisma.scrapeLog.create({ data })
    }
}
