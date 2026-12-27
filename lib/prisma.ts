import { PrismaClient } from '../generated/prisma/client'
import { PrismaMariaDb } from '@prisma/adapter-mariadb'

const dbUrl = new URL(process.env.DATABASE_URL!)
const isLocalHost =
  dbUrl.hostname === 'localhost' || dbUrl.hostname === '127.0.0.1' || dbUrl.hostname === '::1'
const socketPath = dbUrl.searchParams.get('socketPath') || undefined
const allowPublicKeyRetrievalParam = dbUrl.searchParams.get('allowPublicKeyRetrieval')
const allowPublicKeyRetrieval =
  allowPublicKeyRetrievalParam !== null ? allowPublicKeyRetrievalParam === 'true' : isLocalHost

const adapter = new PrismaMariaDb(
  {
    host: dbUrl.hostname === 'localhost' ? '127.0.0.1' : dbUrl.hostname,
    port: Number(dbUrl.port || 3306),
    ...(socketPath ? { socketPath } : {}),
    user: decodeURIComponent(dbUrl.username),
    password: decodeURIComponent(dbUrl.password),
    database: dbUrl.pathname.slice(1),

    // Connection pool
    connectionLimit: 10,
    minimumIdle: 0, // Required so idleTimeout actually reaps idle connections

    // Connection timeouts (milliseconds)
    connectTimeout: 5000,
    acquireTimeout: 10000,

    // Idle connection timeout (seconds); keep below MySQL's wait_timeout
    idleTimeout: 60,

    // TCP keep-alive to detect dead sockets earlier (milliseconds)
    keepAliveDelay: 30000,

    // Required for MySQL 8+ caching_sha2_password over unencrypted local connections
    allowPublicKeyRetrieval,

    logger: {
      error: (err) => console.error('[MariaDB]', err),
    },
  },
  {
    onConnectionError: (err) => console.error('[MariaDB connection error]', err),
  }
)

const globalForPrisma = globalThis as unknown as {
  prisma: PrismaClient | undefined
}

export const prisma = globalForPrisma.prisma ?? new PrismaClient({ adapter })

globalForPrisma.prisma = prisma