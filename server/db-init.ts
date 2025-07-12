import { pool } from './db-new';

async function createTables() {
  // Check if database is available
  if (!process.env.DATABASE_URL && !process.env.PGHOST) {
    console.warn('⚠️  No database configuration found. Skipping table creation.');
    return;
  }

  let client;
  try {
    client = await pool.connect();
    console.log('Creating database tables...');
    
    // Create sessions table for authentication
    await client.query(`
      CREATE TABLE IF NOT EXISTS sessions (
        sid VARCHAR PRIMARY KEY,
        sess JSONB NOT NULL,
        expire TIMESTAMP NOT NULL
      );
    `);
    
    await client.query(`
      CREATE INDEX IF NOT EXISTS "IDX_session_expire" ON sessions(expire);
    `);
    
    // Create users table
    await client.query(`
      CREATE TABLE IF NOT EXISTS users (
        id VARCHAR PRIMARY KEY NOT NULL,
        email TEXT UNIQUE,
        password TEXT,
        first_name TEXT,
        last_name TEXT,
        profile_image_url TEXT,
        display_name TEXT,
        bio TEXT,
        avatar TEXT,
        currency INTEGER NOT NULL DEFAULT 0,
        is_public BOOLEAN NOT NULL DEFAULT true,
        created_at TIMESTAMP NOT NULL DEFAULT NOW(),
        updated_at TIMESTAMP NOT NULL DEFAULT NOW()
      );
    `);
    
    // Create categories table
    await client.query(`
      CREATE TABLE IF NOT EXISTS categories (
        id SERIAL PRIMARY KEY,
        name TEXT NOT NULL UNIQUE,
        description TEXT NOT NULL,
        icon TEXT NOT NULL,
        color TEXT NOT NULL,
        created_at TIMESTAMP NOT NULL DEFAULT NOW(),
        updated_at TIMESTAMP NOT NULL DEFAULT NOW()
      );
    `);
    
    // Create courses table
    await client.query(`
      CREATE TABLE IF NOT EXISTS courses (
        id SERIAL PRIMARY KEY,
        title TEXT NOT NULL,
        description TEXT NOT NULL,
        hashtags TEXT[] NOT NULL DEFAULT '{}',
        author_id VARCHAR NOT NULL,
        published BOOLEAN NOT NULL DEFAULT false,
        lesson_theme TEXT NOT NULL DEFAULT 'standard',
        price INTEGER NOT NULL DEFAULT 0,
        estimated_time TEXT NOT NULL DEFAULT '1 hour',
        thumbnail TEXT,
        enrollment_count INTEGER NOT NULL DEFAULT 0,
        rating NUMERIC(3,2) NOT NULL DEFAULT 0,
        category_id INTEGER,
        current_version INTEGER NOT NULL DEFAULT 1,
        created_at TIMESTAMP NOT NULL DEFAULT NOW(),
        updated_at TIMESTAMP NOT NULL DEFAULT NOW(),
        FOREIGN KEY (author_id) REFERENCES users(id),
        FOREIGN KEY (category_id) REFERENCES categories(id)
      );
    `);
    
    // Create lessons table
    await client.query(`
      CREATE TABLE IF NOT EXISTS lessons (
        id SERIAL PRIMARY KEY,
        course_id INTEGER NOT NULL,
        title TEXT NOT NULL,
        content JSONB NOT NULL DEFAULT '{}',
        "order" INTEGER NOT NULL DEFAULT 0,
        created_at TIMESTAMP NOT NULL DEFAULT NOW(),
        updated_at TIMESTAMP NOT NULL DEFAULT NOW(),
        FOREIGN KEY (course_id) REFERENCES courses(id) ON DELETE CASCADE
      );
    `);
    
    // Create enrollments table
    await client.query(`
      CREATE TABLE IF NOT EXISTS enrollments (
        id SERIAL PRIMARY KEY,
        user_id VARCHAR NOT NULL,
        course_id INTEGER NOT NULL,
        progress INTEGER NOT NULL DEFAULT 0,
        completed BOOLEAN NOT NULL DEFAULT false,
        enrolled_at TIMESTAMP NOT NULL DEFAULT NOW(),
        completed_at TIMESTAMP,
        FOREIGN KEY (user_id) REFERENCES users(id),
        FOREIGN KEY (course_id) REFERENCES courses(id),
        UNIQUE(user_id, course_id)
      );
    `);
    
    // Create stored_images table for permanent image storage
    await client.query(`
      CREATE TABLE IF NOT EXISTS stored_images (
        id VARCHAR(255) PRIMARY KEY,
        original_url TEXT NOT NULL,
        filename VARCHAR(255) NOT NULL,
        mime_type VARCHAR(100) NOT NULL,
        size INTEGER NOT NULL,
        lesson_id INTEGER,
        block_id VARCHAR(255),
        created_at TIMESTAMP NOT NULL DEFAULT NOW()
      );
    `);

    // Insert default category if it doesn't exist
    await client.query(`
      INSERT INTO categories (name, description, icon, color)
      VALUES ('Programming', 'Learn programming languages and concepts', 'code', 'blue')
      ON CONFLICT (name) DO NOTHING;
    `);
    
    // Insert demo user
    await client.query(`
      INSERT INTO users (id, email, first_name, last_name, display_name)
      VALUES ('123456', 'demo@example.com', 'Demo', 'User', 'Demo User')
      ON CONFLICT (id) DO NOTHING;
    `);
    
    console.log('✅ Database tables created successfully!');
    
  } catch (error) {
    console.error('❌ Error creating database tables:', error);
    throw error;
  } finally {
    if (client) {
      client.release();
    }
  }
}

export { createTables };