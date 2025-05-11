import { drizzle } from "drizzle-orm/postgres-js";
import postgres from "postgres";
import * as schema from "@shared/schema";
import { PostgresJsDatabase } from "drizzle-orm/postgres-js";

// Validate database URL
const connectionString = process.env.DATABASE_URL;
if (!connectionString) {
  console.error("DATABASE_URL environment variable is not set");
  throw new Error("DATABASE_URL environment variable is not set");
}

// For debugging purposes
console.log(`Connecting to database with URL format: ${connectionString.substring(0, 20)}...`);

let client;
let db: PostgresJsDatabase<typeof schema>;

try {
  // Create postgres connection
  client = postgres(connectionString, { max: 1 });
  
  // Create drizzle database instance
  db = drizzle(client, { schema });
  
  console.log("Database connection established successfully");
} catch (error) {
  console.error("Failed to connect to database:", error);
  throw error;
}

export { client, db };