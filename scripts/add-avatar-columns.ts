import { Pool, neonConfig } from '@neondatabase/serverless';
import ws from 'ws';

neonConfig.webSocketConstructor = ws;

async function addAvatarColumns() {
  const pool = new Pool({ connectionString: process.env.DATABASE_URL });
  
  try {
    // Add avatar column if it doesn't exist
    await pool.query(`
      ALTER TABLE users 
      ADD COLUMN IF NOT EXISTS avatar TEXT;
    `);

    // Add bio column if it doesn't exist
    await pool.query(`
      ALTER TABLE users 
      ADD COLUMN IF NOT EXISTS bio TEXT;
    `);

    // Add display_name column if it doesn't exist
    await pool.query(`
      ALTER TABLE users 
      ADD COLUMN IF NOT EXISTS display_name TEXT;
    `);

    // Add is_public column if it doesn't exist
    await pool.query(`
      ALTER TABLE users 
      ADD COLUMN IF NOT EXISTS is_public BOOLEAN DEFAULT true;
    `);

    console.log('Avatar and bio columns added successfully!');
  } catch (error) {
    console.error('Error adding columns:', error);
  } finally {
    await pool.end();
  }
}

addAvatarColumns();