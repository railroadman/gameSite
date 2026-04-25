import pool from './db'
import { Game } from '@/types/game'
import { WishlistItem } from '@/types/wishlist'

function mapGameRow(row: any): Game {
  return {
    id: row.id,
    title: row.title,
    description: row.description,
    shortDescription: row.shortDescription,
    developer: row.developer,
    publisher: row.publisher,
    releaseDate: row.releaseDate,
    genres: row.genres,
    platforms: row.platforms,
    rating: row.rating,
    price: parseFloat(row.price),
    discount: parseInt(row.discount, 10),
    ratingScore: parseFloat(row.ratingScore),
    reviewCount: parseInt(row.reviewCount, 10),
    tags: row.tags,
    features: row.features,
    imageUrl: row.imageUrl,
    screenshots: row.screenshots,
    isNew: row.isNew,
    isTopSeller: row.isTopSeller,
    isOnSale: row.isOnSale,
  }
}

function mapWishlistRow(row: any): WishlistItem {
  return {
    userId: row.user_id,
    gameId: row.game_id,
    addedAt: row.added_at,
    game: mapGameRow(row),
  }
}

async function ensureWishlistSchema(): Promise<void> {
  await pool.query(`
    CREATE TABLE IF NOT EXISTS wishlist_items (
      user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
      game_id TEXT NOT NULL REFERENCES games(id) ON DELETE CASCADE,
      added_at TIMESTAMP DEFAULT NOW(),
      PRIMARY KEY (user_id, game_id)
    )
  `)

  await pool.query(`
    CREATE INDEX IF NOT EXISTS idx_wishlist_user_id ON wishlist_items(user_id)
  `)
}

export async function getWishlistByUserId(userId: string): Promise<WishlistItem[]> {
  await ensureWishlistSchema()

  const result = await pool.query(
    `
    SELECT
      wi.user_id,
      wi.game_id,
      wi.added_at,
      g.id,
      g.title,
      g.description,
      g.short_description as "shortDescription",
      g.developer,
      g.publisher,
      g.release_date as "releaseDate",
      g.genres,
      g.platforms,
      g.rating,
      g.price,
      g.discount,
      g.rating_score as "ratingScore",
      g.review_count as "reviewCount",
      g.tags,
      g.features,
      g.image_url as "imageUrl",
      g.screenshots,
      g.is_new as "isNew",
      g.is_top_seller as "isTopSeller",
      g.is_on_sale as "isOnSale"
    FROM wishlist_items wi
    JOIN games g ON g.id = wi.game_id
    WHERE wi.user_id = $1
    ORDER BY wi.added_at DESC
    `,
    [userId]
  )

  return result.rows.map(mapWishlistRow)
}

export async function addGameToWishlist(userId: string, gameId: string): Promise<void> {
  await ensureWishlistSchema()

  const gameExists = await pool.query('SELECT id FROM games WHERE id = $1', [gameId])
  if (gameExists.rows.length === 0) {
    throw new Error('Game not found')
  }

  await pool.query(
    `
    INSERT INTO wishlist_items (user_id, game_id)
    VALUES ($1, $2)
    ON CONFLICT (user_id, game_id) DO NOTHING
    `,
    [userId, gameId]
  )
}

export async function removeGameFromWishlist(userId: string, gameId: string): Promise<boolean> {
  await ensureWishlistSchema()

  const result = await pool.query(
    'DELETE FROM wishlist_items WHERE user_id = $1 AND game_id = $2',
    [userId, gameId]
  )

  return (result.rowCount || 0) > 0
}

export async function isGameInWishlist(userId: string, gameId: string): Promise<boolean> {
  await ensureWishlistSchema()

  const result = await pool.query(
    'SELECT 1 FROM wishlist_items WHERE user_id = $1 AND game_id = $2 LIMIT 1',
    [userId, gameId]
  )

  return result.rows.length > 0
}
