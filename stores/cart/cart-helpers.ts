import { CartItem, Game } from '@/types/game'
import { BasketResponse } from '@/types/basket'
import { mapBasketResponseToItems, mapBasketResponseToServerItemIds } from '@/lib/cart-mappers'

export function getOrCreateBasketId(): string {
  if (typeof window === 'undefined') return ''

  const stored = localStorage.getItem('basket-id')
  if (stored) return stored

  const newBasketId = crypto.randomUUID()
  localStorage.setItem('basket-id', newBasketId)
  return newBasketId
}

export function toErrorMessage(error: unknown, fallback: string): string {
  return error instanceof Error ? error.message : fallback
}

export function buildOptimisticCartItem(game: Game): CartItem {
  return {
    ...game,
    quantity: 1,
    addedAt: new Date().toISOString(),
  }
}

export function applyServerBasket(basketResponse: BasketResponse) {
  return {
    items: mapBasketResponseToItems(basketResponse),
    serverItemIdsByGameId: mapBasketResponseToServerItemIds(basketResponse),
  }
}
