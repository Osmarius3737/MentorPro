import pkg from 'pg';
const { Pool } = pkg;

async function checkDatabaseSchema() {
  const config = {
    host: process.env.PGHOST || 'localhost',
    port: parseInt(process.env.PGPORT || '5432'),
    database: process.env.PGDATABASE || 'replit',
    user: process.env.PGUSER || 'replit',
    password: process.env.PGPASSWORD || '',
    ssl: process.env.PGHOST && process.env.PGHOST !== 'localhost' ? { rejectUnauthorized: false, require: true } : false,
  };

  const pool = new Pool(config);

  try {
    console.log('Checking database schema...');
    const client = await pool.connect();

    // Check if tables exist
    const tablesResult = await client.query(`
      SELECT table_name 
      FROM information_schema.tables 
      WHERE table_schema = 'public'
      AND table_name IN ('languages', 'user_language_progress', 'lingq_words', 'lesson_progress')
    `);

    console.log('Existing tables:', tablesResult.rows);

    // Check languages table columns
    const languagesColumns = await client.query(`
      SELECT column_name, data_type, is_nullable, column_default
      FROM information_schema.columns 
      WHERE table_name = 'languages'
      ORDER BY ordinal_position
    `);

    console.log('Languages table columns:', languagesColumns.rows);

    // Check user_vocabulary table columns
    const userVocabColumns = await client.query(`
      SELECT column_name, data_type, is_nullable, column_default
      FROM information_schema.columns 
      WHERE table_name = 'user_vocabulary'
      ORDER BY ordinal_position
    `);

    console.log('User vocabulary table columns:', userVocabColumns.rows);

    client.release();
    await pool.end();
    
  } catch (error) {
    console.error('Error checking database schema:', error);
    process.exit(1);
  }
}

checkDatabaseSchema();