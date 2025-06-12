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

    // Create Mentor Note System tables
    await client.query(`
      CREATE TABLE IF NOT EXISTS notebooks (
        id SERIAL PRIMARY KEY,
        user_id VARCHAR NOT NULL REFERENCES users(id),
        course_id INTEGER REFERENCES courses(id),
        title TEXT NOT NULL,
        description TEXT,
        cover_image TEXT,
        color_theme TEXT NOT NULL DEFAULT 'blue',
        tags TEXT[] DEFAULT '{}',
        total_pages INTEGER NOT NULL DEFAULT 0,
        completed_pages INTEGER NOT NULL DEFAULT 0,
        time_spent INTEGER NOT NULL DEFAULT 0,
        is_archived BOOLEAN NOT NULL DEFAULT false,
        created_at TIMESTAMP NOT NULL DEFAULT NOW(),
        updated_at TIMESTAMP NOT NULL DEFAULT NOW()
      );
    `);

    await client.query(`
      CREATE TABLE IF NOT EXISTS notebook_sections (
        id SERIAL PRIMARY KEY,
        notebook_id INTEGER NOT NULL REFERENCES notebooks(id) ON DELETE CASCADE,
        title TEXT NOT NULL,
        description TEXT,
        order_index INTEGER NOT NULL DEFAULT 0,
        color TEXT NOT NULL DEFAULT 'gray',
        created_at TIMESTAMP NOT NULL DEFAULT NOW(),
        updated_at TIMESTAMP NOT NULL DEFAULT NOW()
      );
    `);

    await client.query(`
      CREATE TABLE IF NOT EXISTS note_pages (
        id SERIAL PRIMARY KEY,
        section_id INTEGER NOT NULL REFERENCES notebook_sections(id) ON DELETE CASCADE,
        title TEXT NOT NULL,
        content JSONB NOT NULL DEFAULT '{}',
        summary TEXT,
        word_count INTEGER NOT NULL DEFAULT 0,
        is_completed BOOLEAN NOT NULL DEFAULT false,
        has_flashcards BOOLEAN NOT NULL DEFAULT false,
        has_quiz BOOLEAN NOT NULL DEFAULT false,
        order_index INTEGER NOT NULL DEFAULT 0,
        last_opened TIMESTAMP,
        created_at TIMESTAMP NOT NULL DEFAULT NOW(),
        updated_at TIMESTAMP NOT NULL DEFAULT NOW()
      );
    `);

    await client.query(`
      CREATE TABLE IF NOT EXISTS learning_reflections (
        id SERIAL PRIMARY KEY,
        notebook_id INTEGER NOT NULL REFERENCES notebooks(id) ON DELETE CASCADE,
        page_id INTEGER REFERENCES note_pages(id) ON DELETE CASCADE,
        reflection_type TEXT NOT NULL DEFAULT 'general',
        title TEXT NOT NULL,
        content TEXT NOT NULL,
        mood TEXT,
        time_spent INTEGER,
        tags TEXT[] DEFAULT '{}',
        created_at TIMESTAMP NOT NULL DEFAULT NOW()
      );
    `);

    await client.query(`
      CREATE TABLE IF NOT EXISTS note_page_embeds (
        id SERIAL PRIMARY KEY,
        page_id INTEGER NOT NULL REFERENCES note_pages(id) ON DELETE CASCADE,
        type TEXT NOT NULL,
        url TEXT NOT NULL,
        title TEXT,
        description TEXT,
        metadata JSONB DEFAULT '{}',
        order_index INTEGER NOT NULL DEFAULT 0,
        created_at TIMESTAMP NOT NULL DEFAULT NOW()
      );
    `);

    await client.query(`
      CREATE TABLE IF NOT EXISTS note_concepts (
        id SERIAL PRIMARY KEY,
        from_page_id INTEGER NOT NULL REFERENCES note_pages(id) ON DELETE CASCADE,
        to_page_id INTEGER NOT NULL REFERENCES note_pages(id) ON DELETE CASCADE,
        concept_name TEXT NOT NULL,
        link_type TEXT NOT NULL DEFAULT 'related',
        created_at TIMESTAMP NOT NULL DEFAULT NOW(),
        UNIQUE(from_page_id, to_page_id, concept_name)
      );
    `);
    
    // Create sample notebook for testing
    await client.query(`
      INSERT INTO notebooks (user_id, title, description, color_theme, tags)
      VALUES ('123456', 'Biology Study Notebook', 'My comprehensive biology notes and reflections', 'green', ARRAY['biology', 'science', 'study'])
      ON CONFLICT DO NOTHING
    `);

    // Create sample sections
    await client.query(`
      INSERT INTO notebook_sections (notebook_id, title, description, order_index, color)
      VALUES (
        (SELECT id FROM notebooks WHERE title = 'Biology Study Notebook' LIMIT 1),
        'Cell Biology', 
        'Understanding cellular structures and functions', 
        0, 
        'blue'
      )
      ON CONFLICT DO NOTHING
    `);

    await client.query(`
      INSERT INTO notebook_sections (notebook_id, title, description, order_index, color)
      VALUES (
        (SELECT id FROM notebooks WHERE title = 'Biology Study Notebook' LIMIT 1),
        'Genetics', 
        'DNA, RNA, and heredity principles', 
        1, 
        'purple'
      )
      ON CONFLICT DO NOTHING
    `);

    // Create sample pages
    await client.query(`
      INSERT INTO note_pages (section_id, title, content, word_count, order_index)
      VALUES (
        (SELECT id FROM notebook_sections WHERE title = 'Cell Biology' LIMIT 1),
        'Introduction to Cells',
        '{"blocks": [{"type": "heading", "content": "What are Cells?"}, {"type": "text", "content": "Cells are the basic units of life. They are the smallest structural and functional units of living organisms. All living things are made up of one or more cells."}, {"type": "heading", "content": "Types of Cells"}, {"type": "text", "content": "There are two main types of cells: prokaryotic and eukaryotic cells."}]}',
        45,
        0
      )
      ON CONFLICT DO NOTHING
    `);

    await client.query(`
      INSERT INTO note_pages (section_id, title, content, word_count, order_index)
      VALUES (
        (SELECT id FROM notebook_sections WHERE title = 'Cell Biology' LIMIT 1),
        'Cell Structure',
        '{"blocks": [{"type": "heading", "content": "Cell Membrane"}, {"type": "text", "content": "The cell membrane is a thin barrier that surrounds the cell and controls what enters and exits."}, {"type": "heading", "content": "Nucleus"}, {"type": "text", "content": "The nucleus contains the cell''s DNA and controls cell activities."}]}',
        32,
        1
      )
      ON CONFLICT DO NOTHING
    `);

    // Create sample reflection
    await client.query(`
      INSERT INTO learning_reflections (notebook_id, reflection_type, title, content, mood, tags)
      VALUES (
        (SELECT id FROM notebooks WHERE title = 'Biology Study Notebook' LIMIT 1),
        'general',
        'Today''s Cell Biology Study Session',
        'Spent 45 minutes reviewing cell structure. The concept of selective permeability in cell membranes is becoming clearer. Need to review mitochondria function tomorrow.',
        'confident',
        ARRAY['cell-biology', 'membrane', 'study-session']
      )
      ON CONFLICT DO NOTHING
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