import { db } from '../server/db-new.js';
import { sql } from 'drizzle-orm';

async function createWordProgressTables() {
  try {
    console.log('Creating word progress tables...');

    // Create words table
    await db.execute(sql`
      CREATE TABLE IF NOT EXISTS words (
        id SERIAL PRIMARY KEY,
        text VARCHAR(255) NOT NULL,
        language_id VARCHAR(10) NOT NULL,
        category VARCHAR(100) DEFAULT 'general',
        definition VARCHAR(500),
        example VARCHAR(500),
        difficulty INTEGER DEFAULT 1,
        frequency INTEGER DEFAULT 0,
        created_at TIMESTAMP DEFAULT NOW() NOT NULL,
        updated_at TIMESTAMP DEFAULT NOW() NOT NULL
      )
    `);

    // Create user_word_progress table
    await db.execute(sql`
      CREATE TABLE IF NOT EXISTS user_word_progress (
        id SERIAL PRIMARY KEY,
        user_id VARCHAR(255) NOT NULL,
        language_id VARCHAR(10) NOT NULL,
        word_id INTEGER NOT NULL REFERENCES words(id),
        status VARCHAR(20) NOT NULL DEFAULT 'learning',
        last_seen DATE,
        next_review DATE,
        ease_factor REAL DEFAULT 2.5,
        interval INTEGER DEFAULT 1,
        repetitions INTEGER DEFAULT 0,
        correct_answers INTEGER DEFAULT 0,
        wrong_answers INTEGER DEFAULT 0,
        created_at TIMESTAMP DEFAULT NOW() NOT NULL,
        updated_at TIMESTAMP DEFAULT NOW() NOT NULL,
        UNIQUE(user_id, word_id, language_id)
      )
    `);

    // Create user_language_stats table
    await db.execute(sql`
      CREATE TABLE IF NOT EXISTS user_language_stats (
        id SERIAL PRIMARY KEY,
        user_id VARCHAR(255) NOT NULL,
        language_id VARCHAR(10) NOT NULL,
        known_words INTEGER DEFAULT 0,
        learning_words INTEGER DEFAULT 0,
        due_words INTEGER DEFAULT 0,
        total_words INTEGER DEFAULT 0,
        xp INTEGER DEFAULT 0,
        level INTEGER DEFAULT 1,
        streak INTEGER DEFAULT 0,
        last_practice_date DATE,
        created_at TIMESTAMP DEFAULT NOW() NOT NULL,
        updated_at TIMESTAMP DEFAULT NOW() NOT NULL,
        UNIQUE(user_id, language_id)
      )
    `);

    console.log('✅ Word progress tables created successfully!');

    // Add some sample Persian words
    console.log('Adding sample Persian words...');
    
    const persianWords = [
      { text: 'سلام', definition: 'Hello, greeting', category: 'greetings', difficulty: 1 },
      { text: 'خوب', definition: 'Good, well', category: 'adjectives', difficulty: 1 },
      { text: 'بد', definition: 'Bad', category: 'adjectives', difficulty: 1 },
      { text: 'آب', definition: 'Water', category: 'nouns', difficulty: 1 },
      { text: 'نان', definition: 'Bread', category: 'food', difficulty: 1 },
      { text: 'خانه', definition: 'House, home', category: 'nouns', difficulty: 2 },
      { text: 'مدرسه', definition: 'School', category: 'nouns', difficulty: 2 },
      { text: 'کتاب', definition: 'Book', category: 'nouns', difficulty: 2 },
      { text: 'رفتن', definition: 'To go', category: 'verbs', difficulty: 2 },
      { text: 'آمدن', definition: 'To come', category: 'verbs', difficulty: 2 }
    ];

    for (const word of persianWords) {
      await db.execute(sql`
        INSERT INTO words (text, language_id, definition, category, difficulty)
        VALUES (${word.text}, 'fa', ${word.definition}, ${word.category}, ${word.difficulty})
        ON CONFLICT DO NOTHING
      `);
    }

    // Add some sample English words
    console.log('Adding sample English words...');
    
    const englishWords = [
      { text: 'hello', definition: 'A greeting', category: 'greetings', difficulty: 1 },
      { text: 'good', definition: 'Positive, well', category: 'adjectives', difficulty: 1 },
      { text: 'bad', definition: 'Negative, poor', category: 'adjectives', difficulty: 1 },
      { text: 'water', definition: 'H2O, liquid', category: 'nouns', difficulty: 1 },
      { text: 'bread', definition: 'Baked food', category: 'food', difficulty: 1 },
      { text: 'house', definition: 'Building for living', category: 'nouns', difficulty: 2 },
      { text: 'school', definition: 'Educational institution', category: 'nouns', difficulty: 2 },
      { text: 'book', definition: 'Written work', category: 'nouns', difficulty: 2 },
      { text: 'go', definition: 'To move, travel', category: 'verbs', difficulty: 2 },
      { text: 'come', definition: 'To approach', category: 'verbs', difficulty: 2 }
    ];

    for (const word of englishWords) {
      await db.execute(sql`
        INSERT INTO words (text, language_id, definition, category, difficulty)
        VALUES (${word.text}, 'en', ${word.definition}, ${word.category}, ${word.difficulty})
        ON CONFLICT DO NOTHING
      `);
    }

    console.log('✅ Sample words added successfully!');

    console.log('✅ Word progress system setup complete!');
    process.exit(0);
  } catch (error) {
    console.error('❌ Error setting up word progress tables:', error);
    process.exit(1);
  }
}

createWordProgressTables();