import pg from 'pg';
import { drizzle } from 'drizzle-orm/node-postgres';
import * as schema from "@shared/schema-simple";

const { Pool } = pg;

// Use individual PostgreSQL environment variables
console.log('Connecting to Replit PostgreSQL database...');

const config = {
  host: process.env.PGHOST,
  port: parseInt(process.env.PGPORT || '5432'),
  database: process.env.PGDATABASE,
  user: process.env.PGUSER,
  password: process.env.PGPASSWORD,
  ssl: { rejectUnauthorized: false },
  max: 10,
  idleTimeoutMillis: 30000,
  connectionTimeoutMillis: 10000,
};

if (!config.host || !config.user || !config.password || !config.database) {
  console.warn('PostgreSQL environment variables are missing, using fallback mode');
  // Don't throw error - let app start with fallback data
}

export const pool = new Pool(config);

// Test the connection
let connectionReady = false;

async function initializeDatabase() {
  try {
    console.log('Testing Replit PostgreSQL connection...');
    const testClient = await pool.connect();
    await testClient.query('SELECT 1');
    testClient.release();
    connectionReady = true;
    console.log('✅ Replit PostgreSQL connection successful!');
  } catch (error) {
    console.error('❌ Replit PostgreSQL connection failed:', error);
    connectionReady = false;
    // Don't throw error here - let app start anyway
  }
}

// Initialize connection test but don't block startup
initializeDatabase().catch(err => {
  console.error('Database initialization failed, but continuing startup:', err);
});

export const db = drizzle(pool, { schema });
export { connectionReady };