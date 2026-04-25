import { jest } from '@jest/globals'
import { 
  GET as getBasketHandler,
  POST as postBasketHandler,
  PUT as putBasketHandler,
  DELETE as deleteBasketHandler
} from '@/app/api/basket/route'
import { POST as checkoutHandler } from '@/app/api/basket/checkout/route'
import * as basketsRepo from '@/lib/baskets-repository'
import { auth } from '@/lib/auth'
import { NextRequest } from 'next/server'

// Мокаем репозиторий
jest.mock('@/lib/baskets-repository')
const mockedBasketsRepo = jest.mocked(basketsRepo)

// Мокаем auth
jest.mock('@/lib/auth')
const mockedAuth = jest.mocked(auth)

describe('Basket API Handlers', () => {
  beforeEach(() => {
    jest.clearAllMocks()
  })

  describe('GET /api/basket', () => {
    it('should return basket for authenticated user', async () => {
      const mockBasketResponse: any = {
        basket: {
          id: 'basket-uuid-1',
          userId: 'user-123',
          basketId: null,
          status: 'active' as const,
          createdAt: new Date(),
          updatedAt: new Date(),
        },
        items: [],
        summary: {
          subtotal: 0,
          tax: 0,
          total: 0,
          totalItems: 0,
        },
      }

      const expectedBasketResponse = {
        basket: {
          id: 'basket-uuid-1',
          userId: 'user-123',
          basketId: null,
          status: 'active' as const,
          createdAt: mockBasketResponse.basket.createdAt.toISOString(),
          updatedAt: mockBasketResponse.basket.updatedAt.toISOString(),
        },
        items: [],
        summary: {
          subtotal: 0,
          tax: 0,
          total: 0,
          totalItems: 0,
        },
      }

      mockedAuth.mockResolvedValue({
        user: { id: 'user-123', email: 'test@example.com' },
        expires: new Date().toISOString(),
      } as any)

      mockedBasketsRepo.getBasketWithItems.mockResolvedValue(mockBasketResponse as any)

      const url = 'http://localhost/api/basket'
      const request = new NextRequest(url)
      const response = await getBasketHandler(request)
      const data = await response.json()

      expect(response.status).toBe(200)
      expect(data).toEqual(expectedBasketResponse)
      expect(mockedBasketsRepo.getBasketWithItems).toHaveBeenCalledWith('user-123', undefined)
    })

    it('should return basket for anonymous user with X-Basket-Id header', async () => {
      const mockBasketResponse: any = {
        basket: {
          id: 'basket-uuid-2',
          userId: null,
          basketId: 'anonymous-basket-123',
          status: 'active' as const,
          createdAt: new Date(),
          updatedAt: new Date(),
        },
        items: [],
        summary: {
          subtotal: 0,
          tax: 0,
          total: 0,
          totalItems: 0,
        },
      }

      const expectedBasketResponse = {
        basket: {
          id: 'basket-uuid-2',
          userId: null,
          basketId: 'anonymous-basket-123',
          status: 'active' as const,
          createdAt: mockBasketResponse.basket.createdAt.toISOString(),
          updatedAt: mockBasketResponse.basket.updatedAt.toISOString(),
        },
        items: [],
        summary: {
          subtotal: 0,
          tax: 0,
          total: 0,
          totalItems: 0,
        },
      }

      mockedAuth.mockResolvedValue(null)
      mockedBasketsRepo.getBasketWithItems.mockResolvedValue(mockBasketResponse as any)

      const url = 'http://localhost/api/basket'
      const headers = new Headers()
      headers.set('X-Basket-Id', 'anonymous-basket-123')
      const request = new NextRequest(url, { headers })
      const response = await getBasketHandler(request)
      const data = await response.json()

      expect(response.status).toBe(200)
      expect(data).toEqual(expectedBasketResponse)
      expect(mockedBasketsRepo.getBasketWithItems).toHaveBeenCalledWith(undefined, 'anonymous-basket-123')
    })

    it('should merge baskets when authenticated user has X-Basket-Id header', async () => {
      const mockUserBasket = {
        basket: {
          id: 'user-basket-uuid',
          userId: 'user-123',
          basketId: null,
          status: 'active' as const,
          createdAt: new Date().toISOString(),
          updatedAt: new Date().toISOString(),
        },
        items: [],
        summary: {
          subtotal: 0,
          tax: 0,
          total: 0,
          totalItems: 0,
        },
      }

      const mockAnonymousBasket = {
        basket: {
          id: 'anonymous-basket-uuid',
          userId: null,
          basketId: 'anonymous-basket-123',
          status: 'active' as const,
          createdAt: new Date().toISOString(),
          updatedAt: new Date().toISOString(),
        },
        items: [
          {
            id: 'item-1',
            basketId: 'anonymous-basket-uuid',
            gameId: 'game-1',
            quantity: 2,
            addedAt: new Date().toISOString(),
            updatedAt: new Date().toISOString(),
            game: {
              id: 'game-1',
              title: 'Game 1',
              price: 59.99,
              discount: 20,
              imageUrl: 'image1.jpg',
            },
          },
        ],
        summary: {
          subtotal: 95.99,
          tax: 9.60,
          total: 105.59,
          totalItems: 2,
        },
      }

      const mockMergedBasket = {
        basket: {
          id: 'user-basket-uuid',
          userId: 'user-123',
          basketId: null,
          status: 'active' as const,
          createdAt: new Date().toISOString(),
          updatedAt: new Date().toISOString(),
        },
        items: [
          {
            id: 'item-1',
            basketId: 'user-basket-uuid',
            gameId: 'game-1',
            quantity: 2,
            addedAt: new Date().toISOString(),
            updatedAt: new Date().toISOString(),
            game: {
              id: 'game-1',
              title: 'Game 1',
              price: 59.99,
              discount: 20,
              imageUrl: 'image1.jpg',
            },
          },
        ],
        summary: {
          subtotal: 95.99,
          tax: 9.60,
          total: 105.59,
          totalItems: 2,
        },
      }

      mockedAuth.mockResolvedValue({
        user: { id: 'user-123', email: 'test@example.com' },
        expires: new Date().toISOString(),
      } as any)

      // First call returns user basket
      mockedBasketsRepo.getBasketWithItems
        .mockResolvedValueOnce(mockUserBasket as any)
        // Second call returns anonymous basket
        .mockResolvedValueOnce(mockAnonymousBasket as any)
        // Third call returns merged basket
        .mockResolvedValueOnce(mockMergedBasket as any)

      const url = 'http://localhost/api/basket'
      const headers = new Headers()
      headers.set('X-Basket-Id', 'anonymous-basket-123')
      const request = new NextRequest(url, { headers })
      const response = await getBasketHandler(request)
      const data = await response.json()

      expect(response.status).toBe(200)
      expect(data).toEqual(mockMergedBasket)
      expect(mockedBasketsRepo.mergeBaskets).toHaveBeenCalledWith(
        'user-basket-uuid',
        'anonymous-basket-uuid'
      )
    })

    it('should handle errors gracefully', async () => {
      mockedAuth.mockResolvedValue({
        user: { id: 'user-123', email: 'test@example.com' },
        expires: new Date().toISOString(),
      } as any)

      mockedBasketsRepo.getBasketWithItems.mockRejectedValue(new Error('DB error'))

      const url = 'http://localhost/api/basket'
      const request = new NextRequest(url)
      const response = await getBasketHandler(request)
      const data = await response.json()

      expect(response.status).toBe(500)
      expect(data.error).toBe('Failed to fetch basket')
    })
  })

  describe('POST /api/basket', () => {
    it('should add item to basket for authenticated user', async () => {
      const mockBasketResponse: any = {
        basket: {
          id: 'basket-uuid-1',
          userId: 'user-123',
          basketId: null,
          status: 'active' as const,
          createdAt: new Date().toISOString(),
          updatedAt: new Date().toISOString(),
        },
        items: [
          {
            id: 'item-1',
            basketId: 'basket-uuid-1',
            gameId: 'game-1',
            quantity: 1,
            addedAt: new Date().toISOString(),
            updatedAt: new Date().toISOString(),
            game: {
              id: 'game-1',
              title: 'Game 1',
              price: 59.99,
              discount: 0,
              imageUrl: 'image1.jpg',
            },
          },
        ],
        summary: {
          subtotal: 59.99,
          tax: 6.00,
          total: 65.99,
          totalItems: 1,
        },
      }

      mockedAuth.mockResolvedValue({
        user: { id: 'user-123', email: 'test@example.com' },
        expires: new Date().toISOString(),
      } as any)

      mockedBasketsRepo.getBasketWithItems
        .mockResolvedValueOnce(mockBasketResponse) // Initial basket
        .mockResolvedValueOnce(mockBasketResponse) // After adding item

      const url = 'http://localhost/api/basket'
      const headers = new Headers()
      headers.set('Content-Type', 'application/json')
      const body = JSON.stringify({ gameId: 'game-1', quantity: 1 })
      const request = new NextRequest(url, { method: 'POST', headers, body })
      const response = await postBasketHandler(request)
      const data = await response.json()

      expect(response.status).toBe(200)
      expect(data).toEqual(mockBasketResponse)
      expect(mockedBasketsRepo.addItemToBasket).toHaveBeenCalledWith(
        'basket-uuid-1',
        'game-1',
        1
      )
    })

    it('should add item to basket for anonymous user', async () => {
      const mockBasketResponse: any = {
        basket: {
          id: 'basket-uuid-2',
          userId: null,
          basketId: 'anonymous-basket-123',
          status: 'active' as const,
          createdAt: new Date().toISOString(),
          updatedAt: new Date().toISOString(),
        },
        items: [],
        summary: {
          subtotal: 0,
          tax: 0,
          total: 0,
          totalItems: 0,
        },
      }

      mockedAuth.mockResolvedValue(null)
      mockedBasketsRepo.getBasketWithItems.mockResolvedValue(mockBasketResponse as any)

      const url = 'http://localhost/api/basket'
      const headers = new Headers()
      headers.set('Content-Type', 'application/json')
      headers.set('X-Basket-Id', 'anonymous-basket-123')
      const body = JSON.stringify({ gameId: 'game-1', quantity: 1 })
      const request = new NextRequest(url, { method: 'POST', headers, body })
      const response = await postBasketHandler(request)
      const data = await response.json()

      expect(response.status).toBe(200)
      expect(mockedBasketsRepo.getBasketWithItems).toHaveBeenCalledWith(
        undefined,
        'anonymous-basket-123'
      )
    })

    it('should return 400 when neither authenticated nor X-Basket-Id provided', async () => {
      mockedAuth.mockResolvedValue(null)

      const url = 'http://localhost/api/basket'
      const headers = new Headers()
      headers.set('Content-Type', 'application/json')
      const body = JSON.stringify({ gameId: 'game-1', quantity: 1 })
      const request = new NextRequest(url, { method: 'POST', headers, body })
      const response = await postBasketHandler(request)
      const data = await response.json()

      expect(response.status).toBe(400)
      expect(data.error).toBe('Either authentication or X-Basket-Id header is required')
    })

    it('should return 400 when gameId or quantity missing', async () => {
      mockedAuth.mockResolvedValue({
        user: { id: 'user-123', email: 'test@example.com' },
        expires: new Date().toISOString(),
      } as any)

      const url = 'http://localhost/api/basket'
      const headers = new Headers()
      headers.set('Content-Type', 'application/json')
      
      // Missing quantity
      let body = JSON.stringify({ gameId: 'game-1' })
      let request = new NextRequest(url, { method: 'POST', headers, body })
      let response = await postBasketHandler(request)
      let data = await response.json()
      
      expect(response.status).toBe(400)
      expect(data.error).toBe('gameId and quantity are required')

      // Missing gameId
      body = JSON.stringify({ quantity: 1 })
      request = new NextRequest(url, { method: 'POST', headers, body })
      response = await postBasketHandler(request)
      data = await response.json()

      expect(response.status).toBe(400)
      expect(data.error).toBe('gameId and quantity are required')
    })

    it('should handle validation errors from repository', async () => {
      mockedAuth.mockResolvedValue({
        user: { id: 'user-123', email: 'test@example.com' },
        expires: new Date().toISOString(),
      } as any)

      const mockBasketResponse: any = {
        basket: {
          id: 'basket-uuid-1',
          userId: 'user-123',
          basketId: null,
          status: 'active' as const,
          createdAt: new Date().toISOString(),
          updatedAt: new Date().toISOString(),
        },
        items: [],
        summary: {
          subtotal: 0,
          tax: 0,
          total: 0,
          totalItems: 0,
        },
      }

      mockedBasketsRepo.getBasketWithItems.mockResolvedValue(mockBasketResponse as any)
      mockedBasketsRepo.addItemToBasket.mockRejectedValue(new Error('Quantity must be between 1 and 1000'))

      const url = 'http://localhost/api/basket'
      const headers = new Headers()
      headers.set('Content-Type', 'application/json')
      const body = JSON.stringify({ gameId: 'game-1', quantity: 0 })
      const request = new NextRequest(url, { method: 'POST', headers, body })
      const response = await postBasketHandler(request)
      const data = await response.json()

      expect(response.status).toBe(400)
      expect(data.error).toBe('Quantity must be between 1 and 1000')
    })

    it('should handle game not found error', async () => {
      mockedAuth.mockResolvedValue({
        user: { id: 'user-123', email: 'test@example.com' },
        expires: new Date().toISOString(),
      } as any)

      const mockBasketResponse: any = {
        basket: {
          id: 'basket-uuid-1',
          userId: 'user-123',
          basketId: null,
          status: 'active' as const,
          createdAt: new Date().toISOString(),
          updatedAt: new Date().toISOString(),
        },
        items: [],
        summary: {
          subtotal: 0,
          tax: 0,
          total: 0,
          totalItems: 0,
        },
      }

      mockedBasketsRepo.getBasketWithItems.mockResolvedValue(mockBasketResponse as any)
      mockedBasketsRepo.addItemToBasket.mockRejectedValue(new Error('Game not found'))

      const url = 'http://localhost/api/basket'
      const headers = new Headers()
      headers.set('Content-Type', 'application/json')
      const body = JSON.stringify({ gameId: 'non-existent-game', quantity: 1 })
      const request = new NextRequest(url, { method: 'POST', headers, body })
      const response = await postBasketHandler(request)
      const data = await response.json()

      expect(response.status).toBe(404)
      expect(data.error).toBe('Game not found')
    })
  })

  describe('PUT /api/basket', () => {
    it('should update item quantity for authenticated user', async () => {
      const mockBasketResponse: any = {
        basket: {
          id: 'basket-uuid-1',
          userId: 'user-123',
          basketId: null,
          status: 'active' as const,
          createdAt: new Date().toISOString(),
          updatedAt: new Date().toISOString(),
        },
        items: [
          {
            id: 'item-1',
            basketId: 'basket-uuid-1',
            gameId: 'game-1',
            quantity: 3,
            addedAt: new Date().toISOString(),
            updatedAt: new Date().toISOString(),
            game: {
              id: 'game-1',
              title: 'Game 1',
              price: 59.99,
              discount: 0,
              imageUrl: 'image1.jpg',
            },
          },
        ],
        summary: {
          subtotal: 179.97,
          tax: 18.00,
          total: 197.97,
          totalItems: 3,
        },
      }

      mockedAuth.mockResolvedValue({
        user: { id: 'user-123', email: 'test@example.com' },
        expires: new Date().toISOString(),
      } as any)

      mockedBasketsRepo.getBasketWithItems
        .mockResolvedValueOnce(mockBasketResponse) // Initial basket
        .mockResolvedValueOnce(mockBasketResponse) // After update

      const url = 'http://localhost/api/basket?itemId=item-1'
      const headers = new Headers()
      headers.set('Content-Type', 'application/json')
      const body = JSON.stringify({ quantity: 3 })
      const request = new NextRequest(url, { method: 'PUT', headers, body })
      const response = await putBasketHandler(request)
      const data = await response.json()

      expect(response.status).toBe(200)
      expect(data).toEqual(mockBasketResponse)
      expect(mockedBasketsRepo.updateItemQuantity).toHaveBeenCalledWith('item-1', 3)
    })

    it('should return 400 when itemId missing', async () => {
      mockedAuth.mockResolvedValue({
        user: { id: 'user-123', email: 'test@example.com' },
        expires: new Date().toISOString(),
      } as any)

      const url = 'http://localhost/api/basket'
      const headers = new Headers()
      headers.set('Content-Type', 'application/json')
      const body = JSON.stringify({ quantity: 3 })
      const request = new NextRequest(url, { method: 'PUT', headers, body })
      const response = await putBasketHandler(request)
      const data = await response.json()

      expect(response.status).toBe(400)
      expect(data.error).toBe('itemId query parameter is required')
    })

    it('should return 404 when item not found in basket', async () => {
      const mockBasketResponse: any = {
        basket: {
          id: 'basket-uuid-1',
          userId: 'user-123',
          basketId: null,
          status: 'active' as const,
          createdAt: new Date().toISOString(),
          updatedAt: new Date().toISOString(),
        },
        items: [], // Empty basket
        summary: {
          subtotal: 0,
          tax: 0,
          total: 0,
          totalItems: 0,
        },
      }

      mockedAuth.mockResolvedValue({
        user: { id: 'user-123', email: 'test@example.com' },
        expires: new Date().toISOString(),
      } as any)

      mockedBasketsRepo.getBasketWithItems.mockResolvedValue(mockBasketResponse as any)

      const url = 'http://localhost/api/basket?itemId=non-existent-item'
      const headers = new Headers()
      headers.set('Content-Type', 'application/json')
      const body = JSON.stringify({ quantity: 3 })
      const request = new NextRequest(url, { method: 'PUT', headers, body })
      const response = await putBasketHandler(request)
      const data = await response.json()

      expect(response.status).toBe(404)
      expect(data.error).toBe('Item not found in basket')
    })

    it('should handle validation errors from repository', async () => {
      const mockBasketResponse: any = {
        basket: {
          id: 'basket-uuid-1',
          userId: 'user-123',
          basketId: null,
          status: 'active' as const,
          createdAt: new Date().toISOString(),
          updatedAt: new Date().toISOString(),
        },
        items: [
          {
            id: 'item-1',
            basketId: 'basket-uuid-1',
            gameId: 'game-1',
            quantity: 1,
            addedAt: new Date().toISOString(),
            updatedAt: new Date().toISOString(),
            game: {
              id: 'game-1',
              title: 'Game 1',
              price: 59.99,
              discount: 0,
              imageUrl: 'image1.jpg',
            },
          },
        ],
        summary: {
          subtotal: 59.99,
          tax: 6.00,
          total: 65.99,
          totalItems: 1,
        },
      }

      mockedAuth.mockResolvedValue({
        user: { id: 'user-123', email: 'test@example.com' },
        expires: new Date().toISOString(),
      } as any)

      mockedBasketsRepo.getBasketWithItems.mockResolvedValue(mockBasketResponse as any)
      mockedBasketsRepo.updateItemQuantity.mockRejectedValue(new Error('Quantity cannot exceed 1000'))

      const url = 'http://localhost/api/basket?itemId=item-1'
      const headers = new Headers()
      headers.set('Content-Type', 'application/json')
      const body = JSON.stringify({ quantity: 1001 })
      const request = new NextRequest(url, { method: 'PUT', headers, body })
      const response = await putBasketHandler(request)
      const data = await response.json()

      expect(response.status).toBe(400)
      expect(data.error).toBe('Quantity cannot exceed 1000')
    })
  })

  describe('DELETE /api/basket', () => {
    it('should remove item from basket for authenticated user', async () => {
      const mockBasketResponse: any = {
        basket: {
          id: 'basket-uuid-1',
          userId: 'user-123',
          basketId: null,
          status: 'active' as const,
          createdAt: new Date().toISOString(),
          updatedAt: new Date().toISOString(),
        },
        items: [],
        summary: {
          subtotal: 0,
          tax: 0,
          total: 0,
          totalItems: 0,
        },
      }

      mockedAuth.mockResolvedValue({
        user: { id: 'user-123', email: 'test@example.com' },
        expires: new Date().toISOString(),
      } as any)

      mockedBasketsRepo.getBasketWithItems
        .mockResolvedValueOnce({
          ...mockBasketResponse,
          items: [
            {
              id: 'item-1',
              basketId: 'basket-uuid-1',
              gameId: 'game-1',
              quantity: 1,
              addedAt: new Date().toISOString(),
              updatedAt: new Date().toISOString(),
              game: {
                id: 'game-1',
                title: 'Game 1',
                price: 59.99,
                discount: 0,
                imageUrl: 'image1.jpg',
              },
            },
          ],
          summary: {
            subtotal: 59.99,
            tax: 6.00,
            total: 65.99,
            totalItems: 1,
          },
        }) // Initial basket with item
        .mockResolvedValueOnce(mockBasketResponse) // After removal

      mockedBasketsRepo.removeItemFromBasket.mockResolvedValue(true)

      const url = 'http://localhost/api/basket?itemId=item-1'
      const headers = new Headers()
      headers.set('X-Basket-Id', 'some-basket-id')
      const request = new NextRequest(url, { method: 'DELETE', headers })
      const response = await deleteBasketHandler(request)
      const data = await response.json()

      expect(response.status).toBe(200)
      expect(data).toEqual(mockBasketResponse)
      expect(mockedBasketsRepo.removeItemFromBasket).toHaveBeenCalledWith('item-1')
    })

    it('should return 404 when item not found in basket', async () => {
      const mockBasketResponse: any = {
        basket: {
          id: 'basket-uuid-1',
          userId: 'user-123',
          basketId: null,
          status: 'active' as const,
          createdAt: new Date().toISOString(),
          updatedAt: new Date().toISOString(),
        },
        items: [], // Empty basket
        summary: {
          subtotal: 0,
          tax: 0,
          total: 0,
          totalItems: 0,
        },
      }

      mockedAuth.mockResolvedValue({
        user: { id: 'user-123', email: 'test@example.com' },
        expires: new Date().toISOString(),
      } as any)

      mockedBasketsRepo.getBasketWithItems.mockResolvedValue(mockBasketResponse as any)

      const url = 'http://localhost/api/basket?itemId=non-existent-item'
      const headers = new Headers()
      const request = new NextRequest(url, { method: 'DELETE', headers })
      const response = await deleteBasketHandler(request)
      const data = await response.json()

      expect(response.status).toBe(404)
      expect(data.error).toBe('Item not found in basket')
    })
  })

  describe('POST /api/basket/checkout', () => {
    it('should create order for authenticated user with non-empty basket', async () => {
      const mockBasketResponse: any = {
        basket: {
          id: 'basket-uuid-1',
          userId: 'user-123',
          basketId: null,
          status: 'active' as const,
          createdAt: new Date().toISOString(),
          updatedAt: new Date().toISOString(),
        },
        items: [
          {
            id: 'item-1',
            basketId: 'basket-uuid-1',
            gameId: 'game-1',
            quantity: 2,
            addedAt: new Date().toISOString(),
            updatedAt: new Date().toISOString(),
            game: {
              id: 'game-1',
              title: 'Game 1',
              price: 59.99,
              discount: 20,
              imageUrl: 'image1.jpg',
            },
          },
        ],
        summary: {
          subtotal: 95.99,
          tax: 9.60,
          total: 105.59,
          totalItems: 2,
        },
      }

      const mockOrder: any = {
        id: 'order-uuid-1',
        userId: 'user-123',
        basketId: 'basket-uuid-1',
        totalAmount: 105.59,
        status: 'pending' as const,
        createdAt: new Date().toISOString(),
      }

      mockedAuth.mockResolvedValue({
        user: { id: 'user-123', email: 'test@example.com' },
        expires: new Date().toISOString(),
      } as any)

      mockedBasketsRepo.getBasketWithItems.mockResolvedValue(mockBasketResponse as any)
      mockedBasketsRepo.createOrder.mockResolvedValue(mockOrder)

      const url = 'http://localhost/api/basket/checkout'
      const request = new NextRequest(url, { method: 'POST' })
      const response = await checkoutHandler(request)
      const data = await response.json()

      expect(response.status).toBe(200)
      expect(data.success).toBe(true)
      expect(data.order).toEqual(mockOrder)
      expect(mockedBasketsRepo.createOrder).toHaveBeenCalledWith(
        'user-123',
        'basket-uuid-1',
        105.59
      )
    })

    it('should return 401 when user not authenticated', async () => {
      mockedAuth.mockResolvedValue(null)

      const url = 'http://localhost/api/basket/checkout'
      const request = new NextRequest(url, { method: 'POST' })
      const response = await checkoutHandler(request)
      const data = await response.json()

      expect(response.status).toBe(401)
      expect(data.error).toBe('Authentication required for checkout')
    })

    it('should return 404 when basket not found', async () => {
      mockedAuth.mockResolvedValue({
        user: { id: 'user-123', email: 'test@example.com' },
        expires: new Date().toISOString(),
      } as any)

      mockedBasketsRepo.getBasketWithItems.mockResolvedValue(null)

      const url = 'http://localhost/api/basket/checkout'
      const request = new NextRequest(url, { method: 'POST' })
      const response = await checkoutHandler(request)
      const data = await response.json()

      expect(response.status).toBe(404)
      expect(data.error).toBe('Basket not found')
    })

    it('should return 400 when basket is empty', async () => {
      const mockBasketResponse: any = {
        basket: {
          id: 'basket-uuid-1',
          userId: 'user-123',
          basketId: null,
          status: 'active' as const,
          createdAt: new Date().toISOString(),
          updatedAt: new Date().toISOString(),
        },
        items: [],
        summary: {
          subtotal: 0,
          tax: 0,
          total: 0,
          totalItems: 0,
        },
      }

      mockedAuth.mockResolvedValue({
        user: { id: 'user-123', email: 'test@example.com' },
        expires: new Date().toISOString(),
      } as any)

      mockedBasketsRepo.getBasketWithItems.mockResolvedValue(mockBasketResponse as any)

      const url = 'http://localhost/api/basket/checkout'
      const request = new NextRequest(url, { method: 'POST' })
      const response = await checkoutHandler(request)
      const data = await response.json()

      expect(response.status).toBe(400)
      expect(data.error).toBe('Cannot checkout empty basket')
    })

    it('should handle errors from createOrder', async () => {
      const mockBasketResponse: any = {
        basket: {
          id: 'basket-uuid-1',
          userId: 'user-123',
          basketId: null,
          status: 'active' as const,
          createdAt: new Date().toISOString(),
          updatedAt: new Date().toISOString(),
        },
        items: [
          {
            id: 'item-1',
            basketId: 'basket-uuid-1',
            gameId: 'game-1',
            quantity: 1,
            addedAt: new Date().toISOString(),
            updatedAt: new Date().toISOString(),
            game: {
              id: 'game-1',
              title: 'Game 1',
              price: 59.99,
              discount: 0,
              imageUrl: 'image1.jpg',
            },
          },
        ],
        summary: {
          subtotal: 59.99,
          tax: 6.00,
          total: 65.99,
          totalItems: 1,
        },
      }

      mockedAuth.mockResolvedValue({
        user: { id: 'user-123', email: 'test@example.com' },
        expires: new Date().toISOString(),
      } as any)

      mockedBasketsRepo.getBasketWithItems.mockResolvedValue(mockBasketResponse as any)
      mockedBasketsRepo.createOrder.mockRejectedValue(new Error('Basket does not belong to user'))

      const url = 'http://localhost/api/basket/checkout'
      const request = new NextRequest(url, { method: 'POST' })
      const response = await checkoutHandler(request)
      const data = await response.json()

      expect(response.status).toBe(403)
      expect(data.error).toBe('Basket does not belong to user')
    })

    it('should handle general errors gracefully', async () => {
      mockedAuth.mockResolvedValue({
        user: { id: 'user-123', email: 'test@example.com' },
        expires: new Date().toISOString(),
      } as any)

      mockedBasketsRepo.getBasketWithItems.mockRejectedValue(new Error('DB error'))

      const url = 'http://localhost/api/basket/checkout'
      const request = new NextRequest(url, { method: 'POST' })
      const response = await checkoutHandler(request)
      const data = await response.json()

      expect(response.status).toBe(500)
      expect(data.error).toBe('Failed to process checkout')
    })
  })
})