import { Pool, neonConfig } from '@neondatabase/serverless';
import { drizzle } from 'drizzle-orm/neon-serverless';
import ws from "ws";
import * as schema from "@shared/schema";
import * as dotenv from 'dotenv';

// Load environment variables from .env file
dotenv.config();

// Required for Neon serverless with WebSockets
neonConfig.webSocketConstructor = ws;

// Use DATABASE_URL directly if available, otherwise build from components
const connectionString = process.env.DATABASE_URL || 
  `postgresql://${process.env.PGUSER}:${process.env.PGPASSWORD}@${process.env.PGHOST}:${process.env.PGPORT || '5432'}/${process.env.PGDATABASE}`;

console.log(`Connecting to database: ${connectionString.replace(/:[^:@]+@/, ':***@')}`);

export const pool = new Pool({ 
  connectionString: connectionString,
  ssl: {
    rejectUnauthorized: false
  },
  // Add connection settings to handle Neon's sleep behavior
  max: 5, // Maximum number of connections
  idleTimeoutMillis: 30000, // Close idle connections after 30 seconds
  connectionTimeoutMillis: 10000, // Wait 10 seconds before timing out
});

// Test the connection and handle wake-up
let connectionReady = false;

async function initializeDatabase() {
  try {
    console.log('Testing database connection...');
    const testClient = await pool.connect();
    await testClient.query('SELECT 1');
    testClient.release();
    connectionReady = true;
    console.log('Database connection successful!');
  } catch (error) {
    console.log('Database connection failed, but will retry on first query:', error.message);
    connectionReady = false;
  }
}

// Initialize connection test
initializeDatabase();

export const db = drizzle(pool, { schema });
export { connectionReady };