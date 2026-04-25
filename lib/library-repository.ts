import pool from '@/lib/db'
import { Game } from '@/types/game'

export interface LibraryGame {
  game: Game
  acquiredAt: Date
  isInstalled: boolean
  playtimeMinutes: number
  lastPlayedAt: Date | null
}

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

async function ensureLibraryStatsSchema(): Promise<void> {
  await pool.query(`
    CREATE TABLE IF NOT EXISTS library_game_stats (
      user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
      game_id TEXT NOT NULL REFERENCES games(id) ON DELETE CASCADE,
      is_installed BOOLEAN NOT NULL DEFAULT false,
      playtime_minutes INTEGER NOT NULL DEFAULT 0 CHECK (playtime_minutes >= 0),
      last_played_at TIMESTAMP,
      updated_at TIMESTAMP DEFAULT NOW(),
      PRIMARY KEY (user_id, game_id)
    )
  `)

  await pool.query(`
    CREATE INDEX IF NOT EXISTS idx_library_stats_user_id ON library_game_stats(user_id);
    CREATE INDEX IF NOT EXISTS idx_library_stats_installed ON library_game_stats(user_id, is_installed);
    CREATE INDEX IF NOT EXISTS idx_library_stats_last_played ON library_game_stats(user_id, last_played_at DESC);
  `)
}

export async function getUserLibraryGames(userId: string): Promise<LibraryGame[]> {
  await ensureLibraryStatsSchema()

  await pool.query(
    `
    INSERT INTO library_game_stats (user_id, game_id, is_installed, playtime_minutes)
    SELECT DISTINCT o.user_id, bi.game_id, false, 0
    FROM orders o
    JOIN baskets b ON b.id = o.basket_id
    JOIN basket_items bi ON bi.basket_id = b.id
    WHERE o.user_id = $1
      AND o.status IN ('pending', 'paid', 'completed')
    ON CONFLICT (user_id, game_id) DO NOTHING
    `,
    [userId]
  )

  const result = await pool.query(
    `
    SELECT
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
      g.is_on_sale as "isOnSale",
      MAX(o.created_at) as acquired_at,
      COALESCE(lgs.is_installed, false) as is_installed,
      COALESCE(lgs.playtime_minutes, 0) as playtime_minutes,
      lgs.last_played_at
    FROM orders o
    JOIN baskets b ON b.id = o.basket_id
    JOIN basket_items bi ON bi.basket_id = b.id
    JOIN games g ON g.id = bi.game_id
    LEFT JOIN library_game_stats lgs ON lgs.user_id = o.user_id AND lgs.game_id = g.id
    WHERE o.user_id = $1
      AND o.status IN ('pending', 'paid', 'completed')
    GROUP BY
      g.id,
      g.title,
      g.description,
      g.short_description,
      g.developer,
      g.publisher,
      g.release_date,
      g.genres,
      g.platforms,
      g.rating,
      g.price,
      g.discount,
      g.rating_score,
      g.review_count,
      g.tags,
      g.features,
      g.image_url,
      g.screenshots,
      g.is_new,
      g.is_top_seller,
      g.is_on_sale,
      lgs.is_installed,
      lgs.playtime_minutes,
      lgs.last_played_at
    ORDER BY acquired_at DESC
    `,
    [userId]
  )

  return result.rows.map((row) => ({
    game: mapGameRow(row),
    acquiredAt: row.acquired_at,
    isInstalled: row.is_installed,
    playtimeMinutes: row.playtime_minutes,
    lastPlayedAt: row.last_played_at,
  }))
}

interface UpdateLibraryStatsInput {
  isInstalled?: boolean
  playtimeMinutesDelta?: number
}

export async function updateLibraryGameStats(
  userId: string,
  gameId: string,
  input: UpdateLibraryStatsInput
): Promise<{ isInstalled: boolean; playtimeMinutes: number; lastPlayedAt: Date | null }> {
  await ensureLibraryStatsSchema()

  const ownershipResult = await pool.query(
    `
    SELECT 1
    FROM orders o
    JOIN baskets b ON b.id = o.basket_id
    JOIN basket_items bi ON bi.basket_id = b.id
    WHERE o.user_id = $1
      AND bi.game_id = $2
      AND o.status IN ('pending', 'paid', 'completed')
    LIMIT 1
    `,
    [userId, gameId]
  )

  if (ownershipResult.rows.length === 0) {
    throw new Error('Game is not in user library')
  }

  await pool.query(
    `
    INSERT INTO library_game_stats (user_id, game_id, is_installed, playtime_minutes)
    VALUES ($1, $2, false, 0)
    ON CONFLICT (user_id, game_id) DO NOTHING
    `,
    [userId, gameId]
  )

  const playtimeDelta = Number.isFinite(input.playtimeMinutesDelta) ? Math.trunc(input.playtimeMinutesDelta || 0) : 0
  const isInstalled = input.isInstalled

  const result = await pool.query(
    `
    UPDATE library_game_stats
    SET
      is_installed = COALESCE($3, is_installed),
      playtime_minutes = GREATEST(0, playtime_minutes + $4),
      last_played_at = CASE
        WHEN $4 > 0 THEN NOW()
        ELSE last_played_at
      END,
      updated_at = NOW()
    WHERE user_id = $1 AND game_id = $2
    RETURNING is_installed, playtime_minutes, last_played_at
    `,
    [userId, gameId, isInstalled ?? null, playtimeDelta]
  )

  return {
    isInstalled: result.rows[0].is_installed,
    playtimeMinutes: result.rows[0].playtime_minutes,
    lastPlayedAt: result.rows[0].last_played_at,
  }
}
