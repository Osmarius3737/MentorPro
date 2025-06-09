import { db } from '../server/db';
import { users, categories, courses, lessons } from '../shared/schema-simple';

async function initializeDatabase() {
  try {
    console.log('Creating database tables...');

    // Drop and recreate tables to ensure schema consistency
    await db.execute(`DROP TABLE IF EXISTS lessons CASCADE;`);
    await db.execute(`DROP TABLE IF EXISTS courses CASCADE;`);
    await db.execute(`DROP TABLE IF EXISTS users CASCADE;`);
    await db.execute(`DROP TABLE IF EXISTS categories CASCADE;`);

    // Create tables using raw SQL to ensure they exist
    await db.execute(`
      CREATE TABLE users (
        id VARCHAR PRIMARY KEY NOT NULL,
        email TEXT UNIQUE,
        password TEXT,
        first_name TEXT,
        last_name TEXT,
        display_name TEXT,
        role VARCHAR(50) NOT NULL DEFAULT 'user',
        currency INTEGER NOT NULL DEFAULT 0,
        created_at TIMESTAMP NOT NULL DEFAULT NOW(),
        updated_at TIMESTAMP NOT NULL DEFAULT NOW()
      );
    `);

    await db.execute(`
      CREATE TABLE courses (
        id SERIAL PRIMARY KEY,
        title VARCHAR(255) NOT NULL,
        description TEXT NOT NULL,
        hashtags TEXT[] DEFAULT '{}',
        author_id VARCHAR(255) NOT NULL,
        published BOOLEAN NOT NULL DEFAULT false,
        lesson_theme VARCHAR(50) DEFAULT 'standard',
        created_at TIMESTAMP NOT NULL DEFAULT NOW(),
        updated_at TIMESTAMP NOT NULL DEFAULT NOW()
      );
    `);

    await db.execute(`
      CREATE TABLE lessons (
        id SERIAL PRIMARY KEY,
        course_id INTEGER NOT NULL REFERENCES courses(id),
        title TEXT NOT NULL,
        content JSON NOT NULL,
        "order" INTEGER NOT NULL,
        created_at TIMESTAMP NOT NULL DEFAULT NOW(),
        updated_at TIMESTAMP NOT NULL DEFAULT NOW()
      );
    `);

    console.log('Database initialized successfully!');
    
  } catch (error) {
    console.error('Error initializing database:', error);
  }
}

initializeDatabase().then(() => {
  console.log('Database setup complete');
  process.exit(0);
}).catch((error) => {
  console.error('Database setup failed:', error);
  process.exit(1);
});