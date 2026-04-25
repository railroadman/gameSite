import { Client } from "pg";
import { config } from "dotenv";

config({ path: ".env.local" });

async function test() {
  const client = new Client({ connectionString: process.env.DATABASE_URL });
  try {
    await client.connect();
    // Check user baskets
    const userId = 'eba6fb03-af72-4848-907f-e9b067d4dc5f';
    const baskets = await client.query('SELECT * FROM baskets WHERE user_id = $1', [userId]);
    console.log('Baskets for user:', baskets.rows);
    
    // Check all baskets
    const allBaskets = await client.query('SELECT id, user_id, basket_id, status FROM baskets');
    console.log('All baskets:', allBaskets.rows);
    
    await client.end();
  } catch (error) {
    console.error('Error:', error.message);
  }
}

test().catch(console.error);