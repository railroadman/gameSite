import { Client } from "pg";
import { config } from "dotenv";

config({ path: ".env.local" });

async function addBasketTables() {
  if (!process.env.DATABASE_URL) {
    console.error("DATABASE_URL is not defined in .env.local");
    process.exit(1);
  }
  
  console.log("Connecting to PostgreSQL...");
  
  const client = new Client({ connectionString: process.env.DATABASE_URL });
  try {
    await client.connect();
    console.log("Connected to gamestore database");
    
    // Create baskets table
    await client.query(`
      CREATE TABLE IF NOT EXISTS baskets (
        id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
        user_id TEXT REFERENCES users(id) ON DELETE CASCADE,
        basket_id TEXT UNIQUE,
        status TEXT NOT NULL DEFAULT 'active',
        created_at TIMESTAMP DEFAULT NOW(),
        updated_at TIMESTAMP DEFAULT NOW(),
        CONSTRAINT check_basket_identifier CHECK (
          (user_id IS NOT NULL AND basket_id IS NULL) OR
          (user_id IS NULL AND basket_id IS NOT NULL)
        )
      )
    `);
    
    console.log("Table baskets created or already exists");
    
    // Create basket_items table
    await client.query(`
      CREATE TABLE IF NOT EXISTS basket_items (
        id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
        basket_id UUID NOT NULL REFERENCES baskets(id) ON DELETE CASCADE,
        game_id TEXT NOT NULL REFERENCES games(id) ON DELETE CASCADE,
        quantity INTEGER NOT NULL CHECK (quantity > 0 AND quantity <= 1000),
        added_at TIMESTAMP DEFAULT NOW(),
        updated_at TIMESTAMP DEFAULT NOW(),
        UNIQUE(basket_id, game_id)
      )
    `);
    
    console.log("Table basket_items created or already exists");
    
    // Create orders table
    await client.query(`
      CREATE TABLE IF NOT EXISTS orders (
        id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
        user_id TEXT REFERENCES users(id) ON DELETE SET NULL,
        basket_id UUID REFERENCES baskets(id),
        total_amount DECIMAL(10,2) NOT NULL,
        status TEXT NOT NULL DEFAULT 'pending',
        created_at TIMESTAMP DEFAULT NOW()
      )
    `);
    
    console.log("Table orders created or already exists");
    
    // Create indexes
    await client.query(`
      CREATE INDEX IF NOT EXISTS idx_baskets_user_id ON baskets(user_id) WHERE user_id IS NOT NULL;
      CREATE INDEX IF NOT EXISTS idx_baskets_basket_id ON baskets(basket_id) WHERE basket_id IS NOT NULL;
      CREATE INDEX IF NOT EXISTS idx_baskets_status ON baskets(status);
      CREATE INDEX IF NOT EXISTS idx_basket_items_basket_id ON basket_items(basket_id);
      CREATE INDEX IF NOT EXISTS idx_basket_items_game_id ON basket_items(game_id);
      CREATE INDEX IF NOT EXISTS idx_orders_user_id ON orders(user_id);
      CREATE INDEX IF NOT EXISTS idx_orders_status ON orders(status);
    `);

    // Create wishlist table
    await client.query(`
      CREATE TABLE IF NOT EXISTS wishlist_items (
        user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
        game_id TEXT NOT NULL REFERENCES games(id) ON DELETE CASCADE,
        added_at TIMESTAMP DEFAULT NOW(),
        PRIMARY KEY (user_id, game_id)
      )
    `);

    await client.query(`
      CREATE INDEX IF NOT EXISTS idx_wishlist_user_id ON wishlist_items(user_id);
      CREATE INDEX IF NOT EXISTS idx_wishlist_added_at ON wishlist_items(added_at);
    `);

    await client.query(`
      CREATE TABLE IF NOT EXISTS library_game_stats (
        user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
        game_id TEXT NOT NULL REFERENCES games(id) ON DELETE CASCADE,
        is_installed BOOLEAN NOT NULL DEFAULT false,
        playtime_minutes INTEGER NOT NULL DEFAULT 0 CHECK (playtime_minutes >= 0),
        last_played_at TIMESTAMP,
        updated_at TIMESTAMP DEFAULT NOW(),
        PRIMARY KEY (user_id, game_id)
      )
    `);

    await client.query(`
      CREATE INDEX IF NOT EXISTS idx_library_stats_user_id ON library_game_stats(user_id);
      CREATE INDEX IF NOT EXISTS idx_library_stats_installed ON library_game_stats(user_id, is_installed);
      CREATE INDEX IF NOT EXISTS idx_library_stats_last_played ON library_game_stats(user_id, last_played_at DESC);
    `);
    
    console.log("Indexes created or already exist");
    
    console.log("Basket tables initialization completed");
  } catch (error) {
    console.error("Error creating basket tables:", error.message);
    process.exit(1);
  } finally {
    await client.end();
  }
}

addBasketTables().catch(console.error);
