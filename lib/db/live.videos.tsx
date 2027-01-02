import { prisma } from '@/lib/prisma'
import { Prisma } from '@/generated/prisma/client'

export default class LiveVideos {
    /** Replaces everything that's saved. Just two queries, since one for each video can take longer than a transaction is allowed to. */
    static async replaceAll(videos: Prisma.LiveVideoCreateManyInput[]): Promise<void> {
        await prisma.$transaction([
            prisma.liveVideo.deleteMany(),
            prisma.liveVideo.createMany({ data: videos }),
        ])
    }
}
