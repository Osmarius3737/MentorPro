import postgres from 'postgres';

// Check if DATABASE_URL is available
if (!process.env.DATABASE_URL) {
  console.error("Error: DATABASE_URL environment variable is not set");
  process.exit(1);
}

const url = process.env.DATABASE_URL;
console.log(`Connecting to database with URL: ${url.substring(0, 12)}...`);

try {
  // Create postgres connection
  const sql = postgres(url, { max: 1 });
  
  // Test the connection
  sql`SELECT 1 + 1 AS result`.then(result => {
    console.log("Database connection successful!");
    console.log("Result:", result);
    process.exit(0);
  }).catch(err => {
    console.error("Error executing query:", err);
    process.exit(1);
  });
} catch (error) {
  console.error("Failed to connect to database:", error);
  process.exit(1);
}