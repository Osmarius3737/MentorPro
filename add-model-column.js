#!/usr/bin/env node

// Simple script to add the model_used column to stored_images table
import pkg from 'pg';
const { Pool } = pkg;
import dotenv from 'dotenv';
dotenv.config();

async function addModelColumn() {
  const pool = new Pool({
    host: process.env.DB_HOST,
    port: process.env.DB_PORT,
    user: process.env.DB_USER,
    password: process.env.DB_PASSWORD,
    database: process.env.DB_NAME,
    ssl: { rejectUnauthorized: false }
  });

  try {
    console.log('Adding model_used column to stored_images table...');
    
    // First, check if column already exists
    const columnCheckResult = await pool.query(`
      SELECT column_name 
      FROM information_schema.columns 
      WHERE table_name = 'stored_images' AND column_name = 'model_used'
    `);
    
    if (columnCheckResult.rows.length > 0) {
      console.log('✅ model_used column already exists');
    } else {
      // Add the column
      await pool.query(`
        ALTER TABLE stored_images 
        ADD COLUMN model_used VARCHAR(50)
      `);
      console.log('✅ model_used column added successfully');
    }
    
  } catch (error) {
    console.error('❌ Error adding column:', error.message);
  } finally {
    await pool.end();
  }
}

addModelColumn();