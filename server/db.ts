
import pg from 'pg';
import { drizzle } from 'drizzle-orm/node-postgres';
import * as schema from "@shared/schema";
import * as dotenv from 'dotenv';

const { Pool } = pg;

// Load environment variables from .env file
dotenv.config();

// Use DATABASE_URL from Replit's PostgreSQL service
const connectionString = process.env.DATABASE_URL;

if (!connectionString) {
  throw new Error('DATABASE_URL environment variable is required. Please set up PostgreSQL database in Replit.');
}

console.log(`Connecting to database: ${connectionString?.split('@')[1]?.split('/')[0] || 'DATABASE_URL'}`);

export const pool = new Pool({ 
  connectionString: connectionString,
  ssl: connectionString?.includes('neon.tech') || connectionString?.includes('supabase.co') ? { rejectUnauthorized: false } : false,
  max: 10, // Maximum number of connections in the pool
  idleTimeoutMillis: 30000, // Close idle connections after 30 seconds
  connectionTimeoutMillis: 10000, // Wait 10 seconds before timing out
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
