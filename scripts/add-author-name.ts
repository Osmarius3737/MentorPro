import { drizzle } from "drizzle-orm/postgres-js";
import { migrate } from "drizzle-orm/postgres-js/migrator";
import postgres from "postgres";
import { sql } from "drizzle-orm";
import { db } from "../server/db";
import { courses, users } from "../shared/schema";
import { eq } from "drizzle-orm";

// This script will check if the author_name column exists and add it if needed
// Then it will populate the column with data from users table

const main = async () => {
  try {
    // Check if the column exists
    const columnCheckResult = await db.execute(sql`
      SELECT column_name 
      FROM information_schema.columns 
      WHERE table_name = 'courses' AND column_name = 'author_name'
    `);
    
    // If the column doesn't exist, create it
    if (columnCheckResult.length === 0) {
      console.log("Adding author_name column to courses table...");
      await db.execute(sql`
        ALTER TABLE courses 
        ADD COLUMN author_name TEXT
      `);
      console.log("Column added successfully");
    } else {
      console.log("author_name column already exists");
    }
    
    // Populate the column with data from users table
    console.log("Updating author names for all courses...");
    
    // Get all courses
    const allCourses = await db.select().from(courses);
    
    // Update each course with author name
    for (const course of allCourses) {
      if (!course.authorId) continue;
      
      const author = await db.select().from(users).where(eq(users.id, course.authorId));
      
      if (author.length > 0) {
        const authorName = author[0].displayName || 
                         (author[0].firstName && author[0].lastName 
                          ? `${author[0].firstName} ${author[0].lastName}`
                          : author[0].email || "Unknown Author");
        
        await db.update(courses)
          .set({ authorName })
          .where(eq(courses.id, course.id));
        
        console.log(`Updated course ${course.id} with author name: ${authorName}`);
      }
    }
    
    console.log("Database migration completed successfully");
  } catch (error) {
    console.error("Error during migration:", error);
    process.exit(1);
  }
};

main();