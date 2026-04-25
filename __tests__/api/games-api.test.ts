import { jest } from '@jest/globals'
import { GET as getAllGamesHandler } from '@/app/api/games/route'
import { GET as getGameByIdHandler } from '@/app/api/games/[id]/route'
import { GET as getNewGamesHandler } from '@/app/api/games/new/route'
import { GET as getTopGamesHandler } from '@/app/api/games/top/route'
import { GET as getSaleGamesHandler } from '@/app/api/games/sale/route'
import { GET as searchGamesHandler } from '@/app/api/games/search/route'
import * as gamesRepo from '@/lib/games-repository'
import { NextRequest } from 'next/server'


// Мокаем репозиторий
jest.mock('@/lib/games-repository')
const mockedGamesRepo = jest.mocked(gamesRepo)

describe('Games API Handlers', () => {
  beforeEach(() => {
    jest.clearAllMocks()
  })

  describe('GET /api/games', () => {
    it('should return all games when no filters', async () => {
      const mockGames = [
        { id: '1', title: 'Game 1', price: 59.99, discount: 20 },
        { id: '2', title: 'Game 2', price: 49.99, discount: 0 }
      ]
      mockedGamesRepo.getAllGames.mockResolvedValue(mockGames as any)

      const url = 'http://localhost/api/games'
      const request = new NextRequest(url)
      const response = await getAllGamesHandler(request)
      const data = await response.json()

      expect(response.status).toBe(200)
      expect(data).toEqual(mockGames)
      expect(mockedGamesRepo.getAllGames).toHaveBeenCalledTimes(1)
      expect(mockedGamesRepo.getGamesWithFilters).not.toHaveBeenCalled()
    })

    it('should apply filters when query parameters present', async () => {
      const mockGames = [{ id: '1', title: 'Action Game', genres: ['Action'] }]
      ;(mockedGamesRepo.getGamesWithFilters).mockResolvedValue(mockGames as any)

      const url = 'http://localhost/api/games?genres=Action&minPrice=0&maxPrice=100&sortBy=newest'
      const request = new NextRequest(url)
      const response = await getAllGamesHandler(request)
      const data = await response.json()

      expect(response.status).toBe(200)
      expect(data).toEqual(mockGames)
      expect(mockedGamesRepo.getGamesWithFilters).toHaveBeenCalledWith(
        {
          genres: ['Action'],
          platforms: [],
          minPrice: 0,
          maxPrice: 100,
          minRating: 0,
          onSale: false,
          isNew: false
        },
        'newest'
      )
    })

    it('should handle errors gracefully', async () => {
      ;(mockedGamesRepo.getAllGames).mockRejectedValue(new Error('DB error'))

      const url = 'http://localhost/api/games'
      const request = new NextRequest(url)
      const response = await getAllGamesHandler(request)
      const data = await response.json()

      expect(response.status).toBe(500)
      expect(data.error).toBe('Failed to fetch games')
    })
  })

  describe('GET /api/games/[id]', () => {
    it('should return game when found', async () => {
      const mockGame = { id: '123', title: 'Test Game' }
      ;(mockedGamesRepo.getGameById).mockResolvedValue(mockGame as any)

      const url = 'http://localhost/api/games/123'
      const request = new NextRequest(url)
      const params = Promise.resolve({ id: '123' })
      const response = await getGameByIdHandler(request, { params })
      const data = await response.json()

      expect(response.status).toBe(200)
      expect(data).toEqual(mockGame)
      expect(mockedGamesRepo.getGameById).toHaveBeenCalledWith('123')
    })

    it('should return 404 when game not found', async () => {
      ;(mockedGamesRepo.getGameById).mockResolvedValue(null)

      const url = 'http://localhost/api/games/999'
      const request = new NextRequest(url)
      const params = Promise.resolve({ id: '999' })
      const response = await getGameByIdHandler(request, { params })
      const data = await response.json()

      expect(response.status).toBe(404)
      expect(data.error).toBe('Game not found')
    })

    it('should handle errors gracefully', async () => {
      ;(mockedGamesRepo.getGameById).mockRejectedValue(new Error('DB error'))

      const url = 'http://localhost/api/games/123'
      const request = new NextRequest(url)
      const params = Promise.resolve({ id: '123' })
      const response = await getGameByIdHandler(request, { params })
      const data = await response.json()

      expect(response.status).toBe(500)
      expect(data.error).toBe('Failed to fetch game')
    })
  })

  describe('GET /api/games/new', () => {
    it('should return new games', async () => {
      const mockGames = [{ id: '1', title: 'New Game', isNew: true }]
      ;(mockedGamesRepo.getNewGames).mockResolvedValue(mockGames as any)

      const response = await getNewGamesHandler()
      const data = await response.json()

      expect(response.status).toBe(200)
      expect(data).toEqual(mockGames)
      expect(mockedGamesRepo.getNewGames).toHaveBeenCalledTimes(1)
    })

    it('should handle errors gracefully', async () => {
      ;(mockedGamesRepo.getNewGames).mockRejectedValue(new Error('DB error') as any)

      const response = await getNewGamesHandler()
      const data = await response.json()

      expect(response.status).toBe(500)
      expect(data.error).toBe('Failed to fetch new games')
    })
  })

  describe('GET /api/games/top', () => {
    it('should return top sellers', async () => {
      const mockGames = [{ id: '1', title: 'Top Game', isTopSeller: true }]
      ;(mockedGamesRepo.getTopSellers).mockResolvedValue(mockGames as any)

      const response = await getTopGamesHandler()
      const data = await response.json()

      expect(response.status).toBe(200)
      expect(data).toEqual(mockGames)
      expect(mockedGamesRepo.getTopSellers).toHaveBeenCalledTimes(1)
    })

    it('should handle errors gracefully', async () => {
      ;(mockedGamesRepo.getTopSellers).mockRejectedValue(new Error('DB error') as any)

      const response = await getTopGamesHandler()
      const data = await response.json()

      expect(response.status).toBe(500)
      expect(data.error).toBe('Failed to fetch top sellers')
    })
  })

  describe('GET /api/games/sale', () => {
    it('should return on sale games', async () => {
      const mockGames = [{ id: '1', title: 'Sale Game', isOnSale: true, discount: 50 }]
      ;(mockedGamesRepo.getOnSaleGames).mockResolvedValue(mockGames as any)

      const response = await getSaleGamesHandler()
      const data = await response.json()

      expect(response.status).toBe(200)
      expect(data).toEqual(mockGames)
      expect(mockedGamesRepo.getOnSaleGames).toHaveBeenCalledTimes(1)
    })

    it('should handle errors gracefully', async () => {
      ;(mockedGamesRepo.getOnSaleGames).mockRejectedValue(new Error('DB error'))

      const response = await getSaleGamesHandler()
      const data = await response.json()

      expect(response.status).toBe(500)
      expect(data.error).toBe('Failed to fetch on sale games')
    })
  })

  describe('GET /api/games/search', () => {
    it('should search games by query', async () => {
      const mockGames = [{ id: '1', title: 'Cyberpunk Game' }]
      ;(mockedGamesRepo.searchGames).mockResolvedValue(mockGames as any)

      const url = 'http://localhost/api/games/search?q=cyberpunk'
      const request = new NextRequest(url)
      const response = await searchGamesHandler(request)
      const data = await response.json()

      expect(response.status).toBe(200)
      expect(data).toEqual(mockGames)
      expect(mockedGamesRepo.searchGames).toHaveBeenCalledWith('cyberpunk')
    })

    it('should return empty array for empty query', async () => {
      const url = 'http://localhost/api/games/search?q='
      const request = new NextRequest(url)
      const response = await searchGamesHandler(request)
      const data = await response.json()

      expect(response.status).toBe(200)
      expect(data).toEqual([])
      // searchGames не вызывается для пустого запроса
      expect(mockedGamesRepo.searchGames).not.toHaveBeenCalled()
    })

    it('should handle errors gracefully', async () => {
      ;(mockedGamesRepo.searchGames).mockRejectedValue(new Error('DB error'))

      const url = 'http://localhost/api/games/search?q=test'
      const request = new NextRequest(url)
      const response = await searchGamesHandler(request)
      const data = await response.json()

      expect(response.status).toBe(500)
      expect(data.error).toBe('Failed to search games')
    })
  })
})