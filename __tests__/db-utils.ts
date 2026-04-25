import { Client } from 'pg'
import dotenv from 'dotenv'

dotenv.config({ path: '.env.test' })

export async function connectToTestDB() {
  const client = new Client({ connectionString: process.env.DATABASE_URL })
  await client.connect()
  return client
}

export async function clearTestDB() {
  const client = await connectToTestDB()
  try {
    await client.query('TRUNCATE TABLE games RESTART IDENTITY')
  } finally {
    await client.end()
  }
}

export async function seedTestDB() {
  const client = await connectToTestDB()
  try {
    // Тестовые данные
    const testGames = [
      {
        id: 'test-1',
        title: 'Test Game 1',
        description: 'Test Description 1',
        shortDescription: 'Test Short 1',
        developer: 'Test Developer 1',
        publisher: 'Test Publisher 1',
        releaseDate: '2024-01-01',
        genres: ['Action', 'RPG'],
        platforms: ['PC', 'PlayStation 5'],
        rating: 'M',
        price: 59.99,
        discount: 20,
        ratingScore: 4.5,
        reviewCount: 1000,
        tags: ['test', 'action'],
        features: ['Single-player', 'Multiplayer'],
        imageUrl: 'https://example.com/test1.jpg',
        screenshots: ['https://example.com/screenshot1.jpg'],
        isNew: true,
        isTopSeller: true,
        isOnSale: true,
      },
      {
        id: 'test-2',
        title: 'Test Game 2',
        description: 'Test Description 2',
        shortDescription: 'Test Short 2',
        developer: 'Test Developer 2',
        publisher: 'Test Publisher 2',
        releaseDate: '2023-06-15',
        genres: ['Strategy', 'Simulation'],
        platforms: ['PC', 'Mac'],
        rating: 'E',
        price: 29.99,
        discount: 0,
        ratingScore: 4.2,
        reviewCount: 500,
        tags: ['strategy', 'simulation'],
        features: ['Single-player', 'Co-op'],
        imageUrl: 'https://example.com/test2.jpg',
        screenshots: ['https://example.com/screenshot2.jpg'],
        isNew: false,
        isTopSeller: false,
        isOnSale: false,
      },
      {
        id: 'test-3',
        title: 'Cyberpunk Test',
        description: 'Cyberpunk test description',
        shortDescription: 'Cyberpunk test',
        developer: 'CD Test',
        publisher: 'CD Test',
        releaseDate: '2023-12-10',
        genres: ['Action', 'Open World'],
        platforms: ['PC'],
        rating: 'M',
        price: 49.99,
        discount: 30,
        ratingScore: 4.7,
        reviewCount: 2000,
        tags: ['cyberpunk', 'futuristic'],
        features: ['Single-player', 'Open World'],
        imageUrl: 'https://example.com/cyberpunk.jpg',
        screenshots: ['https://example.com/cyberpunk1.jpg'],
        isNew: true,
        isTopSeller: true,
        isOnSale: true,
      },
    ]

    for (const game of testGames) {
      await client.query(
        `
        INSERT INTO games (
          id, title, description, short_description, developer, publisher,
          release_date, genres, platforms, rating, price, discount,
          rating_score, review_count, tags, features, image_url, screenshots,
          is_new, is_top_seller, is_on_sale
        ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, $14, $15, $16, $17, $18, $19, $20, $21)
        ON CONFLICT (id) DO NOTHING
        `,
        [
          game.id,
          game.title,
          game.description,
          game.shortDescription,
          game.developer,
          game.publisher,
          game.releaseDate,
          game.genres,
          game.platforms,
          game.rating,
          game.price,
          game.discount,
          game.ratingScore,
          game.reviewCount,
          game.tags,
          game.features,
          game.imageUrl,
          game.screenshots,
          game.isNew,
          game.isTopSeller,
          game.isOnSale,
        ]
      )
    }

    console.log('Test database seeded with', testGames.length, 'games')
  } finally {
    await client.end()
  }
}

export async function setupTestDB() {
  await clearTestDB()
  await seedTestDB()
}
