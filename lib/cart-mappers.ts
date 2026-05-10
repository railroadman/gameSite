import { CartItem } from '@/types/game'
import { BasketItemWithGame, BasketResponse } from '@/types/basket'

export function mapBasketItemToCartItem(item: BasketItemWithGame): CartItem {
  return {
    id: item.game.id,
    title: item.game.title,
    price: item.game.price,
    discount: item.game.discount,
    description: '',
    shortDescription: '',
    developer: '',
    publisher: '',
    releaseDate: '',
    genres: [],
    platforms: [],
    rating: 'T' as const,
    ratingScore: 0,
    reviewCount: 0,
    tags: [],
    features: [],
    imageUrl: item.game.imageUrl,
    screenshots: [],
    isNew: false,
    isTopSeller: false,
    isOnSale: false,
    quantity: item.quantity,
    addedAt: typeof item.addedAt === 'string' ? item.addedAt : item.addedAt?.toISOString() ?? '',
  }
}

export function mapBasketResponseToItems(basketResponse: BasketResponse): CartItem[] {
  return basketResponse.items.map(mapBasketItemToCartItem)
}

export function mapBasketResponseToServerItemIds(basketResponse: BasketResponse): Record<string, string> {
  return basketResponse.items.reduce<Record<string, string>>((acc, item) => {
    acc[item.gameId] = item.id
    return acc
  }, {})
}
