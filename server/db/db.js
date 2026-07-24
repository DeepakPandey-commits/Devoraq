import '../env.js';
import pg from 'pg';
import connectPgSimple from 'connect-pg-simple';

const { Pool } = pg;

let pool = null;
let dbConnected = false;

// Serverless-safe Pool Initialization
if (process.env.DATABASE_URL) {
  try {
    const isProduction = process.env.NODE_ENV === 'production' || !process.env.DATABASE_URL.includes('localhost');
    pool = new Pool({
      connectionString: process.env.DATABASE_URL,
      ssl: isProduction ? { rejectUnauthorized: false } : false,
      max: 10, // Max pool connections suitable for serverless functions
      idleTimeoutMillis: 30000,
      connectionTimeoutMillis: 5000,
    });

    pool.on('error', (err) => {
      console.error('[PostgreSQL Pool Error]:', err.message);
      dbConnected = false;
    });

    dbConnected = true;
    console.log('[PostgreSQL] Database pool initialized.');
  } catch (err) {
    console.error('[PostgreSQL Initialization Error]:', err.message);
  }
} else {
  console.warn('[PostgreSQL Warning] DATABASE_URL is not configured. Falling back to local/in-memory mode for development.');
}

/**
 * Execute parameterized query safely
 */
export async function query(text, params) {
  if (!pool) {
    throw new Error('Database connection is not configured.');
  }
  return pool.query(text, params);
}

/**
 * Check whether PostgreSQL database connection is active
 */
export function isDbConnected() {
  return dbConnected && pool !== null;
}

/**
 * Initialize PostgreSQL Schema Tables if DATABASE_URL is present
 */
export async function initDb() {
  if (!pool) return false;
  try {
    const client = await pool.connect();
    try {
      await client.query(`
        CREATE TABLE IF NOT EXISTS users (
          id VARCHAR(255) PRIMARY KEY,
          github_id VARCHAR(255) UNIQUE NOT NULL,
          username VARCHAR(255) NOT NULL,
          name VARCHAR(255),
          avatar_url TEXT,
          email VARCHAR(255),
          email_verified BOOLEAN DEFAULT FALSE,
          masked_email VARCHAR(255),
          is_public BOOLEAN DEFAULT FALSE,
          is_demo BOOLEAN DEFAULT FALSE,
          created_at TIMESTAMPTZ DEFAULT CURRENT_TIMESTAMP,
          updated_at TIMESTAMPTZ DEFAULT CURRENT_TIMESTAMP
        );

        CREATE TABLE IF NOT EXISTS session (
          sid VARCHAR PRIMARY KEY NOT NULL,
          sess JSON NOT NULL,
          expire TIMESTAMPTZ NOT NULL
        );
        CREATE INDEX IF NOT EXISTS IDX_session_expire ON session (expire);

        CREATE TABLE IF NOT EXISTS connected_platforms (
          id VARCHAR(255) PRIMARY KEY,
          user_id VARCHAR(255) REFERENCES users(id) ON DELETE CASCADE,
          platform VARCHAR(100) NOT NULL,
          username VARCHAR(255) NOT NULL,
          status VARCHAR(100) NOT NULL DEFAULT 'Connected',
          solved_count INTEGER DEFAULT 0,
          easy_solved INTEGER DEFAULT 0,
          medium_solved INTEGER DEFAULT 0,
          hard_solved INTEGER DEFAULT 0,
          ranking VARCHAR(255) DEFAULT 'Unrated',
          provenance JSONB DEFAULT '{}'::jsonb,
          last_synced_at TIMESTAMPTZ,
          created_at TIMESTAMPTZ DEFAULT CURRENT_TIMESTAMP,
          updated_at TIMESTAMPTZ DEFAULT CURRENT_TIMESTAMP,
          CONSTRAINT unique_user_platform UNIQUE (user_id, platform)
        );

        CREATE TABLE IF NOT EXISTS dsa_problems (
          id VARCHAR(255) NOT NULL,
          user_id VARCHAR(255) REFERENCES users(id) ON DELETE CASCADE,
          name VARCHAR(255) NOT NULL,
          platform VARCHAR(100) NOT NULL,
          difficulty VARCHAR(50) NOT NULL,
          topic VARCHAR(100) NOT NULL,
          url TEXT,
          date_solved VARCHAR(100),
          sync_method VARCHAR(255),
          created_at TIMESTAMPTZ DEFAULT CURRENT_TIMESTAMP,
          PRIMARY KEY (user_id, id)
        );

        CREATE TABLE IF NOT EXISTS roadmap_progress (
          user_id VARCHAR(255) REFERENCES users(id) ON DELETE CASCADE,
          problem_id VARCHAR(255) NOT NULL,
          status VARCHAR(100) NOT NULL,
          source VARCHAR(255),
          source_type VARCHAR(255),
          updated_at TIMESTAMPTZ DEFAULT CURRENT_TIMESTAMP,
          PRIMARY KEY (user_id, problem_id)
        );

        CREATE TABLE IF NOT EXISTS user_settings (
          user_id VARCHAR(255) PRIMARY KEY REFERENCES users(id) ON DELETE CASCADE,
          privacy_settings JSONB DEFAULT '{"isPublic": false}'::jsonb,
          featured_repo_ids JSONB DEFAULT '[]'::jsonb,
          updated_at TIMESTAMPTZ DEFAULT CURRENT_TIMESTAMP
        );
      `);
      console.log('[PostgreSQL] Schema verification complete.');
      return true;
    } finally {
      client.release();
    }
  } catch (err) {
    console.error('[PostgreSQL Schema Verification Error]:', err.message);
    return false;
  }
}

/**
 * Configure connect-pg-simple session store if PostgreSQL is connected
 */
export function getPgSessionStore(sessionMiddleware) {
  if (!pool) return null;
  try {
    const PgStore = connectPgSimple(sessionMiddleware);
    return new PgStore({
      pool,
      tableName: 'session',
      createTableIfMissing: true,
      pruneSessionInterval: 60 * 15, // Prune expired sessions every 15 mins
    });
  } catch (err) {
    console.error('[PostgreSQL Session Store Error]:', err.message);
    return null;
  }
}

export default {
  query,
  isDbConnected,
  initDb,
  getPgSessionStore,
};
