import { Game } from '@/types/game'

export interface WishlistItem {
  userId: string
  gameId: string
  addedAt: Date
  game: Game
}

export interface WishlistResponse {
  items: WishlistItem[]
  gameIds: string[]
}
