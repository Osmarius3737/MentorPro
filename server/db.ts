import pg from 'pg';
import { drizzle } from 'drizzle-orm/node-postgres';
import * as schema from "@shared/schema-simple";
import * as dotenv from 'dotenv';

const { Pool } = pg;

// Load environment variables from .env file
dotenv.config();

// Use PostgreSQL environment variables first (more reliable), then fall back to DATABASE_URL
let config;

if (process.env.PGHOST && process.env.PGUSER && process.env.PGPASSWORD && process.env.PGDATABASE) {
  console.log('Using individual PostgreSQL environment variables');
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
  
  console.log('Database config:', {
    host: config.host,
    port: config.port,
    database: config.database,
    user: config.user,
    password: '[SET]'
  });
} else if (process.env.DATABASE_URL) {
  console.log('Connecting to database using DATABASE_URL...');
  config = {
    connectionString: process.env.DATABASE_URL,
    ssl: { rejectUnauthorized: false },
    max: 10,
    idleTimeoutMillis: 30000,
    connectionTimeoutMillis: 10000,
  };
} else {
  throw new Error('PostgreSQL environment variables or DATABASE_URL are required. Please set up PostgreSQL database.');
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