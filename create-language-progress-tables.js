import pkg from 'pg';
const { Pool } = pkg;
import fs from 'fs';

// Read the SQL file
const sql = fs.readFileSync('./update-language-progress-tables.sql', 'utf8');

async function createLanguageProgressTables() {
  // Use the same connection config as the main app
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
    console.log('Connecting to database...');
    console.log('Database config:', {
      host: config.host,
      port: config.port,
      database: config.database,
      user: config.user,
      password: config.password ? '[SET]' : '[NOT SET]'
    });
    
    const client = await pool.connect();
    console.log('✅ Connected to database');

    // Execute the SQL script
    console.log('Creating language progress tables...');
    await client.query(sql);
    console.log('✅ Language progress tables created successfully');

    client.release();
    await pool.end();
    
    console.log('✅ Database setup completed successfully');
    
  } catch (error) {
    console.error('❌ Error setting up database:', error);
    process.exit(1);
  }
}

// Run the script
createLanguageProgressTables();