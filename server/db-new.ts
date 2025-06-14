import pg from 'pg';
import { drizzle } from 'drizzle-orm/node-postgres';
import * as schema from "@shared/schema";

const { Pool } = pg;

// Use Neon PostgreSQL environment variables
console.log('Connecting to Neon PostgreSQL database...');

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
  console.error('PostgreSQL environment variables are missing');
  throw new Error('PostgreSQL environment variables are required');
}

export const pool = new Pool(config);

// Add error handling for pool connections
pool.on('error', (err) => {
  console.error('PostgreSQL pool error:', err);
  // Don't crash the application on connection errors
});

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