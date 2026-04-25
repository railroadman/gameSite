import { Client } from "pg";
import { config } from "dotenv";

config({ path: ".env.local" });

async function test() {
  const client = new Client({ connectionString: process.env.DATABASE_URL });
  try {
    await client.connect();
    const userId = 'eba6fb03-af72-4848-907f-e9b067d4dc5f';
    
    // Try to insert basket with user_id
    console.log('Inserting basket for user:', userId);
    const insertResult = await client.query(`
      INSERT INTO baskets (user_id, status)
      VALUES ($1, 'active')
      RETURNING *
    `, [userId]);
    console.log('Insert successful:', insertResult.rows[0]);
    
    // Clean up
    await client.query('DELETE FROM baskets WHERE id = $1', [insertResult.rows[0].id]);
    console.log('Cleaned up');
    
    await client.end();
  } catch (error) {
    console.error('Error:', error.message);
    console.error('Full error:', error);
  }
}

test().catch(console.error);