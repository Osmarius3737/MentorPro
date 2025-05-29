
const pg = require('pg');
require('dotenv').config();

const { Pool } = pg;

async function testConnection() {
  if (!process.env.DATABASE_URL) {
    console.error('❌ DATABASE_URL environment variable not found');
    console.log('Please set up PostgreSQL database in Replit:');
    console.log('1. Open a new tab and type "Database"');
    console.log('2. Click "Create a database"');
    console.log('3. Choose PostgreSQL');
    return;
  }

  const pool = new Pool({
    connectionString: process.env.DATABASE_URL,
  });

  try {
    console.log('Testing Replit PostgreSQL connection...');
    const client = await pool.connect();
    const result = await client.query('SELECT NOW() as current_time, version() as postgres_version');
    console.log('✅ Replit PostgreSQL connection successful!');
    console.log('Current time:', result.rows[0].current_time);
    console.log('PostgreSQL version:', result.rows[0].postgres_version);
    client.release();
  } catch (error) {
    console.error('❌ Replit PostgreSQL connection failed:', error.message);
  } finally {
    await pool.end();
  }
}

testConnection();
