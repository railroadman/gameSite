import { Client } from "pg";
import { config } from "dotenv";

config({ path: ".env.local" });

const mainDbUrl = process.env.DATABASE_URL?.replace("/gamestore", "/postgres");

async function initDatabase() {
  if (!process.env.DATABASE_URL) {
    console.error("DATABASE_URL is not defined in .env.local");
    process.exit(1);
  }
  
  console.log("Connecting to PostgreSQL...");
  
  const client = new Client({ connectionString: mainDbUrl });
  try {
    await client.connect();
    console.log("Connected to PostgreSQL");
    
    const dbRes = await client.query(`
      SELECT 1 FROM pg_database WHERE datname = 'gamestore'
    `);
    
    if (dbRes.rowCount === 0) {
      console.log("Creating database gamestore...");
      await client.query("CREATE DATABASE gamestore");
      console.log("Database gamestore created");
    } else {
      console.log("Database gamestore already exists");
    }
  } catch (error) {
    console.error("Error creating database:", error.message);
    process.exit(1);
  } finally {
    await client.end();
  }
  
  const gameClient = new Client({ connectionString: process.env.DATABASE_URL });
  try {
    await gameClient.connect();
    console.log("Connected to gamestore database");
    
    await gameClient.query(`
      CREATE TABLE IF NOT EXISTS games (
        id TEXT PRIMARY KEY,
        title TEXT NOT NULL,
        description TEXT NOT NULL,
        short_description TEXT NOT NULL,
        developer TEXT NOT NULL,
        publisher TEXT NOT NULL,
        release_date DATE NOT NULL,
        genres TEXT[] NOT NULL,
        platforms TEXT[] NOT NULL,
        rating TEXT NOT NULL,
        price DECIMAL(10,2) NOT NULL,
        discount INTEGER NOT NULL DEFAULT 0,
        rating_score DECIMAL(3,1) NOT NULL,
        review_count INTEGER NOT NULL,
        tags TEXT[] NOT NULL,
        features TEXT[] NOT NULL,
        image_url TEXT NOT NULL,
        screenshots TEXT[] NOT NULL,
        is_new BOOLEAN NOT NULL DEFAULT false,
        is_top_seller BOOLEAN NOT NULL DEFAULT false,
        is_on_sale BOOLEAN NOT NULL DEFAULT false
      )
    `);
    
    console.log("Table games created or already exists");
	
	 await gameClient.query(`
      CREATE TABLE IF NOT EXISTS users (
        id TEXT PRIMARY KEY,
        email TEXT UNIQUE NOT NULL,
        name TEXT,
        image TEXT,
        provider TEXT NOT NULL,
        provider_id TEXT,
        password_hash TEXT,
        created_at TIMESTAMP DEFAULT NOW(),
        updated_at TIMESTAMP DEFAULT NOW()
      )
    `);
    
    console.log("Table users created or already exists");
    
    await gameClient.query(`
      CREATE INDEX IF NOT EXISTS idx_users_email ON users(email);
      CREATE INDEX IF NOT EXISTS idx_users_provider_id ON users(provider_id);
    `);
    
    console.log("User indexes created or already exist");
    
    await gameClient.query(`
      CREATE INDEX IF NOT EXISTS idx_games_title ON games(title);
      CREATE INDEX IF NOT EXISTS idx_games_genres ON games USING gin(genres);
      CREATE INDEX IF NOT EXISTS idx_games_platforms ON games USING gin(platforms);
      CREATE INDEX IF NOT EXISTS idx_games_is_new ON games(is_new) WHERE is_new = true;
      CREATE INDEX IF NOT EXISTS idx_games_is_top_seller ON games(is_top_seller) WHERE is_top_seller = true;
      CREATE INDEX IF NOT EXISTS idx_games_is_on_sale ON games(is_on_sale) WHERE is_on_sale = true;
    `);

    await gameClient.query(`
      CREATE TABLE IF NOT EXISTS wishlist_items (
        user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
        game_id TEXT NOT NULL REFERENCES games(id) ON DELETE CASCADE,
        added_at TIMESTAMP DEFAULT NOW(),
        PRIMARY KEY (user_id, game_id)
      )
    `);

    await gameClient.query(`
      CREATE INDEX IF NOT EXISTS idx_wishlist_user_id ON wishlist_items(user_id);
      CREATE INDEX IF NOT EXISTS idx_wishlist_added_at ON wishlist_items(added_at);
    `);

    await gameClient.query(`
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

    await gameClient.query(`
      CREATE INDEX IF NOT EXISTS idx_library_stats_user_id ON library_game_stats(user_id);
      CREATE INDEX IF NOT EXISTS idx_library_stats_installed ON library_game_stats(user_id, is_installed);
      CREATE INDEX IF NOT EXISTS idx_library_stats_last_played ON library_game_stats(user_id, last_played_at DESC);
    `);
    
    console.log("Indexes, wishlist tables, and library stats created or already exist");
  } catch (error) {
    console.error("Error creating table:", error.message);
    process.exit(1);
  } finally {
    await gameClient.end();
  }
  
  console.log("Database initialization completed");
}

initDatabase().catch(console.error);
