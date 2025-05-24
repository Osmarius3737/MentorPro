import { Pool } from '@neondatabase/serverless';
import * as dotenv from 'dotenv';

// Load environment variables from .env file
dotenv.config();

// Build database connection URL from environment variables
const pgUser = process.env.PGUSER || '';
const pgPassword = process.env.PGPASSWORD || '';
const pgHost = process.env.PGHOST || '';
const pgPort = process.env.PGPORT || '5432';
const pgDatabase = process.env.PGDATABASE || '';

const connectionString = `postgresql://${pgUser}:${pgPassword}@${pgHost}:${pgPort}/${pgDatabase}`;

console.log(`Connecting to database: ${pgHost}:${pgPort}/${pgDatabase}`);

const pool = new Pool({ 
  connectionString: connectionString,
  ssl: {
    rejectUnauthorized: false
  }
});

async function fixLessonsTable() {
  try {
    console.log('Starting lessons table fix...');
    
    // Check if icon column exists
    const checkResult = await pool.query(`
      SELECT column_name 
      FROM information_schema.columns 
      WHERE table_name = 'lessons' AND column_name = 'icon'
    `);
    
    if (checkResult.rows.length === 0) {
      console.log('Icon column missing, adding it now...');
      
      // Add the missing column
      await pool.query(`
        ALTER TABLE lessons ADD COLUMN icon TEXT
      `);
      
      console.log('Successfully added icon column!');
    } else {
      console.log('Icon column already exists.');
    }
    
    // Update any null icon values to a default
    await pool.query(`
      UPDATE lessons SET icon = 'BookOpen' WHERE icon IS NULL
    `);
    
    console.log('Fix complete!');
    
    // Close the pool when done
    await pool.end();
    
  } catch (error) {
    console.error('Error fixing lessons table:', error);
    await pool.end();
    process.exit(1);
  }
}

// Run the fix
fixLessonsTable();