import { db } from '../server/db';
import { sql } from 'drizzle-orm';

async function addIconColumn() {
  try {
    console.log('Starting migration: Adding icon column to lessons table');
    
    // First check if the column exists
    const checkColumnQuery = sql`
      SELECT column_name 
      FROM information_schema.columns 
      WHERE table_name = 'lessons' AND column_name = 'icon'
    `;
    
    const columnExists = await db.execute(checkColumnQuery);
    
    if (columnExists.length === 0) {
      console.log('Column does not exist, adding it now...');
      
      // Add the column if it doesn't exist
      await db.execute(sql`
        ALTER TABLE lessons ADD COLUMN icon TEXT
      `);
      
      console.log('Successfully added icon column to lessons table');
    } else {
      console.log('Icon column already exists in lessons table');
    }

    console.log('Migration completed successfully');
    process.exit(0);
  } catch (error) {
    console.error('Error performing migration:', error);
    process.exit(1);
  }
}

addIconColumn();