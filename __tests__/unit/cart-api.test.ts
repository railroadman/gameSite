import { addItemToBasket, fetchBasket, removeItemFromBasket, updateItemQuantity } from '@/lib/cart-api'

describe('cart-api', () => {
  const originalFetch = global.fetch

  afterEach(() => {
    jest.restoreAllMocks()
    global.fetch = originalFetch
  })

  it('fetchBasket sends basket header and returns response body', async () => {
    const payload = { basket: { id: 'b1' }, items: [], summary: { subtotal: 0, tax: 0, total: 0, totalItems: 0 } }
    global.fetch = jest.fn().mockResolvedValue({
      ok: true,
      json: async () => payload,
    } as Response)

    const result = await fetchBasket('basket-123')

    expect(global.fetch).toHaveBeenCalledWith('/api/basket', {
      headers: {
        'Content-Type': 'application/json',
        'X-Basket-Id': 'basket-123',
      },
    })
    expect(result).toEqual(payload)
  })

  it('addItemToBasket throws api message on non-ok response', async () => {
    global.fetch = jest.fn().mockResolvedValue({
      ok: false,
      status: 400,
      json: async () => ({ error: 'Already in basket' }),
    } as Response)

    await expect(addItemToBasket('basket-123', 'game-1', 1)).rejects.toThrow('Already in basket')
  })

  it('updateItemQuantity calls PUT with encoded item id', async () => {
    const payload = { basket: { id: 'b1' }, items: [], summary: { subtotal: 0, tax: 0, total: 0, totalItems: 0 } }
    global.fetch = jest.fn().mockResolvedValue({
      ok: true,
      json: async () => payload,
    } as Response)

    await updateItemQuantity('basket-123', 'item id/1', 3)

    expect(global.fetch).toHaveBeenCalledWith('/api/basket?itemId=item%20id%2F1', {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json',
        'X-Basket-Id': 'basket-123',
      },
      body: JSON.stringify({ quantity: 3 }),
    })
  })

  it('removeItemFromBasket calls DELETE and returns parsed body', async () => {
    const payload = { basket: { id: 'b1' }, items: [], summary: { subtotal: 0, tax: 0, total: 0, totalItems: 0 } }
    global.fetch = jest.fn().mockResolvedValue({
      ok: true,
      json: async () => payload,
    } as Response)

    const result = await removeItemFromBasket('basket-123', 'item-1')

    expect(global.fetch).toHaveBeenCalledWith('/api/basket?itemId=item-1', {
      method: 'DELETE',
      headers: {
        'X-Basket-Id': 'basket-123',
      },
    })
    expect(result).toEqual(payload)
  })
})
