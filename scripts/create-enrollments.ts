import { db } from '../server/db';

async function createEnrollmentsTable() {
  try {
    console.log('Creating enrollments table...');
    
    await db.execute(`
      CREATE TABLE IF NOT EXISTS enrollments (
        id SERIAL PRIMARY KEY,
        user_id VARCHAR(255) NOT NULL REFERENCES users(id),
        course_id INTEGER NOT NULL REFERENCES courses(id),
        progress INTEGER NOT NULL DEFAULT 0,
        completed BOOLEAN NOT NULL DEFAULT false,
        created_at TIMESTAMP NOT NULL DEFAULT NOW(),
        updated_at TIMESTAMP NOT NULL DEFAULT NOW()
      );
    `);
    
    console.log('✅ Enrollments table created successfully!');
  } catch (error) {
    console.error('❌ Error creating enrollments table:', error);
  }
  
  process.exit(0);
}

createEnrollmentsTable();