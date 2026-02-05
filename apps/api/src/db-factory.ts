import { drizzle } from 'drizzle-orm/neon-http';
import { neon } from '@neondatabase/serverless';
import * as schema from '@condo/db/src/schema'; // Import schema properly if possible, or just re-export types

export function createLocalDbClient(databaseUrl: string) {
    const sql = neon(databaseUrl);
    return drizzle(sql as any, { schema });
}
