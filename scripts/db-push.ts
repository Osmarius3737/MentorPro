import { drizzle } from 'drizzle-orm/postgres-js';
import { migrate } from 'drizzle-orm/postgres-js/migrator';
import postgres from 'postgres';
import * as schema from "../shared/schema";

// For Neon/PostgreSQL database
const runMigration = async () => {
  console.log("Starting database migration...");
  
  // Build the connection string from environment variables
  const dbUser = process.env.PGUSER;
  const dbPass = process.env.PGPASSWORD;
  const dbHost = process.env.PGHOST;
  const dbPort = process.env.PGPORT;
  const dbName = process.env.PGDATABASE;
  
  if (!dbUser || !dbPass || !dbHost || !dbPort || !dbName) {
    console.error("Database environment variables are not set correctly");
    process.exit(1);
  }
  
  const connectionString = `postgres://${dbUser}:${dbPass}@${dbHost}:${dbPort}/${dbName}`;
  console.log(`Connecting to database: ${dbHost}:${dbPort}/${dbName}`);
  
  // Initialize the database connection with SSL
  const client = postgres(connectionString, { 
    ssl: { rejectUnauthorized: false }
  });
  
  // Create a drizzle instance
  const db = drizzle(client, { schema });
  
  try {
    // Execute the schema push
    console.log("Pushing schema to database...");
    
    // Create sessions table
    await client`
      CREATE TABLE IF NOT EXISTS sessions (
        sid VARCHAR(255) PRIMARY KEY,
        sess JSONB NOT NULL,
        expire TIMESTAMP NOT NULL
      )
    `;
    
    await client`
      CREATE INDEX IF NOT EXISTS IDX_session_expire ON sessions (expire)
    `;
    
    // Create users table
    await client`
      CREATE TABLE IF NOT EXISTS users (
        id VARCHAR(255) PRIMARY KEY,
        email TEXT UNIQUE,
        password TEXT,
        first_name TEXT,
        last_name TEXT,
        profile_image_url TEXT,
        display_name TEXT,
        bio TEXT,
        avatar TEXT,
        currency INTEGER NOT NULL DEFAULT 0,
        is_public BOOLEAN NOT NULL DEFAULT true,
        created_at TIMESTAMP NOT NULL DEFAULT NOW(),
        updated_at TIMESTAMP NOT NULL DEFAULT NOW()
      )
    `;
    
    // Create categories table
    await client`
      CREATE TABLE IF NOT EXISTS categories (
        id SERIAL PRIMARY KEY,
        name TEXT NOT NULL UNIQUE,
        description TEXT NOT NULL,
        icon TEXT NOT NULL,
        color TEXT NOT NULL,
        course_count INTEGER NOT NULL DEFAULT 0
      )
    `;
    
    // Create courses table
    await client`
      CREATE TABLE IF NOT EXISTS courses (
        id SERIAL PRIMARY KEY,
        title TEXT NOT NULL,
        description TEXT NOT NULL,
        author_id VARCHAR(255) NOT NULL REFERENCES users(id),
        thumbnail TEXT,
        category_id INTEGER NOT NULL REFERENCES categories(id),
        price INTEGER NOT NULL DEFAULT 0,
        rating INTEGER NOT NULL DEFAULT 0,
        enrollment_count INTEGER NOT NULL DEFAULT 0,
        created_at TIMESTAMP NOT NULL DEFAULT NOW(),
        updated_at TIMESTAMP NOT NULL DEFAULT NOW(),
        published BOOLEAN NOT NULL DEFAULT false,
        estimated_time TEXT
      )
    `;
    
    // Create lessons table
    await client`
      CREATE TABLE IF NOT EXISTS lessons (
        id SERIAL PRIMARY KEY,
        course_id INTEGER NOT NULL REFERENCES courses(id),
        title TEXT NOT NULL,
        content JSONB NOT NULL,
        "order" INTEGER NOT NULL,
        created_at TIMESTAMP NOT NULL DEFAULT NOW(),
        updated_at TIMESTAMP NOT NULL DEFAULT NOW()
      )
    `;
    
    // Create enrollments table
    await client`
      CREATE TABLE IF NOT EXISTS enrollments (
        id SERIAL PRIMARY KEY,
        user_id VARCHAR(255) NOT NULL REFERENCES users(id),
        course_id INTEGER NOT NULL REFERENCES courses(id),
        progress INTEGER NOT NULL DEFAULT 0,
        completed BOOLEAN NOT NULL DEFAULT false,
        created_at TIMESTAMP NOT NULL DEFAULT NOW(),
        updated_at TIMESTAMP NOT NULL DEFAULT NOW()
      )
    `;
    
    // Create lesson_progress table
    await client`
      CREATE TABLE IF NOT EXISTS lesson_progress (
        id SERIAL PRIMARY KEY,
        user_id VARCHAR(255) NOT NULL REFERENCES users(id),
        lesson_id INTEGER NOT NULL REFERENCES lessons(id),
        completed BOOLEAN NOT NULL DEFAULT false,
        rating INTEGER,
        created_at TIMESTAMP NOT NULL DEFAULT NOW(),
        updated_at TIMESTAMP NOT NULL DEFAULT NOW()
      )
    `;
    
    // Create community tables
    await client`
      CREATE TABLE IF NOT EXISTS community_posts (
        id SERIAL PRIMARY KEY,
        user_id VARCHAR(255) NOT NULL REFERENCES users(id),
        title TEXT NOT NULL,
        content TEXT NOT NULL,
        course_id INTEGER REFERENCES courses(id),
        category_id INTEGER REFERENCES categories(id),
        type TEXT NOT NULL DEFAULT 'question',
        upvotes INTEGER NOT NULL DEFAULT 0,
        views INTEGER NOT NULL DEFAULT 0,
        is_pinned BOOLEAN NOT NULL DEFAULT false,
        created_at TIMESTAMP NOT NULL DEFAULT NOW(),
        updated_at TIMESTAMP NOT NULL DEFAULT NOW()
      )
    `;
    
    await client`
      CREATE TABLE IF NOT EXISTS community_comments (
        id SERIAL PRIMARY KEY,
        post_id INTEGER NOT NULL REFERENCES community_posts(id),
        user_id VARCHAR(255) NOT NULL REFERENCES users(id),
        content TEXT NOT NULL,
        upvotes INTEGER NOT NULL DEFAULT 0,
        is_accepted_answer BOOLEAN NOT NULL DEFAULT false,
        parent_id INTEGER,
        created_at TIMESTAMP NOT NULL DEFAULT NOW(),
        updated_at TIMESTAMP NOT NULL DEFAULT NOW()
      )
    `;
    
    // We need to add the foreign key reference separately because of circular dependency
    await client`
      ALTER TABLE community_comments
      ADD CONSTRAINT fk_comment_parent
      FOREIGN KEY (parent_id) REFERENCES community_comments(id)
    `;
    
    await client`
      CREATE TABLE IF NOT EXISTS community_tags (
        id SERIAL PRIMARY KEY,
        name TEXT NOT NULL UNIQUE,
        description TEXT,
        color TEXT NOT NULL DEFAULT 'gray',
        created_at TIMESTAMP NOT NULL DEFAULT NOW()
      )
    `;
    
    await client`
      CREATE TABLE IF NOT EXISTS community_post_tags (
        post_id INTEGER NOT NULL REFERENCES community_posts(id),
        tag_id INTEGER NOT NULL REFERENCES community_tags(id),
        PRIMARY KEY (post_id, tag_id)
      )
    `;
    
    await client`
      CREATE TABLE IF NOT EXISTS community_post_interactions (
        user_id VARCHAR(255) NOT NULL REFERENCES users(id),
        post_id INTEGER NOT NULL REFERENCES community_posts(id),
        type TEXT NOT NULL,
        created_at TIMESTAMP NOT NULL DEFAULT NOW(),
        PRIMARY KEY (user_id, post_id, type)
      )
    `;
    
    await client`
      CREATE TABLE IF NOT EXISTS community_comment_interactions (
        user_id VARCHAR(255) NOT NULL REFERENCES users(id),
        comment_id INTEGER NOT NULL REFERENCES community_comments(id),
        type TEXT NOT NULL,
        created_at TIMESTAMP NOT NULL DEFAULT NOW(),
        PRIMARY KEY (user_id, comment_id, type)
      )
    `;
    
    // Insert initial categories
    await client`
      INSERT INTO categories (name, description, icon, color)
      VALUES 
        ('Languages', 'Learn new languages and improve your communication skills', 'language', 'primary'),
        ('Programming', 'Master coding and software development', 'code', 'secondary'),
        ('Arts & Design', 'Explore your creativity through art and design', 'brush', 'accent'),
        ('Science', 'Discover the wonders of scientific knowledge', 'science', 'rose')
      ON CONFLICT (name) DO NOTHING
    `;
    
    console.log("Database schema created and initialized successfully!");
  } catch (error) {
    console.error("Failed to push schema to database:", error);
    process.exit(1);
  } finally {
    await client.end();
  }
};

runMigration().catch(console.error);