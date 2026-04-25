import { Client } from "pg";
import { config } from "dotenv";
config({ path: ".env.local" });

async function main() {
  const client = new Client({ connectionString: process.env.DATABASE_URL });
  await client.connect();
  const result = await client.query('SELECT id, title FROM games LIMIT 5');
  console.log('Games:', result.rows);
  await client.end();
}
main().catch(console.error);