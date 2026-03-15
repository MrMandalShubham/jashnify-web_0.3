// scripts/migrate.js
const { Client } = require('pg');
const fs = require('fs');

async function migrate() {
    const url = process.env.DATABASE_URL;
    if (!url) throw new Error('DATABASE_URL not found in .env.local');

    const client = new Client({ connectionString: url });

    try {
        await client.connect();

        console.log('Dropping existing tables to apply new schema...');
        await client.query(`
          DROP TABLE IF EXISTS public.saved_events CASCADE;
          DROP TABLE IF EXISTS public.follows CASCADE;
          DROP TABLE IF EXISTS public.notifications CASCADE;
          DROP TABLE IF EXISTS public.comments CASCADE;
          DROP TABLE IF EXISTS public.event_joins CASCADE;
          DROP TABLE IF EXISTS public.events CASCADE;
          DROP TABLE IF EXISTS public.categories CASCADE;
          DROP TABLE IF EXISTS public.profiles CASCADE;
        `);

        const schema = fs.readFileSync('schema.sql', 'utf8');

        console.log('Running schema migrations...');
        await client.query(schema);

        console.log('Migrations executed successfully!');
    } catch (err) {
        console.error('Migration failed:', err);
        process.exit(1);
    } finally {
        await client.end();
    }
}

migrate();
