import { BasketResponse, BasketItemWithGame } from '@/types/basket'

const API_BASE = '/api/basket'

export async function fetchBasket(basketId?: string): Promise<BasketResponse | null> {
  try {
    const headers: Record<string, string> = {
      'Content-Type': 'application/json',
    }

    if (basketId) {
      headers['X-Basket-Id'] = basketId
    }

    const response = await fetch(API_BASE, {
      headers,
    })

    if (!response.ok) {
      throw new Error(`Failed to fetch basket: ${response.status}`)
    }

    return await response.json()
  } catch (error) {
    console.error('Error fetching basket:', error)
    return null
  }
}

export async function addItemToBasket(
  basketId: string,
  gameId: string,
  quantity: number
): Promise<BasketResponse | null> {
  try {
    const response = await fetch(API_BASE, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'X-Basket-Id': basketId,
      },
      body: JSON.stringify({ gameId, quantity }),
    })

    if (!response.ok) {
      const error = await response.json()
      throw new Error(error.error || `Failed to add item: ${response.status}`)
    }

    return await response.json()
  } catch (error) {
    console.error('Error adding item to basket:', error)
    throw error
  }
}

export async function updateItemQuantity(
  basketId: string,
  itemId: string,
  quantity: number
): Promise<BasketResponse | null> {
  try {
    const response = await fetch(`${API_BASE}?itemId=${encodeURIComponent(itemId)}`, {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json',
        'X-Basket-Id': basketId,
      },
      body: JSON.stringify({ quantity }),
    })

    if (!response.ok) {
      const error = await response.json()
      throw new Error(error.error || `Failed to update item: ${response.status}`)
    }

    return await response.json()
  } catch (error) {
    console.error('Error updating item quantity:', error)
    throw error
  }
}

export async function removeItemFromBasket(
  basketId: string,
  itemId: string
): Promise<BasketResponse | null> {
  try {
    const response = await fetch(`${API_BASE}?itemId=${encodeURIComponent(itemId)}`, {
      method: 'DELETE',
      headers: {
        'X-Basket-Id': basketId,
      },
    })

    if (!response.ok) {
      const error = await response.json()
      throw new Error(error.error || `Failed to remove item: ${response.status}`)
    }

    return await response.json()
  } catch (error) {
    console.error('Error removing item from basket:', error)
    throw error
  }
}
