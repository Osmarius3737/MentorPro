-- Create user_language_progress table (only if it doesn't exist)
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

-- Update user_vocabulary table to add language_id if it doesn't exist
DO $$
BEGIN
  IF EXISTS (SELECT 1 FROM information_schema.tables WHERE table_name = 'user_vocabulary') THEN
    -- Add language_id column if it doesn't exist
    IF NOT EXISTS (SELECT 1 FROM information_schema.columns 
                   WHERE table_name = 'user_vocabulary' AND column_name = 'language_id') THEN
      ALTER TABLE user_vocabulary ADD COLUMN language_id VARCHAR(10) REFERENCES languages(id);
    END IF;
  ELSE
    -- Create user_vocabulary table if it doesn't exist
    CREATE TABLE user_vocabulary (
      id SERIAL PRIMARY KEY,
      user_id VARCHAR(255) NOT NULL REFERENCES users(id),
      language_id VARCHAR(10) NOT NULL REFERENCES languages(id),
      word VARCHAR(100) NOT NULL,
      translation TEXT,
      definition TEXT,
      status VARCHAR(20) DEFAULT 'new',
      confidence INTEGER DEFAULT 1,
      next_review TIMESTAMP,
      created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
      updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
    );
  END IF;
END $$;

-- Create indexes for better performance
CREATE INDEX IF NOT EXISTS idx_user_language_progress_user_id ON user_language_progress(user_id);
CREATE INDEX IF NOT EXISTS idx_user_language_progress_language_id ON user_language_progress(language_id);
CREATE INDEX IF NOT EXISTS idx_lingq_words_user_language ON lingq_words(user_id, language_id);
CREATE INDEX IF NOT EXISTS idx_lingq_words_status ON lingq_words(status);
CREATE INDEX IF NOT EXISTS idx_lesson_progress_user_id ON lesson_progress(user_id);
CREATE INDEX IF NOT EXISTS idx_lesson_progress_lesson_id ON lesson_progress(lesson_id);

-- Update language data (using flag column instead of icon)
UPDATE languages SET flag = '🇺🇸' WHERE id = 'en';
UPDATE languages SET flag = '🇪🇸' WHERE id = 'es';
UPDATE languages SET flag = '🇫🇷' WHERE id = 'fr';
UPDATE languages SET flag = '🇩🇪' WHERE id = 'de';
UPDATE languages SET flag = '🇮🇹' WHERE id = 'it';
UPDATE languages SET flag = '🇵🇹' WHERE id = 'pt';
UPDATE languages SET flag = '🇵🇱' WHERE id = 'pl';
UPDATE languages SET flag = '🇷🇺' WHERE id = 'ru';
UPDATE languages SET flag = '🇨🇳' WHERE id = 'zh';
UPDATE languages SET flag = '🇯🇵' WHERE id = 'ja';
UPDATE languages SET flag = '🇰🇷' WHERE id = 'ko';
UPDATE languages SET flag = '🇸🇦' WHERE id = 'ar';
UPDATE languages SET flag = '🇮🇷' WHERE id = 'fa';
UPDATE languages SET flag = '🇮🇳' WHERE id = 'hi';
UPDATE languages SET flag = '🇳🇱' WHERE id = 'nl';