import { neon } from '@neondatabase/serverless';
import { drizzle } from 'drizzle-orm/neon-http';
import * as schema from './schema';

export * from './schema';

export function createDbClient(databaseUrl: string) {
    const sql = neon(databaseUrl);
    // Type assertion to avoid Neon's stricter generic types conflicting with Drizzle
    return drizzle(sql as any, { schema });
}

export type DbClient = ReturnType<typeof createDbClient>;
