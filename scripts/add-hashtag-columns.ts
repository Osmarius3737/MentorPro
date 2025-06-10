import { Pool } from 'pg';

async function addHashtagColumns() {
  if (!process.env.DATABASE_URL) {
    throw new Error("DATABASE_URL must be set");
  }

  const pool = new Pool({ connectionString: process.env.DATABASE_URL });

  try {
    console.log('Adding hashtag columns to courses table...');
    
    // Add missing columns to courses table
    await pool.query(`
      ALTER TABLE courses 
      ADD COLUMN IF NOT EXISTS price INTEGER DEFAULT 0,
      ADD COLUMN IF NOT EXISTS estimated_time VARCHAR(100) DEFAULT '30 minutes',
      ADD COLUMN IF NOT EXISTS thumbnail TEXT DEFAULT '',
      ADD COLUMN IF NOT EXISTS enrollment_count INTEGER DEFAULT 0,
      ADD COLUMN IF NOT EXISTS rating INTEGER DEFAULT 5,
      ADD COLUMN IF NOT EXISTS hashtags TEXT[] DEFAULT ARRAY[]::TEXT[];
    `);

    console.log('Successfully added hashtag columns!');
    
    // Update existing courses with default hashtags based on title/description
    await pool.query(`
      UPDATE courses 
      SET hashtags = ARRAY['webdev', 'programming'] 
      WHERE hashtags IS NULL OR array_length(hashtags, 1) IS NULL;
    `);

    console.log('Updated existing courses with default hashtags!');
    
  } catch (error) {
    console.error('Error adding hashtag columns:', error);
    throw error;
  } finally {
    await pool.end();
  }
}

addHashtagColumns().catch(console.error);