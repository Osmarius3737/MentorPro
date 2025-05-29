
import pg from 'pg';
import { drizzle } from 'drizzle-orm/node-postgres';
import * as schema from "@shared/schema";
import * as dotenv from 'dotenv';

const { Pool } = pg;

// Load environment variables from .env file
dotenv.config();

// Use DATABASE_URL from environment or construct from PG environment variables
const connectionString = process.env.DATABASE_URL || 
  `postgresql://${process.env.PGUSER}:${process.env.PGPASSWORD}@${process.env.PGHOST}:${process.env.PGPORT}/${process.env.PGDATABASE}`;

if (!connectionString) {
  throw new Error('DATABASE_URL environment variable is required. Please set up PostgreSQL database.');
}

console.log(`Connecting to database: ${connectionString?.split('@')[1]?.split('/')[0] || 'DATABASE_URL'}`);

export const pool = new Pool({ 
  connectionString: connectionString,
  ssl: connectionString?.includes('neon.tech') || connectionString?.includes('supabase.co') || connectionString?.includes('postgres://') ? { rejectUnauthorized: false } : false,
  max: 10,
  idleTimeoutMillis: 30000,
  connectionTimeoutMillis: 2000,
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
  }
}

// Initialize connection test
initializeDatabase();

export const db = drizzle(pool, { schema });
export { connectionReady };
