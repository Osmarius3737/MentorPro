import { Pool } from '@neondatabase/serverless';

async function fixLessonSchema() {
  const pool = new Pool({
    connectionString: process.env.DATABASE_URL
  });

  try {
    console.log('Adding lesson_order column to lessons table...');
    
    // Check if column exists first
    const checkColumn = await pool.query(`
      SELECT column_name 
      FROM information_schema.columns 
      WHERE table_name = 'lessons' AND column_name = 'lesson_order'
    `);

    if (checkColumn.rows.length === 0) {
      // Add the lesson_order column
      await pool.query(`
        ALTER TABLE lessons 
        ADD COLUMN lesson_order INTEGER NOT NULL DEFAULT 0
      `);
      console.log('✅ Successfully added lesson_order column');

      // Update existing lessons to have proper order
      await pool.query(`
        UPDATE lessons 
        SET lesson_order = 0 
        WHERE lesson_order IS NULL
      `);
      console.log('✅ Updated existing lessons with default order');
    } else {
      console.log('✅ lesson_order column already exists');
    }

  } catch (error) {
    console.error('❌ Error fixing lesson schema:', error);
    throw error;
  } finally {
    await pool.end();
  }
}

// Run the function directly
fixLessonSchema().catch(console.error);

export { fixLessonSchema };