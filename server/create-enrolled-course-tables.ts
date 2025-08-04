import { pool } from './db-new';

export async function createEnrolledCourseTables() {
  let client;
  try {
    client = await pool.connect();
    console.log('Creating enrolled course feature tables...');
    
    // Create course reviews table
    await client.query(`
      CREATE TABLE IF NOT EXISTS course_reviews (
        id SERIAL PRIMARY KEY,
        user_id VARCHAR NOT NULL REFERENCES users(id),
        course_id INTEGER NOT NULL REFERENCES courses(id),
        rating INTEGER NOT NULL CHECK (rating >= 1 AND rating <= 5),
        review TEXT,
        is_recommended BOOLEAN NOT NULL DEFAULT true,
        created_at TIMESTAMP NOT NULL DEFAULT NOW(),
        updated_at TIMESTAMP NOT NULL DEFAULT NOW(),
        UNIQUE(user_id, course_id)
      );
    `);
    
    // Create user achievements table
    await client.query(`
      CREATE TABLE IF NOT EXISTS user_achievements (
        id SERIAL PRIMARY KEY,
        user_id VARCHAR NOT NULL REFERENCES users(id),
        course_id INTEGER REFERENCES courses(id),
        achievement_type TEXT NOT NULL,
        achievement_value INTEGER,
        title TEXT NOT NULL,
        description TEXT NOT NULL,
        badge_icon TEXT NOT NULL,
        badge_color TEXT NOT NULL,
        earned_at TIMESTAMP NOT NULL DEFAULT NOW()
      );
    `);
    
    // Create user study stats table
    await client.query(`
      CREATE TABLE IF NOT EXISTS user_study_stats (
        id SERIAL PRIMARY KEY,
        user_id VARCHAR NOT NULL REFERENCES users(id),
        course_id INTEGER NOT NULL REFERENCES courses(id),
        current_streak INTEGER NOT NULL DEFAULT 0,
        longest_streak INTEGER NOT NULL DEFAULT 0,
        total_study_days INTEGER NOT NULL DEFAULT 0,
        total_lessons_completed INTEGER NOT NULL DEFAULT 0,
        total_quizzes_completed INTEGER NOT NULL DEFAULT 0,
        average_score INTEGER NOT NULL DEFAULT 0,
        last_study_date TIMESTAMP,
        created_at TIMESTAMP NOT NULL DEFAULT NOW(),
        updated_at TIMESTAMP NOT NULL DEFAULT NOW(),
        UNIQUE(user_id, course_id)
      );
    `);
    
    // Create course feedback table
    await client.query(`
      CREATE TABLE IF NOT EXISTS course_feedback (
        id SERIAL PRIMARY KEY,
        user_id VARCHAR NOT NULL REFERENCES users(id),
        course_id INTEGER NOT NULL REFERENCES courses(id),
        feedback_type TEXT NOT NULL CHECK (feedback_type IN ('suggestion', 'bug_report', 'content_request')),
        subject TEXT NOT NULL,
        message TEXT NOT NULL,
        priority TEXT NOT NULL DEFAULT 'medium' CHECK (priority IN ('low', 'medium', 'high')),
        status TEXT NOT NULL DEFAULT 'open' CHECK (status IN ('open', 'in_progress', 'resolved')),
        author_response TEXT,
        created_at TIMESTAMP NOT NULL DEFAULT NOW(),
        updated_at TIMESTAMP NOT NULL DEFAULT NOW()
      );
    `);
    
    // Create spaced repetition items table
    await client.query(`
      CREATE TABLE IF NOT EXISTS spaced_repetition_items (
        id SERIAL PRIMARY KEY,
        user_id VARCHAR NOT NULL REFERENCES users(id),
        course_id INTEGER NOT NULL REFERENCES courses(id),
        lesson_id INTEGER REFERENCES lessons(id),
        item_type TEXT NOT NULL CHECK (item_type IN ('word', 'concept', 'quiz_question')),
        item_data JSONB NOT NULL,
        ease_factor INTEGER NOT NULL DEFAULT 250,
        interval INTEGER NOT NULL DEFAULT 1,
        repetitions INTEGER NOT NULL DEFAULT 0,
        next_review TIMESTAMP NOT NULL,
        last_reviewed TIMESTAMP,
        created_at TIMESTAMP NOT NULL DEFAULT NOW(),
        updated_at TIMESTAMP NOT NULL DEFAULT NOW()
      );
    `);
    
    // Create indexes for better performance
    await client.query(`
      CREATE INDEX IF NOT EXISTS idx_course_reviews_course_id ON course_reviews(course_id);
      CREATE INDEX IF NOT EXISTS idx_user_achievements_user_course ON user_achievements(user_id, course_id);
      CREATE INDEX IF NOT EXISTS idx_user_study_stats_user_course ON user_study_stats(user_id, course_id);
      CREATE INDEX IF NOT EXISTS idx_course_feedback_course_id ON course_feedback(course_id);
      CREATE INDEX IF NOT EXISTS idx_spaced_repetition_next_review ON spaced_repetition_items(next_review);
      CREATE INDEX IF NOT EXISTS idx_spaced_repetition_user_course ON spaced_repetition_items(user_id, course_id);
    `);
    
    console.log('✅ Enrolled course feature tables created successfully!');
    
  } catch (error) {
    console.error('❌ Failed to create enrolled course tables:', error);
    throw error;
  } finally {
    if (client) {
      client.release();
    }
  }
}