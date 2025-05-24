// Fix for lessons table - adds missing icon column
require('dotenv').config();
const { Pool } = require('pg');

// Create connection using DATABASE_URL from environment
const pool = new Pool({
  connectionString: process.env.DATABASE_URL,
});

async function fixLessonsTable() {
  const client = await pool.connect();
  
  try {
    console.log('Checking if icon column exists in lessons table...');
    
    // Check if icon column exists
    const checkQuery = `
      SELECT column_name 
      FROM information_schema.columns 
      WHERE table_name = 'lessons' AND column_name = 'icon'
    `;
    
    const checkResult = await client.query(checkQuery);
    
    if (checkResult.rows.length === 0) {
      console.log('Icon column does not exist. Adding it now...');
      
      // Add the icon column if it doesn't exist
      const addColumnQuery = `
        ALTER TABLE lessons 
        ADD COLUMN icon TEXT DEFAULT 'BookOpen'
      `;
      
      await client.query(addColumnQuery);
      console.log('Successfully added icon column to lessons table');
    } else {
      console.log('Icon column already exists in lessons table');
    }

    console.log('Done!');
  } catch (error) {
    console.error('Error fixing lessons table:', error);
  } finally {
    client.release();
    pool.end();
  }
}

fixLessonsTable().catch(console.error);