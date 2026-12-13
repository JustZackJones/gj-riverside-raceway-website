import { prisma } from '@/lib/prisma'
import { SortOrder } from './types'
import { CacheEntry, Prisma } from '@prisma/client'
import Logger from '@/lib/utils/logger'

export default class Cache {
    static logger: Logger = new Logger('Cache')

    //Return a cache entry for the given key, or null if it doesn't exist or has expired
    static async get(key: string): Promise<CacheEntry | null> {
        //See if an entry exists for the given key
        let entry = await prisma.cacheEntry.findUnique({
            where: { key }
        })
        //If the entry has expired, delete it and set it to null
        if (entry && entry.expiresAt < new Date()) {
            await Cache.delete(key, 'Expired')
            entry = null
        }
        Cache.logger.info(`Returning cache entry for key: ${key}: ${entry ? 'HIT' : 'MISS'}`)
        return entry
    }

    //Set a cache entry for the given key with the specified value and TTL (time-to-live)
    //  Note that the TTL is in seconds, and the expiration time will be calculated based on the current time plus the TTL
    //  If the key already existed before, it will be updated with the new value, TTL, and expiration time
    static async set(key: string, value: any, ttl: number): Promise<CacheEntry> {
        const expiresAt = new Date(Date.now() + ttl * 1000)
        Cache.logger.info(`Setting cache entry for key: ${key}, expires at: ${expiresAt}`)
        return prisma.cacheEntry.upsert({
            where: { key },
            update: { value, ttl, expiresAt },
            create: { key, value, ttl, expiresAt }
        })
    }

    //Delete the cache entry for the given key
    static async delete(key: string, reason: string | null = null): Promise<CacheEntry> {
        Cache.logger.info(`Deleting cache entry for key: ${key}${reason ? `, reason: ${reason}` : ''}`)
        return prisma.cacheEntry.delete({where: { key }})
    }
}


