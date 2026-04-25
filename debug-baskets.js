import pool from './lib/db.js';
import { findOrCreateBasket } from './lib/baskets-repository.js';

async function main() {
  try {
    console.log('Testing findOrCreateBasket with anonymous basket...');
    // Generate a test basket ID
    const testBasketId = 'test-' + Date.now();
    console.log('Using basketId:', testBasketId);
    
    const basket = await findOrCreateBasket(undefined, testBasketId);
    console.log('Created basket:', basket);
    
    // Query all baskets
    const result = await pool.query('SELECT * FROM baskets');
    console.log('All baskets:', result.rows);
    
    // Query basket_items
    const itemsResult = await pool.query('SELECT * FROM basket_items');
    console.log('All basket_items:', itemsResult.rows);
    
  } catch (error) {
    console.error('Error:', error);
  } finally {
    await pool.end();
  }
}

main();