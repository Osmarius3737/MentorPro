require('dotenv').config();
const { Pool } = require('pg');

const pool = new Pool({
  connectionString: process.env.DATABASE_URL,
  ssl: {
    rejectUnauthorized: false
  }
});

async function fixLessonsTable() {
  try {
    console.log('Starting database fix for lessons table...');
    
    // Check if icon column exists
    const checkQuery = `
      SELECT column_name 
      FROM information_schema.columns 
      WHERE table_name = 'lessons' AND column_name = 'icon'
    `;
    
    const checkResult = await pool.query(checkQuery);
    
    if (checkResult.rows.length === 0) {
      console.log('Icon column missing, adding it now...');
      
      // Add the missing column
      await pool.query(`ALTER TABLE lessons ADD COLUMN icon TEXT`);
      console.log('Successfully added icon column!');
    } else {
      console.log('Icon column already exists, updating null values...');
    }
    
    // Update any null icon values to a default
    await pool.query(`UPDATE lessons SET icon = 'BookOpen' WHERE icon IS NULL`);
    console.log('Updated default icons for all lessons');
    
    console.log('Database fix completed successfully!');
  } catch (error) {
    console.error('Error fixing database:', error);
  } finally {
    await pool.end();
  }
}

fixLessonsTable();