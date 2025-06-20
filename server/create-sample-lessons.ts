import { pool } from './db-new';

async function createSampleLessons() {
  const client = await pool.connect();
  
  try {
    console.log('Checking for sample lessons...');
    
    // Check if any lessons already exist
    const existingLessons = await client.query('SELECT COUNT(*) as count FROM lessons');
    const lessonCount = parseInt(existingLessons.rows[0].count);
    
    if (lessonCount > 0) {
      console.log(`Found ${lessonCount} existing lessons, skipping sample creation`);
      return;
    }
    
    console.log('No sample lessons needed - lessons will be created by users');
    
  } catch (error) {
    console.error('❌ Error checking sample lessons:', error);
    // Don't throw error to prevent server startup failure
  } finally {
    client.release();
  }
}

export { createSampleLessons };