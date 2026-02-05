import { drizzle } from 'drizzle-orm/neon-http';
import { neon } from '@neondatabase/serverless';
import { apartments, quotas, payments } from './schema';

const DATABASE_URL = process.env.DATABASE_URL;

async function migrate() {
    console.log('🔄 Connecting to database...');
    if (!DATABASE_URL) {
        console.error('❌ DATABASE_URL environment variable is required');
        process.exit(1);
    }
    const sql = neon(DATABASE_URL);
    const db = drizzle(sql as any);

    console.log('📦 Schema is defined in schema.ts');
    console.log('💡 Use: pnpm drizzle-kit push:pg to apply migrations');
    console.log('✅ Done');
}

migrate().catch((e) => {
    console.error('❌ Migration failed:', e);
    process.exit(1);
});
