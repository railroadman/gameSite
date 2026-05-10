import { jest } from '@jest/globals'
import * as basketsRepo from '@/lib/baskets-repository'
import pool from '@/lib/db'

jest.mock('@/lib/db', () => ({
  __esModule: true,
  default: {
    query: jest.fn(),
  },
}))

const mockPool = pool as jest.Mocked<typeof pool>

Object.defineProperty(global, 'crypto', {
  value: { randomUUID: jest.fn(() => 'generated-uuid-123') },
  writable: true,
})

describe('Baskets Repository - Unit Tests', () => {
  beforeEach(() => {
    jest.clearAllMocks()
  })

  it('findOrCreateBasket returns existing user basket when user exists', async () => {
    const userRow = { id: 'user-123' }
    const basketRow = {
      id: 'basket-uuid-1',
      user_id: 'user-123',
      basket_id: null,
      status: 'active',
      created_at: new Date(),
      updated_at: new Date(),
    }

    mockPool.query
      .mockResolvedValueOnce({ rows: [userRow], rowCount: 1 } as never)
      .mockResolvedValueOnce({ rows: [basketRow], rowCount: 1 } as never)

    const result = await basketsRepo.findOrCreateBasket('user-123')

    expect(result.id).toBe('basket-uuid-1')
    expect(result.userId).toBe('user-123')
  })

  it('findOrCreateBasket creates anonymous basket when not found', async () => {
    const created = {
      id: 'new-anonymous-basket',
      user_id: null,
      basket_id: 'anonymous-basket-123',
      status: 'active',
      created_at: new Date(),
      updated_at: new Date(),
    }

    mockPool.query
      .mockResolvedValueOnce({ rows: [], rowCount: 0 } as never)
      .mockResolvedValueOnce({ rows: [created], rowCount: 1 } as never)

    const result = await basketsRepo.findOrCreateBasket(undefined, 'anonymous-basket-123')

    expect(result.basketId).toBe('anonymous-basket-123')
  })

  it('addItemToBasket enforces single-copy digital purchase', async () => {
    await expect(
      basketsRepo.addItemToBasket('basket-uuid-1', 'game-1', 2)
    ).rejects.toThrow('Digital games can only be added as a single copy')
  })

  it('addItemToBasket inserts item when game exists', async () => {
    const itemRow = {
      id: 'item-uuid-1',
      basket_id: 'basket-uuid-1',
      game_id: 'game-1',
      quantity: 1,
      added_at: new Date(),
      updated_at: new Date(),
    }

    mockPool.query
      .mockResolvedValueOnce({ rows: [{ id: 'game-1' }], rowCount: 1 } as never)
      .mockResolvedValueOnce({ rows: [itemRow], rowCount: 1 } as never)
      .mockResolvedValueOnce({ rows: [], rowCount: 1 } as never)

    const result = await basketsRepo.addItemToBasket('basket-uuid-1', 'game-1', 1)

    expect(result.quantity).toBe(1)
  })

  it('updateItemQuantity enforces single-copy rule', async () => {
    await expect(
      basketsRepo.updateItemQuantity('item-uuid-1', 2)
    ).rejects.toThrow('Digital games can only be purchased as a single copy')
  })

  it('removeItemFromBasket returns false when item does not exist', async () => {
    mockPool.query.mockResolvedValueOnce({ rows: [], rowCount: 0 } as never)

    const result = await basketsRepo.removeItemFromBasket('missing-item')
    expect(result).toBe(false)
  })

  it('createOrder throws when basket does not belong to user', async () => {
    const basket = {
      id: 'basket-uuid-1',
      user_id: 'other-user',
      basket_id: null,
      status: 'active',
      created_at: new Date(),
      updated_at: new Date(),
    }

    mockPool.query.mockResolvedValueOnce({ rows: [basket], rowCount: 1 } as never)

    await expect(
      basketsRepo.createOrder('user-123', 'basket-uuid-1', 100)
    ).rejects.toThrow('Basket does not belong to user')
  })
})
