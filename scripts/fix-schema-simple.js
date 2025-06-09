import { Pool } from 'pg';

async function fixSchema() {
  const pool = new Pool({
    connectionString: process.env.DATABASE_URL
  });

  try {
    console.log('Checking lessons table schema...');
    
    // Check if lesson_order column exists
    const result = await pool.query(`
      SELECT column_name 
      FROM information_schema.columns 
      WHERE table_name = 'lessons' AND column_name = 'lesson_order'
    `);

    if (result.rows.length === 0) {
      console.log('Adding lesson_order column...');
      await pool.query(`
        ALTER TABLE lessons ADD COLUMN lesson_order INTEGER NOT NULL DEFAULT 0
      `);
      console.log('✅ Added lesson_order column');
    } else {
      console.log('✅ lesson_order column already exists');
    }

  } catch (error) {
    console.error('Error:', error.message);
  } finally {
    await pool.end();
  }
}

fixSchema();