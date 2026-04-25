import { describe, it, expect, beforeAll, afterAll } from '@jest/globals'
import * as basketsRepo from '@/lib/baskets-repository'
import { Client } from 'pg'
import { config } from 'dotenv'

config({ path: '.env.test' })

describe('Basket Integration Debug', () => {
  let client: Client
  let testBasketId: string

  beforeAll(async () => {
    client = new Client({ connectionString: process.env.DATABASE_URL })
    await client.connect()
    testBasketId = 'debug-basket-' + Date.now()
  })

  afterAll(async () => {
    // Clean up any test data
    await client.query(`DELETE FROM baskets WHERE basket_id LIKE 'debug-basket-%'`)
    await client.end()
  })

  it('should create anonymous basket', async () => {
    const basket = await basketsRepo.findOrCreateBasket(undefined, testBasketId)
    expect(basket).toBeDefined()
    expect(basket.basketId).toBe(testBasketId)
    expect(basket.userId).toBeNull()
    expect(basket.status).toBe('active')
  })

  it('should get basket with items (empty)', async () => {
    const response = await basketsRepo.getBasketWithItems(undefined, testBasketId)
    expect(response).toBeDefined()
    expect(response!.basket.basketId).toBe(testBasketId)
    expect(response!.items).toHaveLength(0)
  })

  it('should add item to basket', async () => {
    // First get basket
    const basket = await basketsRepo.findOrCreateBasket(undefined, testBasketId)
    
    // Add item (game with id '1' exists in test database)
    const item = await basketsRepo.addItemToBasket(basket.id, '1', 2)
    expect(item).toBeDefined()
    expect(item.gameId).toBe('1')
    expect(item.quantity).toBe(2)
  })

  it('should get basket with items after adding', async () => {
    const response = await basketsRepo.getBasketWithItems(undefined, testBasketId)
    expect(response).toBeDefined()
    expect(response!.items).toHaveLength(1)
    expect(response!.items[0].gameId).toBe('1')
    expect(response!.items[0].quantity).toBe(2)
    expect(response!.summary.totalItems).toBe(2)
  })
})