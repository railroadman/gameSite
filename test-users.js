import { Client } from "pg";
import { config } from "dotenv";

config({ path: ".env.local" });

async function test() {
  const client = new Client({ connectionString: process.env.DATABASE_URL });
  try {
    await client.connect();
    const users = await client.query('SELECT id, email FROM users LIMIT 10');
    console.log('Users:', users.rows);
    await client.end();
  } catch (error) {
    console.error('Error:', error.message);
  }
}

test().catch(console.error);