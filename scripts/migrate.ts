import { drizzle } from "drizzle-orm/postgres-js";
import { migrate } from "drizzle-orm/postgres-js/migrator";
import postgres from "postgres";
import * as schema from "../shared/schema";

// Check if DATABASE_URL is available
if (!process.env.DATABASE_URL) {
  console.error("Error: DATABASE_URL environment variable is not set");
  process.exit(1);
}

// Create postgres connection for migrations
const migrationClient = postgres(process.env.DATABASE_URL, { max: 1 });
const db = drizzle(migrationClient, { schema });

// Run migrations
console.log("Running database migrations...");

migrate(db, { migrationsFolder: "drizzle" })
  .then(() => {
    console.log("Migrations completed successfully!");
    process.exit(0);
  })
  .catch((err) => {
    console.error("Error during migration:", err);
    process.exit(1);
  });