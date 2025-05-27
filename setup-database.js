
const pg = require('pg');
require('dotenv').config();

const { Pool } = pg;

async function setupDatabase() {
  if (!process.env.DATABASE_URL) {
    console.error('❌ DATABASE_URL not found. Please set up PostgreSQL in Replit first.');
    return;
  }

  const pool = new Pool({
    connectionString: process.env.DATABASE_URL,
  });

  try {
    console.log('🚀 Setting up database tables...');
    
    const client = await pool.connect();
    
    // Create tables if they don't exist
    console.log('Creating tables...');
    
    // This is a basic setup - you'll need to run proper migrations
    // for the full schema
    await client.query(`
      CREATE TABLE IF NOT EXISTS users (
        id VARCHAR PRIMARY KEY,
        email TEXT UNIQUE,
        password TEXT,
        first_name TEXT,
        last_name TEXT,
        profile_image_url TEXT,
        display_name TEXT,
        bio TEXT,
        avatar TEXT,
        currency INTEGER NOT NULL DEFAULT 0,
        is_public BOOLEAN NOT NULL DEFAULT true,
        created_at TIMESTAMP NOT NULL DEFAULT NOW(),
        updated_at TIMESTAMP NOT NULL DEFAULT NOW()
      );
    `);
    
    await client.query(`
      CREATE TABLE IF NOT EXISTS categories (
        id SERIAL PRIMARY KEY,
        name TEXT NOT NULL UNIQUE,
        description TEXT NOT NULL,
        icon TEXT NOT NULL,
        color TEXT NOT NULL,
        course_count INTEGER NOT NULL DEFAULT 0
      );
    `);
    
    console.log('✅ Basic tables created successfully!');
    console.log('📝 Run proper migrations with: npm run migrate');
    
    client.release();
  } catch (error) {
    console.error('❌ Database setup failed:', error.message);
  } finally {
    await pool.end();
  }
}

setupDatabase();
