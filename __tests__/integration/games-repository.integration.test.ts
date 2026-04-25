import * as gamesRepo from '@/lib/games-repository'
import { setupTestDB, clearTestDB, seedTestDB } from '../db-utils'
import { GameGenre, GamePlatform } from '@/types/game'

describe('Games Repository - Integration Tests', () => {
  beforeAll(async () => {
    await setupTestDB()
  })

  afterAll(async () => {
    await clearTestDB()
  })

  beforeEach(async () => {
    await clearTestDB()
    await seedTestDB()
  })

  describe('getAllGames', () => {
    it('should return all games ordered by release date descending', async () => {
      const games = await gamesRepo.getAllGames()

      expect(games).toHaveLength(3)
      expect(games[0].id).toBe('test-1')
      expect(games[1].id).toBe('test-3')
      expect(games[2].id).toBe('test-2')
      expect(games[0].title).toBe('Test Game 1')
      expect(games[0].price).toBe(59.99)
      expect(games[0].discount).toBe(20)
      expect(games[0].ratingScore).toBe(4.5)
      expect(games[0].reviewCount).toBe(1000)
      expect(games[0].isNew).toBe(true)
      expect(games[0].isTopSeller).toBe(true)
      expect(games[0].isOnSale).toBe(true)
    })
  })

  describe('getGameById', () => {
    it('should return game when found', async () => {
      const game = await gamesRepo.getGameById('test-1')

      expect(game).not.toBeNull()
      expect(game!.id).toBe('test-1')
      expect(game!.title).toBe('Test Game 1')
      expect(game!.developer).toBe('Test Developer 1')
      expect(game!.genres).toEqual(['Action', 'RPG'])
      expect(game!.platforms).toEqual(['PC', 'PlayStation 5'])
    })

    it('should return null when game not found', async () => {
      const game = await gamesRepo.getGameById('non-existent-id')
      expect(game).toBeNull()
    })
  })

  describe('getNewGames', () => {
    it('should return only new games ordered by release date', async () => {
      const newGames = await gamesRepo.getNewGames()

      expect(newGames).toHaveLength(2)
      expect(newGames[0].id).toBe('test-1')
      expect(newGames[1].id).toBe('test-3')
      expect(newGames.every(game => game.isNew)).toBe(true)
    })
  })

  describe('getTopSellers', () => {
    it('should return top sellers ordered by rating score', async () => {
      const topSellers = await gamesRepo.getTopSellers()

      expect(topSellers).toHaveLength(2)
      expect(topSellers[0].id).toBe('test-3')
      expect(topSellers[1].id).toBe('test-1')
      expect(topSellers.every(game => game.isTopSeller)).toBe(true)
      expect(topSellers[0].ratingScore).toBeGreaterThanOrEqual(topSellers[1].ratingScore)
    })
  })

  describe('getOnSaleGames', () => {
    it('should return on sale games ordered by discount', async () => {
      const saleGames = await gamesRepo.getOnSaleGames()

      expect(saleGames).toHaveLength(2)
      expect(saleGames[0].id).toBe('test-3')
      expect(saleGames[1].id).toBe('test-1')
      expect(saleGames.every(game => game.isOnSale)).toBe(true)
      expect(saleGames[0].discount).toBe(30)
      expect(saleGames[1].discount).toBe(20)
    })
  })

  describe('searchGames', () => {
    it('should search games by title', async () => {
      const results = await gamesRepo.searchGames('Cyberpunk')

      expect(results).toHaveLength(1)
      expect(results[0].id).toBe('test-3')
      expect(results[0].title).toBe('Cyberpunk Test')
    })

    it('should search games by developer', async () => {
      const results = await gamesRepo.searchGames('CD Test')

      expect(results).toHaveLength(1)
      expect(results[0].developer).toBe('CD Test')
    })

    it('should search games by genre', async () => {
      const results = await gamesRepo.searchGames('Action')

      expect(results).toHaveLength(2)
      expect(results.map(g => g.id)).toEqual(expect.arrayContaining(['test-1', 'test-3']))
    })

    it('should search games by tag', async () => {
      const results = await gamesRepo.searchGames('futuristic')

      expect(results).toHaveLength(1)
      expect(results[0].tags).toContain('futuristic')
    })

    it('should return empty array for non-matching query', async () => {
      const results = await gamesRepo.searchGames('nonexistent')

      expect(results).toEqual([])
    })

    it('should return empty array for empty query', async () => {
      const results = await gamesRepo.searchGames('   ')
      expect(results).toEqual([])
    })
  })

  describe('getGamesWithFilters', () => {
    it('should filter by genres', async () => {
      const filters = {
        genres: ['Action'] as GameGenre[],
        platforms: [] as GamePlatform[],
        minPrice: 0,
        maxPrice: 100,
        minRating: 0,
        onSale: false,
        isNew: false,
      }
      const results = await gamesRepo.getGamesWithFilters(filters, 'newest')

      expect(results).toHaveLength(2)
      expect(results.map(g => g.id)).toEqual(expect.arrayContaining(['test-1', 'test-3']))
      expect(results.every(game => game.genres.includes('Action'))).toBe(true)
    })

    it('should filter by platforms', async () => {
      const filters = {
        genres: [] as GameGenre[],
        platforms: ['Mac'] as GamePlatform[],
        minPrice: 0,
        maxPrice: 100,
        minRating: 0,
        onSale: false,
        isNew: false,
      }
      const results = await gamesRepo.getGamesWithFilters(filters, 'newest')

      expect(results).toHaveLength(1)
      expect(results[0].id).toBe('test-2')
      expect(results[0].platforms).toContain('Mac')
    })

    it('should filter by price range', async () => {
      const filters = {
        genres: [],
        platforms: [],
        minPrice: 40,
        maxPrice: 60,
        minRating: 0,
        onSale: false,
        isNew: false,
      }
      const results = await gamesRepo.getGamesWithFilters(filters, 'newest')

      expect(results).toHaveLength(1)
      expect(results.map(g => g.id)).toEqual(expect.arrayContaining(['test-1']))
      expect(results.every(game => {
        const finalPrice = game.price * (1 - game.discount / 100)
        return finalPrice >= 40 && finalPrice <= 60
      })).toBe(true)
    })

    it('should filter by rating', async () => {
      const filters = {
        genres: [],
        platforms: [],
        minPrice: 0,
        maxPrice: 100,
        minRating: 4.5,
        onSale: false,
        isNew: false,
      }
      const results = await gamesRepo.getGamesWithFilters(filters, 'newest')

      expect(results).toHaveLength(2)
      expect(results.map(g => g.id)).toEqual(expect.arrayContaining(['test-1', 'test-3']))
      expect(results.every(game => game.ratingScore >= 4.5)).toBe(true)
    })

    it('should filter by sale status', async () => {
      const filters = {
        genres: [],
        platforms: [],
        minPrice: 0,
        maxPrice: 100,
        minRating: 0,
        onSale: true,
        isNew: false,
      }
      const results = await gamesRepo.getGamesWithFilters(filters, 'newest')

      expect(results).toHaveLength(2)
      expect(results.map(g => g.id)).toEqual(expect.arrayContaining(['test-1', 'test-3']))
      expect(results.every(game => game.isOnSale)).toBe(true)
    })

    it('should filter by new status', async () => {
      const filters = {
        genres: [],
        platforms: [],
        minPrice: 0,
        maxPrice: 100,
        minRating: 0,
        onSale: false,
        isNew: true,
      }
      const results = await gamesRepo.getGamesWithFilters(filters, 'newest')

      expect(results).toHaveLength(2)
      expect(results.map(g => g.id)).toEqual(expect.arrayContaining(['test-1', 'test-3']))
      expect(results.every(game => game.isNew)).toBe(true)
    })

    it('should combine multiple filters', async () => {
      const filters = {
        genres: ['Action'] as GameGenre[],
        platforms: ['PC'] as GamePlatform[],
        minPrice: 40,
        maxPrice: 60,
        minRating: 4.5,
        onSale: true,
        isNew: true,
      }
      const results = await gamesRepo.getGamesWithFilters(filters, 'newest')

      expect(results).toHaveLength(1)
      expect(results.map(g => g.id)).toEqual(expect.arrayContaining(['test-1']))
    })

    it('should apply sorting by price low to high', async () => {
      const filters = {
        genres: [],
        platforms: [],
        minPrice: 0,
        maxPrice: 100,
        minRating: 0,
        onSale: false,
        isNew: false,
      }
      const results = await gamesRepo.getGamesWithFilters(filters, 'price-low')

      expect(results).toHaveLength(3)
      const finalPrices = results.map(game => game.price * (1 - game.discount / 100))
      for (let i = 0; i < finalPrices.length - 1; i++) {
        expect(finalPrices[i]).toBeLessThanOrEqual(finalPrices[i + 1])
      }
    })

    it('should apply sorting by price high to low', async () => {
      const filters = {
        genres: [],
        platforms: [],
        minPrice: 0,
        maxPrice: 100,
        minRating: 0,
        onSale: false,
        isNew: false,
      }
      const results = await gamesRepo.getGamesWithFilters(filters, 'price-high')

      expect(results).toHaveLength(3)
      const finalPrices = results.map(game => game.price * (1 - game.discount / 100))
      for (let i = 0; i < finalPrices.length - 1; i++) {
        expect(finalPrices[i]).toBeGreaterThanOrEqual(finalPrices[i + 1])
      }
    })

    it('should apply sorting by rating', async () => {
      const filters = {
        genres: [],
        platforms: [],
        minPrice: 0,
        maxPrice: 100,
        minRating: 0,
        onSale: false,
        isNew: false,
      }
      const results = await gamesRepo.getGamesWithFilters(filters, 'rating')

      expect(results).toHaveLength(3)
      for (let i = 0; i < results.length - 1; i++) {
        expect(results[i].ratingScore).toBeGreaterThanOrEqual(results[i + 1].ratingScore)
      }
    })

    it('should apply sorting by popularity (review count)', async () => {
      const filters = {
        genres: [],
        platforms: [],
        minPrice: 0,
        maxPrice: 100,
        minRating: 0,
        onSale: false,
        isNew: false,
      }
      const results = await gamesRepo.getGamesWithFilters(filters, 'popular')

      expect(results).toHaveLength(3)
      for (let i = 0; i < results.length - 1; i++) {
        expect(results[i].reviewCount).toBeGreaterThanOrEqual(results[i + 1].reviewCount)
      }
    })

    it('should return empty array when no matches', async () => {
      const filters = {
        genres: ['NonExistentGenre'] as unknown as GameGenre[],
        platforms: [] as GamePlatform[],
        minPrice: 0,
        maxPrice: 100,
        minRating: 0,
        onSale: false,
        isNew: false,
      }
      const results = await gamesRepo.getGamesWithFilters(filters, 'newest')

      expect(results).toEqual([])
    })
  })
})
