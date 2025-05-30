import { db } from '../server/db';
import { users, categories, courses, lessons } from '../shared/schema-simple';

async function initializeDatabase() {
  try {
    console.log('Creating database tables...');

    // Create tables using raw SQL to ensure they exist
    await db.execute(`
      CREATE TABLE IF NOT EXISTS users (
        id VARCHAR PRIMARY KEY NOT NULL,
        email TEXT UNIQUE,
        password TEXT,
        first_name TEXT,
        last_name TEXT,
        display_name TEXT,
        currency INTEGER NOT NULL DEFAULT 0,
        created_at TIMESTAMP NOT NULL DEFAULT NOW(),
        updated_at TIMESTAMP NOT NULL DEFAULT NOW()
      );
    `);

    await db.execute(`
      CREATE TABLE IF NOT EXISTS categories (
        id SERIAL PRIMARY KEY,
        name TEXT NOT NULL UNIQUE,
        description TEXT NOT NULL,
        course_count INTEGER NOT NULL DEFAULT 0
      );
    `);

    await db.execute(`
      CREATE TABLE IF NOT EXISTS courses (
        id SERIAL PRIMARY KEY,
        title VARCHAR(255) NOT NULL,
        description TEXT NOT NULL,
        category_id INTEGER NOT NULL REFERENCES categories(id),
        author_id VARCHAR(255) NOT NULL,
        published BOOLEAN NOT NULL DEFAULT false,
        lesson_theme VARCHAR(50) DEFAULT 'standard',
        created_at TIMESTAMP NOT NULL DEFAULT NOW(),
        updated_at TIMESTAMP NOT NULL DEFAULT NOW()
      );
    `);

    await db.execute(`
      CREATE TABLE IF NOT EXISTS lessons (
        id SERIAL PRIMARY KEY,
        course_id INTEGER NOT NULL REFERENCES courses(id),
        title TEXT NOT NULL,
        content JSON NOT NULL,
        "order" INTEGER NOT NULL,
        created_at TIMESTAMP NOT NULL DEFAULT NOW(),
        updated_at TIMESTAMP NOT NULL DEFAULT NOW()
      );
    `);

    // Insert default categories (skip if they exist due to constraint error)
    try {
      await db.execute(`
        INSERT INTO categories (name, description) VALUES 
        ('Technology', 'Programming, software development, and tech skills'),
        ('Science', 'Biology, chemistry, physics, and scientific research'),
        ('Arts & Design', 'Creative arts, design principles, and visual communication'),
        ('Business', 'Entrepreneurship, management, and business strategies'),
        ('Language', 'Language learning and communication skills')
        ON CONFLICT (name) DO NOTHING;
      `);
    } catch (error) {
      console.log('Categories may already exist, continuing...');
    }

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