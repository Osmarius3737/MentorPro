import pg from 'pg';
import { drizzle } from 'drizzle-orm/node-postgres';
import * as schema from "../shared/schema-simple";

const { Pool } = pg;

// Use DATABASE_URL if available, otherwise fall back to individual env vars
console.log('Connecting to PostgreSQL database...');

let config;

// Always use individual PostgreSQL environment variables for better reliability
console.log('Using individual PostgreSQL environment variables');
config = {
  host: process.env.PGHOST || 'localhost',
  port: parseInt(process.env.PGPORT || '5432'),
  database: process.env.PGDATABASE || 'replit',
  user: process.env.PGUSER || 'replit',
  password: process.env.PGPASSWORD || '',
  ssl: process.env.PGHOST && process.env.PGHOST !== 'localhost' ? { rejectUnauthorized: false, require: true } : false,
  max: 10,
  idleTimeoutMillis: 30000,
  connectionTimeoutMillis: 10000,
};

console.log('Database config:', {
  host: config.host,
  port: config.port,
  database: config.database,
  user: config.user,
  password: config.password ? '[SET]' : '[NOT SET]'
});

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
    console.log('Testing PostgreSQL connection...');
    const testClient = await pool.connect();
    await testClient.query('SELECT 1');
    testClient.release();
    connectionReady = true;
    console.log('✅ PostgreSQL connection successful!');
  } catch (error) {
    console.error('❌ PostgreSQL connection failed:', error);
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