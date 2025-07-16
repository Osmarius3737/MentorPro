-- Create languages table
CREATE TABLE IF NOT EXISTS languages (
  id VARCHAR(10) PRIMARY KEY,
  name VARCHAR(100) NOT NULL,
  icon VARCHAR(10) NOT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Create user_language_progress table
CREATE TABLE IF NOT EXISTS user_language_progress (
  id SERIAL PRIMARY KEY,
  user_id VARCHAR(255) NOT NULL REFERENCES users(id),
  language_id VARCHAR(10) NOT NULL REFERENCES languages(id),
  known_words INTEGER NOT NULL DEFAULT 0,
  lingqs_created INTEGER NOT NULL DEFAULT 0,
  words_read INTEGER NOT NULL DEFAULT 0,
  minutes_listened INTEGER NOT NULL DEFAULT 0,
  lessons_completed INTEGER NOT NULL DEFAULT 0,
  current_streak INTEGER NOT NULL DEFAULT 0,
  longest_streak INTEGER NOT NULL DEFAULT 0,
  last_activity_at TIMESTAMP,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  UNIQUE(user_id, language_id)
);

-- Create lingq_words table
CREATE TABLE IF NOT EXISTS lingq_words (
  id SERIAL PRIMARY KEY,
  user_id VARCHAR(255) NOT NULL REFERENCES users(id),
  language_id VARCHAR(10) NOT NULL REFERENCES languages(id),
  word VARCHAR(100) NOT NULL,
  translation TEXT,
  definition TEXT,
  status VARCHAR(20) DEFAULT 'new',
  times_encountered INTEGER DEFAULT 1,
  times_reviewed INTEGER DEFAULT 0,
  last_reviewed TIMESTAMP,
  next_review TIMESTAMP,
  lesson_id INTEGER REFERENCES lessons(id),
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
);

-- Update user_vocabulary table if it exists
DO $$
BEGIN
  IF EXISTS (SELECT 1 FROM information_schema.tables WHERE table_name = 'user_vocabulary') THEN
    -- Add language_id column if it doesn't exist
    IF NOT EXISTS (SELECT 1 FROM information_schema.columns 
                   WHERE table_name = 'user_vocabulary' AND column_name = 'language_id') THEN
      ALTER TABLE user_vocabulary ADD COLUMN language_id VARCHAR(10) REFERENCES languages(id);
    END IF;
  END IF;
END $$;

-- Update lesson_progress table if it exists
DO $$
BEGIN
  IF NOT EXISTS (SELECT 1 FROM information_schema.tables WHERE table_name = 'lesson_progress') THEN
    CREATE TABLE lesson_progress (
      id SERIAL PRIMARY KEY,
      user_id VARCHAR(255) NOT NULL REFERENCES users(id),
      lesson_id INTEGER NOT NULL REFERENCES lessons(id),
      words_learned INTEGER DEFAULT 0,
      comprehension_score INTEGER DEFAULT 0,
      time_spent INTEGER DEFAULT 0,
      completed BOOLEAN DEFAULT FALSE,
      completed_at TIMESTAMP,
      created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
      updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
      UNIQUE(user_id, lesson_id)
    );
  END IF;
END $$;

-- Insert default languages
INSERT INTO languages (id, name, icon) VALUES
  ('en', 'English', '🇺🇸'),
  ('es', 'Spanish', '🇪🇸'),
  ('fr', 'French', '🇫🇷'),
  ('de', 'German', '🇩🇪'),
  ('it', 'Italian', '🇮🇹'),
  ('pt', 'Portuguese', '🇵🇹'),
  ('pl', 'Polish', '🇵🇱'),
  ('ru', 'Russian', '🇷🇺'),
  ('zh', 'Chinese', '🇨🇳'),
  ('ja', 'Japanese', '🇯🇵'),
  ('ko', 'Korean', '🇰🇷'),
  ('ar', 'Arabic', '🇸🇦'),
  ('fa', 'Persian', '🇮🇷'),
  ('hi', 'Hindi', '🇮🇳'),
  ('nl', 'Dutch', '🇳🇱')
ON CONFLICT (id) DO NOTHING;

-- Create indexes for better performance
CREATE INDEX IF NOT EXISTS idx_user_language_progress_user_id ON user_language_progress(user_id);
CREATE INDEX IF NOT EXISTS idx_user_language_progress_language_id ON user_language_progress(language_id);
CREATE INDEX IF NOT EXISTS idx_lingq_words_user_language ON lingq_words(user_id, language_id);
CREATE INDEX IF NOT EXISTS idx_lingq_words_status ON lingq_words(status);
CREATE INDEX IF NOT EXISTS idx_lesson_progress_user_id ON lesson_progress(user_id);
CREATE INDEX IF NOT EXISTS idx_lesson_progress_lesson_id ON lesson_progress(lesson_id);