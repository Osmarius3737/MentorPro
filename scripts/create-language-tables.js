import { db } from '../server/db-new.js';
import { sql } from 'drizzle-orm';

const createLanguageTables = async () => {
  try {
    console.log('🚀 Creating language learning tables...');
    
    // Create languages table
    await db.execute(sql`
      CREATE TABLE IF NOT EXISTS languages (
        id VARCHAR(10) PRIMARY KEY,
        name VARCHAR(100) NOT NULL,
        native_name VARCHAR(100) NOT NULL,
        flag VARCHAR(10) NOT NULL,
        direction VARCHAR(10) DEFAULT 'ltr',
        family VARCHAR(50),
        total_speakers INTEGER,
        difficulty_level INTEGER DEFAULT 1,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      )
    `);
    console.log('✅ Languages table created successfully');
    
    // Create lingq_words table
    await db.execute(sql`
      CREATE TABLE IF NOT EXISTS lingq_words (
        id SERIAL PRIMARY KEY,
        user_id VARCHAR(255) NOT NULL,
        language_id VARCHAR(10) NOT NULL,
        word VARCHAR(255) NOT NULL,
        status INTEGER DEFAULT 0,
        translation TEXT,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        FOREIGN KEY (language_id) REFERENCES languages(id) ON DELETE CASCADE
      )
    `);
    console.log('✅ Lingq words table created successfully');
    
    // Create user_language_stats table
    await db.execute(sql`
      CREATE TABLE IF NOT EXISTS user_language_stats (
        id SERIAL PRIMARY KEY,
        user_id VARCHAR(255) NOT NULL,
        language_id VARCHAR(10) NOT NULL,
        words_learned INTEGER DEFAULT 0,
        words_known INTEGER DEFAULT 0,
        time_spent INTEGER DEFAULT 0,
        lessons_completed INTEGER DEFAULT 0,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        FOREIGN KEY (language_id) REFERENCES languages(id) ON DELETE CASCADE,
        UNIQUE(user_id, language_id)
      )
    `);
    console.log('✅ User language stats table created successfully');
    
    // Create lingq_reviews table
    await db.execute(sql`
      CREATE TABLE IF NOT EXISTS lingq_reviews (
        id SERIAL PRIMARY KEY,
        user_id VARCHAR(255) NOT NULL,
        language_id VARCHAR(10) NOT NULL,
        word_id INTEGER NOT NULL,
        review_date TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        success BOOLEAN DEFAULT false,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        FOREIGN KEY (language_id) REFERENCES languages(id) ON DELETE CASCADE,
        FOREIGN KEY (word_id) REFERENCES lingq_words(id) ON DELETE CASCADE
      )
    `);
    console.log('✅ Lingq reviews table created successfully');
    
    console.log('🎉 All language learning tables created successfully!');
    
  } catch (error) {
    console.error('❌ Error creating tables:', error);
    process.exit(1);
  }
};

createLanguageTables();