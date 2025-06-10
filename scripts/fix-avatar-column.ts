import { db } from '../server/db-new';
import { sql } from 'drizzle-orm';

async function fixUserColumns() {
  try {
    console.log('Adding missing columns to users table...');
    
    // Add all missing columns if they don't exist
    await db.execute(sql`
      ALTER TABLE users ADD COLUMN IF NOT EXISTS avatar TEXT;
    `);
    
    await db.execute(sql`
      ALTER TABLE users ADD COLUMN IF NOT EXISTS bio TEXT;
    `);
    
    await db.execute(sql`
      ALTER TABLE users ADD COLUMN IF NOT EXISTS is_public BOOLEAN DEFAULT true;
    `);
    
    await db.execute(sql`
      ALTER TABLE users ADD COLUMN IF NOT EXISTS display_name TEXT;
    `);
    
    console.log('All missing user columns added successfully!');
    process.exit(0);
  } catch (error) {
    console.error('Error adding user columns:', error);
    process.exit(1);
  }
}

fixUserColumns();