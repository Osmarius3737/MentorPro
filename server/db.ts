import pg from 'pg';
import { drizzle } from 'drizzle-orm/node-postgres';
import * as schema from "@shared/schema-simple";
import * as dotenv from 'dotenv';

const { Pool } = pg;

// Load environment variables from .env file
dotenv.config();

// Use DATABASE_URL first, then fall back to individual env vars
let config;

if (process.env.DATABASE_URL) {
  console.log('Connecting to database using DATABASE_URL...');
  config = {
    connectionString: process.env.DATABASE_URL,
    ssl: { rejectUnauthorized: false },
    max: 10,
    idleTimeoutMillis: 30000,
    connectionTimeoutMillis: 10000,
  };
} else {
  // Use PostgreSQL environment variables
  config = {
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
    throw new Error('PostgreSQL environment variables are required. Please set up PostgreSQL database.');
  }

  console.log(`Connecting to database: ${config.host}:${config.port}/${config.database}`);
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
  }
}

// Initialize connection test
initializeDatabase();

export const db = drizzle(pool, { schema });
export { connectionReady };