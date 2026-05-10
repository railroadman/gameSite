import { Game, CartItem } from './game'
import { BasketItemWithGame, BasketResponse } from './basket'

export interface CartStoreState {
  items: CartItem[]
  basketId: string | null
  serverItemIdsByGameId: Record<string, string>
  isLoading: boolean
  error: string | null
}

export interface CartStoreActions {
  initialize: () => Promise<void>
  addItem: (game: Game) => Promise<void>
  removeItem: (id: string) => Promise<void>
  updateQuantity: (id: string, quantity: number) => Promise<void>
  clearCart: () => Promise<void>
  syncWithServer: () => Promise<void>
  setBasketId: (basketId: string) => void
  clearError: () => void
  resetCart: () => void
}

export interface CartStoreComputed {
  getTotalItems: () => number
  getSubtotal: () => number
  getTotal: () => number
}

export type CartStore = CartStoreState & CartStoreActions & CartStoreComputed
