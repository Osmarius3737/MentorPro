import { Pool, neonConfig } from '@neondatabase/serverless';
import { drizzle } from 'drizzle-orm/neon-serverless';
import ws from "ws";
import * as schema from "@shared/schema";
import * as dotenv from 'dotenv';

// Load environment variables from .env file
dotenv.config();

// Required for Neon serverless with WebSockets
neonConfig.webSocketConstructor = ws;

// Build database connection URL from environment variables
const pgUser = process.env.PGUSER || '';
const pgPassword = process.env.PGPASSWORD || '';
const pgHost = process.env.PGHOST || '';
const pgPort = process.env.PGPORT || '5432';
const pgDatabase = process.env.PGDATABASE || '';

const connectionString = `postgresql://${pgUser}:${pgPassword}@${pgHost}:${pgPort}/${pgDatabase}`;

console.log(`Connecting to database: ${pgHost}:${pgPort}/${pgDatabase}`);

export const pool = new Pool({ 
  connectionString: connectionString,
  ssl: {
    rejectUnauthorized: false // This is needed for some PostgreSQL services
  }
});
export const db = drizzle(pool, { schema });