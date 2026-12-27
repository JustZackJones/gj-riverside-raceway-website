import { prisma } from '@/lib/prisma'
import { SortOrder } from './types'
import { CacheEntry, CacheLogAction, CacheLogResult, Prisma } from '@/generated/prisma/client'
import Logger from '@/lib/utils/logger'

export default class Cache {
    static logger: Logger = new Logger('Cache')

    //Return a cache entry for the given key, or null if it doesn't exist or has expired
    static async get(key: string): Promise<CacheEntry | null> {

        try {
            //See if an entry exists for the given key
            const entry = await prisma.cacheEntry.findUnique({
                where: { key, expiresAt: { gt: new Date() } }
            })
            
            Cache.log(key, CacheLogAction.GET, entry ? CacheLogResult.HIT : CacheLogResult.MISS)
            Cache.logger.info(`Returning cache entry for key: ${key}: ${entry ? 'HIT' : 'MISS'}`)
            return entry
        } catch (error) {
            Cache.log(key, CacheLogAction.GET, CacheLogResult.FAILURE)
            Cache.logger.error(`Error getting cache entry for key: ${key}: ${error}`)
            return null
        }
    }

    //Set a cache entry for the given key with the specified value and TTL (time-to-live)
    //  Note that the TTL is in seconds, and the expiration time will be calculated based on the current time plus the TTL
    //  If the key already existed before, it will be updated with the new value, TTL, and expiration time
    static async set(key: string, value: any, ttl: number): Promise<CacheEntry> {
        const expiresAt = new Date(Date.now() + ttl * 1000)
        Cache.logger.info(`Setting cache entry for key: ${key}, expires at: ${expiresAt}`)
        try {
            const result = await prisma.cacheEntry.upsert({
                where: { key },
                update: { value, ttl, expiresAt },
                create: { key, value, ttl, expiresAt }
            })
            Cache.log(key, CacheLogAction.SET, CacheLogResult.SUCCESS)
            return result
        } catch (error) {
            Cache.log(key, CacheLogAction.SET, CacheLogResult.FAILURE)
            throw error
        }
    }

    //Delete the cache entry for the given key
    static async delete(key: string, reason: string | null = null): Promise<CacheEntry> {
        Cache.logger.info(`Deleting cache entry for key: ${key}${reason ? `, reason: ${reason}` : ''}`)
        try {
            const result = await prisma.cacheEntry.delete({where: { key }})
            Cache.log(key, CacheLogAction.DELETE, CacheLogResult.SUCCESS)
            return result
        } catch (error) {
            Cache.log(key, CacheLogAction.DELETE, CacheLogResult.FAILURE)
            throw error
        }
    }

    static async log(key: string, action: CacheLogAction, result: CacheLogResult): Promise<void> {
        Cache.logger.info(`Logging cache action for key: ${key}, action: ${action}, result: ${result}`)
        try {
            await prisma.cacheLog.create({
                data: { key, action, result }
            })
        } catch (error) {
            Cache.logger.error(`Error logging cache action for key: ${key}: ${error}`)
        }
    }
}


