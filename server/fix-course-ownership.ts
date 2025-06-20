import { pool } from './db-new';

export async function fixCourseOwnership() {
  try {
    const client = await pool.connect();
    
    // Update all courses to be owned by the demo user
    const result = await client.query(`
      UPDATE courses 
      SET author_id = '123456' 
      WHERE author_id != '123456'
    `);
    
    client.release();
    console.log('✅ Course ownership updated successfully!');
    return result;
  } catch (error) {
    console.error('Error updating course ownership:', error);
    // Don't throw error to prevent server startup failure
    return null;
  }
}