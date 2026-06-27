/**
 * db.js — PostgreSQL connection pool (Supabase-compatible)
 *
 * Required environment variables:
 *   DATABASE_URL  — PostgreSQL connection string
 *                   e.g. postgresql://postgres:[password]@db.[ref].supabase.co:5432/postgres
 */

require('dotenv').config();
const { Pool } = require('pg');
const fs = require('fs');
const path = require('path');

if (!process.env.DATABASE_URL) {
    console.error('[DB] FATAL: DATABASE_URL environment variable is not set.');
    process.exit(1);
}

const pool = new Pool({
    connectionString: process.env.DATABASE_URL,
    ssl: { rejectUnauthorized: false }, // Required for Supabase / hosted PostgreSQL
    max: 20,                            // Maximum pool connections
    idleTimeoutMillis: 30000,           // Close idle clients after 30 s
    connectionTimeoutMillis: 5000       // Fail fast if connection takes > 5 s
});

pool.on('error', (err) => {
    console.error('[DB] Unexpected pool error:', err.message);
});

/**
 * Run the migration.sql schema on first boot (idempotent — uses IF NOT EXISTS).
 */
async function initDb() {
    const client = await pool.connect();
    try {
        const sql = fs.readFileSync(path.join(__dirname, 'migration.sql'), 'utf8');
        await client.query(sql);
        console.log('[DB] Schema initialised (migration.sql applied).');
    } catch (err) {
        console.error('[DB] Schema initialisation failed:', err.message);
        throw err;
    } finally {
        client.release();
    }
    return pool;
}

module.exports = { pool, initDb };
