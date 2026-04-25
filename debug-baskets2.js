import { Client } from "pg";
import { config } from "dotenv";
config({ path: ".env.local" });

async function main() {
  const client = new Client({ connectionString: process.env.DATABASE_URL });
  await client.connect();
  
  console.log('All baskets:');
  const res = await client.query('SELECT id, basket_id, user_id, status, created_at FROM baskets ORDER BY created_at DESC');
  console.log(res.rows);
  
  console.log('\nBasket items:');
  const items = await client.query('SELECT id, basket_id, game_id, quantity FROM basket_items');
  console.log(items.rows);
  
  await client.end();
}
main().catch(console.error);