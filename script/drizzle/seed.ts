import { drizzle } from "drizzle-orm/node-postgres";
import { Pool } from "pg";
import { config } from "dotenv";
import { usersTable, bookingsTable } from "../../src/db/schema";

// Load environment variables
config();

// Create PostgreSQL connection
const pool = new Pool({
  connectionString: process.env.DB_URL,
});

const db = drizzle(pool);

async function seed() {
  try {
    await db.delete(bookingsTable);
    await db.delete(usersTable);

    const users = await db
      .insert(usersTable)
      .values([
        { name: "Alice", email: "alice@example.com" },
        { name: "Bob", email: "bob@example.com" },
        { name: "Charlie", email: "carol@example.com" },
        { name: "Dave", email: "dave@example.com" },
      ])
      .returning();

    console.log(`created users: ${users.length}`);
  } catch (error) {
    console.error(
      `seed failed with error: ${error instanceof Error ? error.message : String(error)}`,
    );
    process.exit(1);
  } finally {
    await pool.end();
  }
}

// Run the seed function
seed()
  .then(() => process.exit(0))
  .catch((error) => {
    console.error(error);
    process.exit(1);
  });
