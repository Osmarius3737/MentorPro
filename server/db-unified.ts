import { Pool } from 'pg';
import { drizzle } from 'drizzle-orm/node-postgres';
import * as schema from "@shared/schema";

// Create a unified database connection with proper error handling
const createDatabaseConnection = () => {
  // Use Neon database configuration directly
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

  console.log('Attempting to connect to Neon database:', {
    host: config.host,
    database: config.database,
    user: config.user,
    port: config.port
  });

  if (!config.host || !config.user || !config.password || !config.database) {
    console.warn('Database environment variables missing - using fallback mode');
    return null;
  }

  try {
    const pool = new Pool(config);
    return drizzle(pool, { schema });
  } catch (error) {
    console.error('Database connection failed:', error);
    return null;
  }
};

export const db = createDatabaseConnection();
export const isDbConnected = db !== null;

// Test connection asynchronously
let connectionReady = false;

if (db) {
  (async () => {
    try {
      console.log('Testing database connection...');
      await db.execute('SELECT 1');
      connectionReady = true;
      console.log('✅ Database connection successful');
    } catch (error) {
      console.error('❌ Database connection test failed:', error);
      connectionReady = false;
    }
  })();
}

export { connectionReady };