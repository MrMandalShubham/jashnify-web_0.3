const { Client } = require('pg');

async function main() {
    const client = new Client({
        connectionString: process.env.DATABASE_URL,
        ssl: { rejectUnauthorized: false }
    });

    try {
        await client.connect();
        console.log("Connected to DB...");

        await client.query(`
      ALTER TABLE events
      ADD COLUMN IF NOT EXISTS latitude DECIMAL(9, 6),
      ADD COLUMN IF NOT EXISTS longitude DECIMAL(9, 6)
    `);

        console.log("Migration successful: added latitude and longitude to events table.");
    } catch (error) {
        console.error("Migration failed:", error);
    } finally {
        await client.end();
    }
}

main();
