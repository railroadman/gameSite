import { mapBasketItemToCartItem, mapBasketResponseToItems } from '@/lib/cart-mappers'
import { BasketItemWithGame, BasketResponse } from '@/types/basket'

describe('cart-mappers', () => {
  const basketItem: BasketItemWithGame = {
    id: 'item-1',
    basketId: 'basket-1',
    gameId: 'game-1',
    quantity: 2,
    addedAt: new Date('2026-01-01T00:00:00.000Z'),
    updatedAt: new Date('2026-01-01T00:00:00.000Z'),
    game: {
      id: 'game-1',
      title: 'Test Game',
      price: 59.99,
      discount: 10,
      imageUrl: 'image.jpg',
    },
  }

  it('maps BasketItemWithGame to CartItem', () => {
    const result = mapBasketItemToCartItem(basketItem)

    expect(result.id).toBe('game-1')
    expect(result.title).toBe('Test Game')
    expect(result.price).toBe(59.99)
    expect(result.discount).toBe(10)
    expect(result.imageUrl).toBe('image.jpg')
    expect(result.quantity).toBe(2)
    expect(result.addedAt).toBe('2026-01-01T00:00:00.000Z')
  })

  it('maps BasketResponse items list', () => {
    const response: BasketResponse = {
      basket: {
        id: 'basket-1',
        userId: null,
        basketId: 'anon-1',
        status: 'active',
        createdAt: new Date('2026-01-01T00:00:00.000Z'),
        updatedAt: new Date('2026-01-01T00:00:00.000Z'),
      },
      items: [basketItem],
      summary: {
        subtotal: 100,
        tax: 10,
        total: 110,
        totalItems: 2,
      },
    }

    const result = mapBasketResponseToItems(response)

    expect(result).toHaveLength(1)
    expect(result[0].id).toBe('game-1')
    expect(result[0].quantity).toBe(2)
  })
})
