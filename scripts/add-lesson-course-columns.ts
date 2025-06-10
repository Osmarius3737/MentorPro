import { db } from '../server/db';
import { sql } from 'drizzle-orm';

async function addLessonCourseColumns() {
  try {
    console.log('Adding missing columns for lesson course support...');
    
    // Add columns to users table
    await db.execute(sql`
      ALTER TABLE users ADD COLUMN IF NOT EXISTS avatar TEXT;
    `);
    
    await db.execute(sql`
      ALTER TABLE users ADD COLUMN IF NOT EXISTS bio TEXT;
    `);
    
    await db.execute(sql`
      ALTER TABLE users ADD COLUMN IF NOT EXISTS display_name TEXT;
    `);
    
    await db.execute(sql`
      ALTER TABLE users ADD COLUMN IF NOT EXISTS is_public BOOLEAN DEFAULT true;
    `);

    // Add columns to courses table
    await db.execute(sql`
      ALTER TABLE courses ADD COLUMN IF NOT EXISTS course_type VARCHAR(50) DEFAULT 'standard';
    `);
    
    await db.execute(sql`
      ALTER TABLE courses ADD COLUMN IF NOT EXISTS target_language VARCHAR(50) DEFAULT 'english';
    `);
    
    await db.execute(sql`
      ALTER TABLE courses ADD COLUMN IF NOT EXISTS difficulty VARCHAR(20) DEFAULT 'beginner';
    `);

    // Add columns to lessons table
    await db.execute(sql`
      ALTER TABLE lessons ADD COLUMN IF NOT EXISTS lesson_text TEXT;
    `);
    
    await db.execute(sql`
      ALTER TABLE lessons ADD COLUMN IF NOT EXISTS audio_url TEXT;
    `);
    
    await db.execute(sql`
      ALTER TABLE lessons ADD COLUMN IF NOT EXISTS vocabulary JSON DEFAULT '[]';
    `);
    
    await db.execute(sql`
      ALTER TABLE lessons ADD COLUMN IF NOT EXISTS comprehension_questions JSON DEFAULT '[]';
    `);
    
    await db.execute(sql`
      ALTER TABLE lessons ADD COLUMN IF NOT EXISTS target_words TEXT[] DEFAULT '{}';
    `);
    
    await db.execute(sql`
      ALTER TABLE lessons ADD COLUMN IF NOT EXISTS difficulty VARCHAR(20) DEFAULT 'beginner';
    `);
    
    await db.execute(sql`
      ALTER TABLE lessons ADD COLUMN IF NOT EXISTS word_count INTEGER DEFAULT 0;
    `);
    
    await db.execute(sql`
      ALTER TABLE lessons ADD COLUMN IF NOT EXISTS estimated_reading_time INTEGER DEFAULT 5;
    `);

    // Create user_vocabulary table
    await db.execute(sql`
      CREATE TABLE IF NOT EXISTS user_vocabulary (
        id SERIAL PRIMARY KEY,
        user_id VARCHAR(255) NOT NULL REFERENCES users(id),
        lesson_id INTEGER NOT NULL REFERENCES lessons(id),
        word VARCHAR(100) NOT NULL,
        translation TEXT,
        definition TEXT,
        status VARCHAR(20) DEFAULT 'new',
        times_encountered INTEGER DEFAULT 1,
        times_reviewed INTEGER DEFAULT 0,
        last_reviewed TIMESTAMP,
        next_review TIMESTAMP,
        created_at TIMESTAMP NOT NULL DEFAULT NOW()
      );
    `);

    // Create lesson_progress table
    await db.execute(sql`
      CREATE TABLE IF NOT EXISTS lesson_progress (
        id SERIAL PRIMARY KEY,
        user_id VARCHAR(255) NOT NULL REFERENCES users(id),
        lesson_id INTEGER NOT NULL REFERENCES lessons(id),
        words_learned INTEGER DEFAULT 0,
        comprehension_score INTEGER DEFAULT 0,
        time_spent INTEGER DEFAULT 0,
        completed BOOLEAN DEFAULT false,
        completed_at TIMESTAMP,
        created_at TIMESTAMP NOT NULL DEFAULT NOW(),
        updated_at TIMESTAMP NOT NULL DEFAULT NOW()
      );
    `);

    console.log('✅ Successfully added lesson course columns and tables');
  } catch (error) {
    console.error('❌ Error adding columns:', error);
    throw error;
  }
}

addLessonCourseColumns()
  .then(() => {
    console.log('Database migration completed');
    process.exit(0);
  })
  .catch((error) => {
    console.error('Migration failed:', error);
    process.exit(1);
  });