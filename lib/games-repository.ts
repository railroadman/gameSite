import pool from "./db";
import { Game, FilterOptions } from "@/types/game";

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
  };
}

export async function getAllGames(): Promise<Game[]> {
  const result = await pool.query(`
    SELECT 
      id, title, description, short_description as "shortDescription",
      developer, publisher, release_date as "releaseDate",
      genres, platforms, rating, price, discount,
      rating_score as "ratingScore", review_count as "reviewCount",
      tags, features, image_url as "imageUrl", screenshots,
      is_new as "isNew", is_top_seller as "isTopSeller", is_on_sale as "isOnSale"
    FROM games
    ORDER BY release_date DESC
  `);
  return result.rows.map(mapGameRow);
}

export async function getGameById(id: string): Promise<Game | null> {
  const result = await pool.query(
    `
    SELECT 
      id, title, description, short_description as "shortDescription",
      developer, publisher, release_date as "releaseDate",
      genres, platforms, rating, price, discount,
      rating_score as "ratingScore", review_count as "reviewCount",
      tags, features, image_url as "imageUrl", screenshots,
      is_new as "isNew", is_top_seller as "isTopSeller", is_on_sale as "isOnSale"
    FROM games
    WHERE id = $1
    `,
    [id]
  );
  return result.rows[0] ? mapGameRow(result.rows[0]) : null;
}

export async function getNewGames(): Promise<Game[]> {
  const result = await pool.query(
    `
    SELECT 
      id, title, description, short_description as "shortDescription",
      developer, publisher, release_date as "releaseDate",
      genres, platforms, rating, price, discount,
      rating_score as "ratingScore", review_count as "reviewCount",
      tags, features, image_url as "imageUrl", screenshots,
      is_new as "isNew", is_top_seller as "isTopSeller", is_on_sale as "isOnSale"
    FROM games
    WHERE is_new = true
    ORDER BY release_date DESC
    `
  );
  return result.rows.map(mapGameRow);
}

export async function getTopSellers(): Promise<Game[]> {
  const result = await pool.query(
    `
    SELECT 
      id, title, description, short_description as "shortDescription",
      developer, publisher, release_date as "releaseDate",
      genres, platforms, rating, price, discount,
      rating_score as "ratingScore", review_count as "reviewCount",
      tags, features, image_url as "imageUrl", screenshots,
      is_new as "isNew", is_top_seller as "isTopSeller", is_on_sale as "isOnSale"
    FROM games
    WHERE is_top_seller = true
    ORDER BY rating_score DESC
    `
  );
  return result.rows.map(mapGameRow);
}

export async function getOnSaleGames(): Promise<Game[]> {
  const result = await pool.query(
    `
    SELECT 
      id, title, description, short_description as "shortDescription",
      developer, publisher, release_date as "releaseDate",
      genres, platforms, rating, price, discount,
      rating_score as "ratingScore", review_count as "reviewCount",
      tags, features, image_url as "imageUrl", screenshots,
      is_new as "isNew", is_top_seller as "isTopSeller", is_on_sale as "isOnSale"
    FROM games
    WHERE is_on_sale = true
    ORDER BY discount DESC
    `
  );
  return result.rows.map(mapGameRow);
}

export async function searchGames(query: string): Promise<Game[]> {
  if (query.trim().length <= 1) {
    return [];
  }
  const searchTerm = `%${query.toLowerCase()}%`;
  const result = await pool.query(
    `
    SELECT 
      id, title, description, short_description as "shortDescription",
      developer, publisher, release_date as "releaseDate",
      genres, platforms, rating, price, discount,
      rating_score as "ratingScore", review_count as "reviewCount",
      tags, features, image_url as "imageUrl", screenshots,
      is_new as "isNew", is_top_seller as "isTopSeller", is_on_sale as "isOnSale"
    FROM games
    WHERE 
      LOWER(title) LIKE $1 OR
      LOWER(description) LIKE $1 OR
      LOWER(developer) LIKE $1 OR
      EXISTS (SELECT 1 FROM unnest(genres) AS genre WHERE LOWER(genre) LIKE $1) OR
      EXISTS (SELECT 1 FROM unnest(tags) AS tag WHERE LOWER(tag) LIKE $1)
    ORDER BY title
    `,
    [searchTerm]
  );
  return result.rows.map(mapGameRow);
}

export async function getGamesWithFilters(filters: FilterOptions, sortBy: string = "newest"): Promise<Game[]> {
  const whereConditions: string[] = [];
  const queryParams: any[] = [];
  let paramIndex = 1;

  if (filters.genres.length > 0) {
    whereConditions.push(`genres @> $${paramIndex}::text[]`);
    queryParams.push(filters.genres);
    paramIndex++;
  }

  if (filters.platforms.length > 0) {
    whereConditions.push(`platforms @> $${paramIndex}::text[]`);
    queryParams.push(filters.platforms);
    paramIndex++;
  }

  if (filters.minPrice > 0 || filters.maxPrice < 100) {
    whereConditions.push(`(price * (1 - discount / 100.0)) BETWEEN $${paramIndex} AND $${paramIndex + 1}`);
    queryParams.push(filters.minPrice, filters.maxPrice);
    paramIndex += 2;
  }

  if (filters.minRating > 0) {
    whereConditions.push(`rating_score >= $${paramIndex}`);
    queryParams.push(filters.minRating);
    paramIndex++;
  }

  if (filters.onSale) {
    whereConditions.push(`is_on_sale = true`);
  }

  if (filters.isNew) {
    whereConditions.push(`is_new = true`);
  }

  const whereClause = whereConditions.length > 0 ? `WHERE ${whereConditions.join(" AND ")}` : "";

  let orderClause = "ORDER BY ";
  switch (sortBy) {
    case "newest":
      orderClause += "release_date DESC";
      break;
    case "price-low":
      orderClause += "(price * (1 - discount / 100.0)) ASC";
      break;
    case "price-high":
      orderClause += "(price * (1 - discount / 100.0)) DESC";
      break;
    case "rating":
      orderClause += "rating_score DESC";
      break;
    case "popular":
      orderClause += "review_count DESC";
      break;
    default:
      orderClause += "release_date DESC";
  }

  const query = `
    SELECT 
      id, title, description, short_description as "shortDescription",
      developer, publisher, release_date as "releaseDate",
      genres, platforms, rating, price, discount,
      rating_score as "ratingScore", review_count as "reviewCount",
      tags, features, image_url as "imageUrl", screenshots,
      is_new as "isNew", is_top_seller as "isTopSeller", is_on_sale as "isOnSale"
    FROM games
    ${whereClause}
    ${orderClause}
  `;

  const result = await pool.query(query, queryParams);
  return result.rows.map(mapGameRow);
}
