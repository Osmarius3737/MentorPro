import { db } from '../server/db-new';
import { sql } from 'drizzle-orm';

async function addThemeColumns() {
  try {
    console.log('Adding theme columns to courses table...');
    
    // Add theme column
    await db.execute(sql`
      ALTER TABLE courses 
      ADD COLUMN IF NOT EXISTS theme VARCHAR(20) DEFAULT 'standard'
    `);
    
    // Add theme_settings column
    await db.execute(sql`
      ALTER TABLE courses 
      ADD COLUMN IF NOT EXISTS theme_settings JSONB
    `);
    
    console.log('✅ Theme columns added successfully!');
    process.exit(0);
  } catch (error) {
    console.error('❌ Error adding theme columns:', error);
    process.exit(1);
  }
}

addThemeColumns();