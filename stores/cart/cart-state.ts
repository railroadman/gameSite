import { CartStoreState } from '@/types/cart'

export const initialCartState: CartStoreState = {
  items: [],
  basketId: null,
  serverItemIdsByGameId: {},
  isLoading: false,
  error: null,
}
