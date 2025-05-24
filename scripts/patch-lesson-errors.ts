import { db } from '../server/db';
import { sql } from 'drizzle-orm';
import { lessons } from '@shared/schema';

async function patchLessonErrors() {
  try {
    console.log('Starting patch for lesson loading issues...');
    
    // First, try to safely query lessons without assuming icon column exists
    const safeQuery = sql`
      SELECT id, course_id, title, content, "order", created_at, updated_at 
      FROM lessons
      LIMIT 5
    `;
    
    const existingLessons = await db.execute(safeQuery);
    console.log(`Found ${existingLessons.length} lessons`);
    
    // Check for icon column existence
    const columnCheck = sql`
      SELECT column_name 
      FROM information_schema.columns 
      WHERE table_name = 'lessons' AND column_name = 'icon'
    `;
    
    const iconColumnResult = await db.execute(columnCheck);
    
    if (iconColumnResult.length === 0) {
      console.log('Icon column is missing from the lessons table. Adding it now...');
      
      // Add icon column if it doesn't exist
      await db.execute(sql`
        ALTER TABLE lessons ADD COLUMN IF NOT EXISTS icon TEXT
      `);
      
      console.log('Icon column added successfully!');
    } else {
      console.log('Icon column already exists in the database schema.');
    }
    
    // Update existing lessons to set a default icon if null
    const updateDefaultIcons = sql`
      UPDATE lessons SET icon = 'BookOpen' WHERE icon IS NULL
    `;
    
    await db.execute(updateDefaultIcons);
    console.log('Added default icons to lessons with null values.');
    
    console.log('Patch completed successfully!');
    process.exit(0);
  } catch (error) {
    console.error('Error during patch:', error);
    process.exit(1);
  }
}

patchLessonErrors();