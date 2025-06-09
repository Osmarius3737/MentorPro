import { pool } from './db-new';

export async function addLessonOrderColumn() {
  try {
    console.log('Checking lesson table schema...');
    
    // Check if lesson_order column exists
    const checkOrderResult = await pool.query(`
      SELECT column_name 
      FROM information_schema.columns 
      WHERE table_name = 'lessons' AND column_name = 'lesson_order'
    `);

    if (checkOrderResult.rows.length === 0) {
      console.log('Adding lesson_order column...');
      await pool.query(`
        ALTER TABLE lessons ADD COLUMN lesson_order INTEGER NOT NULL DEFAULT 0
      `);
      
      // Update existing lessons with proper order
      await pool.query(`
        WITH lesson_order_cte AS (
          SELECT id, ROW_NUMBER() OVER (PARTITION BY course_id ORDER BY created_at) - 1 as new_order
          FROM lessons
        )
        UPDATE lessons 
        SET lesson_order = lesson_order_cte.new_order
        FROM lesson_order_cte
        WHERE lessons.id = lesson_order_cte.id
      `);
      
      console.log('✅ Successfully added lesson_order column');
    } else {
      console.log('✅ lesson_order column already exists');
    }

    // Check if icon column exists
    const checkIconResult = await pool.query(`
      SELECT column_name 
      FROM information_schema.columns 
      WHERE table_name = 'lessons' AND column_name = 'icon'
    `);

    if (checkIconResult.rows.length === 0) {
      console.log('Adding icon column...');
      await pool.query(`
        ALTER TABLE lessons ADD COLUMN icon TEXT DEFAULT 'book'
      `);
      console.log('✅ Successfully added icon column');
    } else {
      console.log('✅ icon column already exists');
    }
    
    return true;
  } catch (error) {
    console.error('❌ Error updating lesson schema:', error);
    return false;
  }
}