import { jest } from '@jest/globals'
import * as basketsRepo from '@/lib/baskets-repository'
import pool from '@/lib/db'

// Мокаем пул подключений
jest.mock('@/lib/db', () => ({
  __esModule: true,
  default: {
    query: jest.fn(),
  },
}))

const mockPool = pool as jest.Mocked<typeof pool>

// Мокаем crypto.randomUUID
const mockCrypto = {
  randomUUID: jest.fn(),
}

Object.defineProperty(global, 'crypto', {
  value: mockCrypto,
  writable: true,
})

describe('Baskets Repository - Unit Tests', () => {
  beforeEach(() => {
    jest.clearAllMocks()
    mockCrypto.randomUUID.mockReturnValue('generated-uuid-123')
  })

  describe('findOrCreateBasket', () => {
    it('should return existing user basket', async () => {
      const mockRow = {
        id: 'basket-uuid-1',
        user_id: 'user-123',
        basket_id: null,
        status: 'active',
        created_at: new Date(),
        updated_at: new Date(),
      }

      mockPool.query.mockResolvedValueOnce({ rows: [mockRow], rowCount: 1 } as never)

      const result = await basketsRepo.findOrCreateBasket('user-123')

      expect(mockPool.query).toHaveBeenCalledWith(
        expect.stringContaining('WHERE user_id = $1'),
        ['user-123']
      )
      expect(result.id).toBe('basket-uuid-1')
      expect(result.userId).toBe('user-123')
    })

    it('should create new user basket when none exists', async () => {
      // First query returns no results
      mockPool.query.mockResolvedValueOnce({ rows: [], rowCount: 0 } as never)
      
      // Second query creates new basket
      const createdRow = {
        id: 'new-basket-uuid',
        user_id: 'user-123',
        basket_id: null,
        status: 'active',
        created_at: new Date(),
        updated_at: new Date(),
      }
      mockPool.query.mockResolvedValueOnce({ rows: [createdRow], rowCount: 1 } as never)

      const result = await basketsRepo.findOrCreateBasket('user-123')

      expect(mockPool.query).toHaveBeenCalledTimes(2)
      expect(mockPool.query).toHaveBeenCalledWith(
        expect.stringContaining('INSERT INTO baskets (user_id, status)'),
        ['user-123']
      )
      expect(result.id).toBe('new-basket-uuid')
    })

    it('should return existing anonymous basket by basketId', async () => {
      const mockRow = {
        id: 'basket-uuid-2',
        user_id: null,
        basket_id: 'anonymous-basket-123',
        status: 'active',
        created_at: new Date(),
        updated_at: new Date(),
      }

      mockPool.query.mockResolvedValueOnce({ rows: [mockRow], rowCount: 1 } as never)

      const result = await basketsRepo.findOrCreateBasket(undefined, 'anonymous-basket-123')

      expect(mockPool.query).toHaveBeenCalledWith(
        expect.stringContaining('WHERE basket_id = $1'),
        ['anonymous-basket-123']
      )
      expect(result.basketId).toBe('anonymous-basket-123')
      expect(result.userId).toBeNull()
    })

    it('should create new anonymous basket when basketId not found', async () => {
      // First query returns no results
      mockPool.query.mockResolvedValueOnce({ rows: [], rowCount: 0 } as never)
      
      // Second query creates new basket
      const createdRow = {
        id: 'new-anonymous-basket',
        user_id: null,
        basket_id: 'anonymous-basket-123',
        status: 'active',
        created_at: new Date(),
        updated_at: new Date(),
      }
      mockPool.query.mockResolvedValueOnce({ rows: [createdRow], rowCount: 1 } as never)

      const result = await basketsRepo.findOrCreateBasket(undefined, 'anonymous-basket-123')

      expect(mockPool.query).toHaveBeenCalledWith(
        expect.stringContaining('INSERT INTO baskets (basket_id, status)'),
        ['anonymous-basket-123']
      )
      expect(result.basketId).toBe('anonymous-basket-123')
    })

    it('should generate new basketId for anonymous basket when not provided', async () => {
      const createdRow = {
        id: 'new-basket-uuid',
        user_id: null,
        basket_id: 'generated-uuid-123',
        status: 'active',
        created_at: new Date(),
        updated_at: new Date(),
      }
      mockPool.query.mockResolvedValueOnce({ rows: [createdRow], rowCount: 1 } as never)

      const result = await basketsRepo.findOrCreateBasket()

      expect(mockCrypto.randomUUID).toHaveBeenCalled()
      expect(mockPool.query).toHaveBeenCalledWith(
        expect.stringContaining('INSERT INTO baskets (basket_id, status)'),
        ['generated-uuid-123']
      )
      expect(result.basketId).toBe('generated-uuid-123')
    })
  })

  describe('getBasketWithItems', () => {
    it('should return basket with items and summary', async () => {
      const mockBasketRow = {
        id: 'basket-uuid-1',
        user_id: 'user-123',
        basket_id: null,
        status: 'active',
        created_at: new Date(),
        updated_at: new Date(),
      }

      const mockItemRows = [
        {
          id: 'item-uuid-1',
          basket_id: 'basket-uuid-1',
          game_id: 'game-1',
          quantity: 2,
          added_at: new Date(),
          updated_at: new Date(),
          game_title: 'Game 1',
          game_price: '59.99',
          game_discount: '20',
          game_image_url: 'image1.jpg',
        },
        {
          id: 'item-uuid-2',
          basket_id: 'basket-uuid-1',
          game_id: 'game-2',
          quantity: 1,
          added_at: new Date(),
          updated_at: new Date(),
          game_title: 'Game 2',
          game_price: '29.99',
          game_discount: '0',
          game_image_url: 'image2.jpg',
        },
      ]

      // Mock findOrCreateBasket internally calls pool.query
      mockPool.query
        .mockResolvedValueOnce({ rows: [mockBasketRow], rowCount: 1 } as never) // findOrCreateBasket
        .mockResolvedValueOnce({ rows: mockItemRows, rowCount: 2 } as never) // get items with games

      const result = await basketsRepo.getBasketWithItems('user-123')

      expect(result).not.toBeNull()
      expect(result!.basket.id).toBe('basket-uuid-1')
      expect(result!.items).toHaveLength(2)
      
      // Check summary calculations
      // Game 1: 59.99 * (1 - 0.2) = 47.992 * 2 = 95.984
      // Game 2: 29.99 * 1 = 29.99 * 1 = 29.99
      // Subtotal = 95.984 + 29.99 = 125.974
      // Tax = 125.974 * 0.1 = 12.5974
      // Total = 125.974 + 12.5974 = 138.5714
      expect(result!.summary.subtotal).toBeCloseTo(125.974, 3)
      expect(result!.summary.tax).toBeCloseTo(12.5974, 4)
      expect(result!.summary.total).toBeCloseTo(138.5714, 4)
      expect(result!.summary.totalItems).toBe(3)
    })

    it('should return null when basket not found', async () => {
      // Simulate findOrCreateBasket failure
      mockPool.query.mockRejectedValueOnce(new Error('DB error') as never)

      const result = await basketsRepo.getBasketWithItems('user-123')

      expect(result).toBeNull()
    })
  })

  describe('addItemToBasket', () => {
    it('should add item to basket', async () => {
      const mockGameRow = {
        id: 'game-1',
      }

      const mockItemRow = {
        id: 'item-uuid-1',
        basket_id: 'basket-uuid-1',
        game_id: 'game-1',
        quantity: 3,
        added_at: new Date(),
        updated_at: new Date(),
      }

      // Mock game exists check
      mockPool.query.mockResolvedValueOnce({ rows: [mockGameRow], rowCount: 1 } as never)
      // Mock insert/update item
      mockPool.query.mockResolvedValueOnce({ rows: [mockItemRow], rowCount: 1 } as never)
      // Mock update basket timestamp
      mockPool.query.mockResolvedValueOnce({ rows: [], rowCount: 1 } as never)

      const result = await basketsRepo.addItemToBasket('basket-uuid-1', 'game-1', 3)

      expect(mockPool.query).toHaveBeenCalledWith(
        expect.stringContaining('INSERT INTO basket_items'),
        ['basket-uuid-1', 'game-1', 3]
      )
      expect(result.id).toBe('item-uuid-1')
      expect(result.quantity).toBe(3)
    })

    it('should throw error when game not found', async () => {
      mockPool.query.mockResolvedValueOnce({ rows: [], rowCount: 0 } as never)

      await expect(
        basketsRepo.addItemToBasket('basket-uuid-1', 'non-existent-game', 1)
      ).rejects.toThrow('Game not found')
    })

    it('should throw error when quantity invalid', async () => {
      await expect(
        basketsRepo.addItemToBasket('basket-uuid-1', 'game-1', 0)
      ).rejects.toThrow('Quantity must be between 1 and 1000')

      await expect(
        basketsRepo.addItemToBasket('basket-uuid-1', 'game-1', 1001)
      ).rejects.toThrow('Quantity must be between 1 and 1000')
    })
  })

  describe('updateItemQuantity', () => {
    it('should update item quantity', async () => {
      const mockItemRow = {
        id: 'item-uuid-1',
        basket_id: 'basket-uuid-1',
        game_id: 'game-1',
        quantity: 5,
        added_at: new Date(),
        updated_at: new Date(),
      }

      mockPool.query.mockResolvedValueOnce({ rows: [mockItemRow], rowCount: 1 } as never)
      mockPool.query.mockResolvedValueOnce({ rows: [], rowCount: 1 } as never)

      const result = await basketsRepo.updateItemQuantity('item-uuid-1', 5)

      expect(result).not.toBeNull()
      expect(result!.quantity).toBe(5)
      expect(mockPool.query).toHaveBeenCalledWith(
        expect.stringContaining('UPDATE basket_items'),
        [5, 'item-uuid-1']
      )
    })

    it('should remove item when quantity is less than 1', async () => {
      // Mock removeItemFromBasket which will be called internally
      mockPool.query
        .mockResolvedValueOnce({ rows: [{ basket_id: 'basket-uuid-1' }], rowCount: 1 } as never)
        .mockResolvedValueOnce({ rows: [], rowCount: 1 } as never)
        .mockResolvedValueOnce({ rows: [], rowCount: 1 } as never)

      const result = await basketsRepo.updateItemQuantity('item-uuid-1', 0)

      expect(result).toBeNull()
    })

    it('should throw error when quantity exceeds limit', async () => {
      await expect(
        basketsRepo.updateItemQuantity('item-uuid-1', 1001)
      ).rejects.toThrow('Quantity cannot exceed 1000')
    })

    it('should return null when item not found', async () => {
      mockPool.query.mockResolvedValueOnce({ rows: [], rowCount: 0 } as never)

      const result = await basketsRepo.updateItemQuantity('non-existent-item', 2)

      expect(result).toBeNull()
    })
  })

  describe('removeItemFromBasket', () => {
    it('should remove item from basket', async () => {
      mockPool.query
        .mockResolvedValueOnce({ rows: [{ basket_id: 'basket-uuid-1' }], rowCount: 1 } as never)
        .mockResolvedValueOnce({ rows: [], rowCount: 1 } as never)
        .mockResolvedValueOnce({ rows: [], rowCount: 1 } as never)

      const result = await basketsRepo.removeItemFromBasket('item-uuid-1')

      expect(result).toBe(true)
      expect(mockPool.query).toHaveBeenCalledWith(
        expect.stringContaining('DELETE FROM basket_items'),
        ['item-uuid-1']
      )
    })

    it('should return false when item not found', async () => {
      mockPool.query.mockResolvedValueOnce({ rows: [], rowCount: 0 } as never)

      const result = await basketsRepo.removeItemFromBasket('non-existent-item')

      expect(result).toBe(false)
    })
  })

  describe('mergeBaskets', () => {
    it('should merge anonymous basket into user basket', async () => {
      const mockAnonymousItems = [
        {
          id: 'item-1',
          basket_id: 'anonymous-basket',
          game_id: 'game-1',
          quantity: 2,
          added_at: new Date(),
          updated_at: new Date(),
        },
        {
          id: 'item-2',
          basket_id: 'anonymous-basket',
          game_id: 'game-2',
          quantity: 1,
          added_at: new Date(),
          updated_at: new Date(),
        },
      ]

      const mockUserBasket = {
        id: 'user-basket-uuid',
        user_id: 'user-123',
        basket_id: null,
        status: 'active',
        created_at: new Date(),
        updated_at: new Date(),
      }

      // Mock get anonymous items (SELECT)
      mockPool.query.mockResolvedValueOnce({ rows: mockAnonymousItems, rowCount: 2 } as never)
      // Mock insert/update for first item (INSERT ... ON CONFLICT)
      mockPool.query.mockResolvedValueOnce({ rows: [], rowCount: 1 } as never)
      // Mock insert/update for second item
      mockPool.query.mockResolvedValueOnce({ rows: [], rowCount: 1 } as never)
      // Mock update anonymous basket status
      mockPool.query.mockResolvedValueOnce({ rows: [], rowCount: 1 } as never)
      // Mock clear anonymous basket items (DELETE)
      mockPool.query.mockResolvedValueOnce({ rows: [], rowCount: 1 } as never)
      // Mock update anonymous basket updated_at (from clearBasket)
      mockPool.query.mockResolvedValueOnce({ rows: [], rowCount: 1 } as never)
      // Mock update user basket timestamp
      mockPool.query.mockResolvedValueOnce({ rows: [], rowCount: 1 } as never)
      // Mock get user basket after merge (SELECT)
      mockPool.query.mockResolvedValueOnce({ rows: [mockUserBasket], rowCount: 1 } as never)
      // Mock findOrCreateBasket inside getBasketWithItems (SELECT by user_id)
      mockPool.query.mockResolvedValueOnce({ rows: [mockUserBasket], rowCount: 1 } as never)
      // Mock get items with games (SELECT with JOIN)
      mockPool.query.mockResolvedValueOnce({ rows: [], rowCount: 0 } as never)

      const result = await basketsRepo.mergeBaskets('user-basket-uuid', 'anonymous-basket')

      expect(result).toBeDefined()
      expect(mockPool.query).toHaveBeenCalledWith(
        expect.stringContaining('UPDATE baskets SET status = \'merged\''),
        ['anonymous-basket']
      )
    })
  })

  describe('createOrder', () => {
    it('should create order from user basket', async () => {
      const mockBasket = {
        id: 'basket-uuid-1',
        user_id: 'user-123',
        basket_id: null,
        status: 'active',
        created_at: new Date(),
        updated_at: new Date(),
      }

      const mockOrder = {
        id: 'order-uuid-1',
        user_id: 'user-123',
        basket_id: 'basket-uuid-1',
        total_amount: '159.98',
        status: 'pending',
        created_at: new Date(),
      }

      // Mock basket validation
      mockPool.query.mockResolvedValueOnce({ rows: [mockBasket], rowCount: 1 } as never)
      // Mock check basket items
      mockPool.query.mockResolvedValueOnce({ rows: [{ item_count: '2' }], rowCount: 1 } as never)
      // Mock create order
      mockPool.query.mockResolvedValueOnce({ rows: [mockOrder], rowCount: 1 } as never)
      // Mock update basket status
      mockPool.query.mockResolvedValueOnce({ rows: [], rowCount: 1 } as never)

      const result = await basketsRepo.createOrder('user-123', 'basket-uuid-1', 159.98)

      expect(result.id).toBe('order-uuid-1')
      expect(result.userId).toBe('user-123')
      expect(result.totalAmount).toBe(159.98)
      expect(result.status).toBe('pending')
    })

    it('should throw error when basket not found', async () => {
      mockPool.query.mockResolvedValueOnce({ rows: [], rowCount: 0 } as never)

      await expect(
        basketsRepo.createOrder('user-123', 'non-existent-basket', 100)
      ).rejects.toThrow('Basket not found or not active')
    })

    it('should throw error when basket does not belong to user', async () => {
      const mockBasket = {
        id: 'basket-uuid-1',
        user_id: 'other-user',
        basket_id: null,
        status: 'active',
        created_at: new Date(),
        updated_at: new Date(),
      }

      mockPool.query.mockResolvedValueOnce({ rows: [mockBasket], rowCount: 1 } as never)

      await expect(
        basketsRepo.createOrder('user-123', 'basket-uuid-1', 100)
      ).rejects.toThrow('Basket does not belong to user')
    })

    it('should throw error when basket is empty', async () => {
      const mockBasket = {
        id: 'basket-uuid-1',
        user_id: 'user-123',
        basket_id: null,
        status: 'active',
        created_at: new Date(),
        updated_at: new Date(),
      }

      mockPool.query
        .mockResolvedValueOnce({ rows: [mockBasket], rowCount: 1 } as never)
        .mockResolvedValueOnce({ rows: [{ item_count: '0' }], rowCount: 1 } as never)

      await expect(
        basketsRepo.createOrder('user-123', 'basket-uuid-1', 0)
      ).rejects.toThrow('Cannot create order for empty basket')
    })
  })
})