import { neon } from '@neondatabase/serverless';

async function createMentorNoteTables() {
  const sql = neon(process.env.DATABASE_URL!);

  try {
    console.log('Creating Mentor Note tables...');

    // Create notebooks table
    await sql`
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
      )
    `;

    // Create notebook sections table
    await sql`
      CREATE TABLE IF NOT EXISTS notebook_sections (
        id SERIAL PRIMARY KEY,
        notebook_id INTEGER NOT NULL REFERENCES notebooks(id) ON DELETE CASCADE,
        title TEXT NOT NULL,
        description TEXT,
        order_index INTEGER NOT NULL DEFAULT 0,
        color TEXT NOT NULL DEFAULT 'gray',
        created_at TIMESTAMP NOT NULL DEFAULT NOW(),
        updated_at TIMESTAMP NOT NULL DEFAULT NOW()
      )
    `;

    // Create note pages table
    await sql`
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
      )
    `;

    // Create learning reflections table
    await sql`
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
      )
    `;

    // Create note page embeds table
    await sql`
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
      )
    `;

    // Create note concepts table (for linking notes)
    await sql`
      CREATE TABLE IF NOT EXISTS note_concepts (
        id SERIAL PRIMARY KEY,
        from_page_id INTEGER NOT NULL REFERENCES note_pages(id) ON DELETE CASCADE,
        to_page_id INTEGER NOT NULL REFERENCES note_pages(id) ON DELETE CASCADE,
        concept_name TEXT NOT NULL,
        link_type TEXT NOT NULL DEFAULT 'related',
        created_at TIMESTAMP NOT NULL DEFAULT NOW(),
        UNIQUE(from_page_id, to_page_id, concept_name)
      )
    `;

    console.log('✅ Mentor Note tables created successfully!');

    // Create sample notebook for testing
    await sql`
      INSERT INTO notebooks (user_id, title, description, color_theme, tags)
      VALUES ('123456', 'Biology Study Notebook', 'My comprehensive biology notes and reflections', 'green', ARRAY['biology', 'science', 'study'])
      ON CONFLICT DO NOTHING
    `;

    // Create sample section
    const [notebook] = await sql`SELECT id FROM notebooks WHERE title = 'Biology Study Notebook' LIMIT 1`;
    if (notebook) {
      await sql`
        INSERT INTO notebook_sections (notebook_id, title, description, order_index, color)
        VALUES (${notebook.id}, 'Cell Biology', 'Understanding cellular structures and functions', 0, 'blue')
        ON CONFLICT DO NOTHING
      `;

      // Create sample page
      const [section] = await sql`SELECT id FROM notebook_sections WHERE title = 'Cell Biology' LIMIT 1`;
      if (section) {
        await sql`
          INSERT INTO note_pages (section_id, title, content, word_count, order_index)
          VALUES (
            ${section.id}, 
            'Introduction to Cells', 
            '{"blocks": [{"type": "heading", "content": "What are Cells?"}, {"type": "text", "content": "Cells are the basic units of life. They are the smallest structural and functional units of living organisms."}]}',
            25,
            0
          )
          ON CONFLICT DO NOTHING
        `;
      }
    }

    console.log('✅ Sample Mentor Note data created!');

  } catch (error) {
    console.error('Error creating Mentor Note tables:', error);
    throw error;
  }
}

// Run if called directly
createMentorNoteTables().catch(console.error);

export default createMentorNoteTables;