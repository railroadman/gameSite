import { Client } from "pg";
import { config } from "dotenv";

config({ path: ".env.local" });

async function test() {
  if (!process.env.DATABASE_URL) {
    console.error("DATABASE_URL is not defined in .env.local");
    process.exit(1);
  }

  console.log("Connecting to PostgreSQL...");
  
  const client = new Client({ connectionString: process.env.DATABASE_URL });
  try {
    await client.connect();
    console.log("Connected to database");

    // Test query
    const res = await client.query("SELECT 1 as test");
    console.log("Basic query result:", res.rows[0]);

    // Check if baskets table exists
    const tables = await client.query(`
      SELECT table_name 
      FROM information_schema.tables 
      WHERE table_schema = 'public' 
      AND table_name IN ('baskets', 'basket_items', 'orders', 'games', 'users')
    `);
    console.log("Existing tables:");
    tables.rows.forEach(row => console.log("  -", row.table_name));

    // Check baskets structure
    try {
      const baskets = await client.query("SELECT COUNT(*) as count FROM baskets");
      console.log("Baskets table count:", baskets.rows[0].count);
    } catch (err) {
      console.log("Baskets table query failed:", err.message);
    }

    // Check games table (needed for foreign key)
    try {
      const games = await client.query("SELECT id, title FROM games LIMIT 5");
      console.log("Sample games:", games.rows);
    } catch (err) {
      console.log("Games table query failed:", err.message);
    }

    await client.end();
    console.log("Test completed");
  } catch (error) {
    console.error("Error:", error.message);
    process.exit(1);
  }
}

test().catch(console.error);