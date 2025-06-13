import { pool } from './db-new';

async function createTables() {
  const client = await pool.connect();
  
  try {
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

    // Create mentor_notes table
    await client.query(`
      CREATE TABLE IF NOT EXISTS mentor_notes (
        id SERIAL PRIMARY KEY,
        user_id VARCHAR NOT NULL REFERENCES users(id),
        title TEXT NOT NULL,
        content JSONB NOT NULL,
        tags TEXT[] DEFAULT '{}',
        linked_lesson_id INTEGER REFERENCES lessons(id),
        linked_course_id INTEGER REFERENCES courses(id),
        linked_note_ids TEXT[] DEFAULT '{}',
        folder_id INTEGER,
        theme TEXT DEFAULT 'standard',
        is_public BOOLEAN NOT NULL DEFAULT false,
        favorited BOOLEAN NOT NULL DEFAULT false,
        archived BOOLEAN NOT NULL DEFAULT false,
        created_at TIMESTAMP NOT NULL DEFAULT NOW(),
        updated_at TIMESTAMP NOT NULL DEFAULT NOW()
      );
    `);

    // Create note_folders table
    await client.query(`
      CREATE TABLE IF NOT EXISTS note_folders (
        id SERIAL PRIMARY KEY,
        user_id VARCHAR NOT NULL REFERENCES users(id),
        name TEXT NOT NULL,
        description TEXT,
        parent_id INTEGER,
        color TEXT DEFAULT 'gray',
        created_at TIMESTAMP NOT NULL DEFAULT NOW(),
        updated_at TIMESTAMP NOT NULL DEFAULT NOW()
      );
    `);

    // Add foreign key constraint for mentor_notes folder_id if it doesn't exist
    await client.query(`
      DO $$ 
      BEGIN
        IF NOT EXISTS (
          SELECT 1 FROM information_schema.table_constraints 
          WHERE constraint_name = 'fk_mentor_notes_folder_id'
        ) THEN
          ALTER TABLE mentor_notes 
          ADD CONSTRAINT fk_mentor_notes_folder_id 
          FOREIGN KEY (folder_id) REFERENCES note_folders(id);
        END IF;
      END $$;
    `);
    
    console.log('✅ Database tables created successfully!');
    
  } catch (error) {
    console.error('❌ Error creating database tables:', error);
    throw error;
  } finally {
    client.release();
  }
}

export { createTables };