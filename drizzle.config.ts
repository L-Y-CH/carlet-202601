import { defineConfig } from "drizzle-kit";
import { config } from "dotenv";

// Load environment variables
config();

export default defineConfig({
  schema: "./src/db/schema.ts",
  out: "./script/drizzle",
  dialect: "postgresql",
  dbCredentials: {
    url: process.env.DB_URL!,
  },
  verbose: true,
  strict: true,
});
