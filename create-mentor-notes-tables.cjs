const { Pool } = require('pg');
const fs = require('fs');
const path = require('path');

// Read environment variables
const config = {
  host: process.env.PGHOST || 'localhost',
  port: parseInt(process.env.PGPORT || '5432'),
  database: process.env.PGDATABASE || 'replit',
  user: process.env.PGUSER || 'replit',
  password: process.env.PGPASSWORD || '',
  ssl: process.env.PGHOST && process.env.PGHOST !== 'localhost' ? { rejectUnauthorized: false } : false,
};

console.log('Creating mentor_notes tables...');
console.log('Database config:', {
  host: config.host,
  port: config.port,
  database: config.database,
  user: config.user,
  password: config.password ? '[SET]' : '[NOT SET]'
});

async function createTables() {
  const pool = new Pool(config);
  
  try {
    const client = await pool.connect();
    
    // Create mentor_notes table
    await client.query(`
      CREATE TABLE IF NOT EXISTS mentor_notes (
        id VARCHAR(255) PRIMARY KEY,
        title VARCHAR(255) NOT NULL,
        owner_id VARCHAR(255) NOT NULL,
        tags TEXT[],
        is_public BOOLEAN NOT NULL DEFAULT FALSE,
        original_file_name VARCHAR(255),
        file_type VARCHAR(50),
        file_size INTEGER,
        file_path VARCHAR(500),
        processing_status VARCHAR(50) DEFAULT 'pending',
        ocr_text TEXT,
        ai_analysis JSON,
        created_at TIMESTAMP NOT NULL DEFAULT NOW(),
        updated_at TIMESTAMP NOT NULL DEFAULT NOW()
      );
    `);
    
    // Create mentor_note_pages table
    await client.query(`
      CREATE TABLE IF NOT EXISTS mentor_note_pages (
        id VARCHAR(255) PRIMARY KEY,
        note_id VARCHAR(255) NOT NULL,
        page_number INTEGER NOT NULL,
        canvas_data JSON,
        text_blocks JSON,
        metadata JSON,
        created_at TIMESTAMP NOT NULL DEFAULT NOW(),
        updated_at TIMESTAMP NOT NULL DEFAULT NOW()
      );
    `);
    
    // Create mentor_note_ai_content table
    await client.query(`
      CREATE TABLE IF NOT EXISTS mentor_note_ai_content (
        id VARCHAR(255) PRIMARY KEY,
        note_id VARCHAR(255) NOT NULL,
        page_id VARCHAR(255),
        content_type VARCHAR(50) NOT NULL,
        content JSON NOT NULL,
        prompt TEXT,
        model VARCHAR(100) DEFAULT 'gpt-4',
        tokens_used INTEGER DEFAULT 0,
        created_at TIMESTAMP NOT NULL DEFAULT NOW()
      );
    `);
    
    console.log('✅ All mentor_notes tables created successfully!');
    
    client.release();
    await pool.end();
    
  } catch (error) {
    console.error('❌ Error creating tables:', error);
    process.exit(1);
  }
}

createTables();