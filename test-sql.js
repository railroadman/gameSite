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

    const basketId = 'test-basket-' + Date.now();
    console.log('Testing with basketId:', basketId);

    // 1. Insert anonymous basket
    console.log('1. Inserting anonymous basket...');
    const insertResult = await client.query(`
      INSERT INTO baskets (basket_id, status)
      VALUES ($1, 'active')
      RETURNING *
    `, [basketId]);
    console.log('Insert successful:', insertResult.rows[0]);

    // 2. Select the basket
    console.log('2. Selecting basket...');
    const selectResult = await client.query(
      `SELECT * FROM baskets WHERE basket_id = $1 AND status = 'active'`,
      [basketId]
    );
    console.log('Select successful:', selectResult.rows[0]);

    // 3. Insert basket item (game_id = '1' which exists)
    console.log('3. Inserting basket item...');
    const itemInsert = await client.query(`
      INSERT INTO basket_items (basket_id, game_id, quantity)
      VALUES ($1, $2, $3)
      RETURNING *
    `, [insertResult.rows[0].id, '1', 1]);
    console.log('Item insert successful:', itemInsert.rows[0]);

    // 4. Join query (like getBasketWithItems)
    console.log('4. Running join query...');
    const joinResult = await client.query(`
      SELECT 
        bi.*,
        g.title as game_title,
        g.price as game_price,
        g.discount as game_discount,
        g.image_url as game_image_url
      FROM basket_items bi
      JOIN games g ON bi.game_id = g.id
      WHERE bi.basket_id = $1
      ORDER BY bi.added_at DESC
    `, [insertResult.rows[0].id]);
    console.log('Join query successful, rows:', joinResult.rows.length);

    // 5. Clean up
    console.log('5. Cleaning up test data...');
    await client.query('DELETE FROM basket_items WHERE basket_id = $1', [insertResult.rows[0].id]);
    await client.query('DELETE FROM baskets WHERE id = $1', [insertResult.rows[0].id]);
    console.log('Cleanup complete');

    await client.end();
    console.log('All SQL tests passed!');
  } catch (error) {
    console.error('Test failed:', error.message);
    console.error('Error stack:', error.stack);
    process.exit(1);
  }
}

test().catch(console.error);