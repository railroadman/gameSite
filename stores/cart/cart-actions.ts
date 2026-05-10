import { StateCreator } from 'zustand'
import { addItemToBasket, fetchBasket, removeItemFromBasket, updateItemQuantity } from '@/lib/cart-api'
import { CartStore } from '@/types/cart'
import { applyServerBasket, buildOptimisticCartItem, getOrCreateBasketId, toErrorMessage } from './cart-helpers'

async function ensureServerItemId(get: () => CartStore, gameId: string): Promise<string | null> {
  const state = get()
  const direct = state.serverItemIdsByGameId[gameId]
  if (direct) return direct

  await state.syncWithServer()
  return get().serverItemIdsByGameId[gameId] ?? null
}

export const createCartActions: StateCreator<CartStore, [], [], Pick<CartStore,
  'initialize' | 'addItem' | 'removeItem' | 'updateQuantity' | 'clearCart' | 'syncWithServer' | 'setBasketId' | 'clearError' | 'resetCart'
>> = (set, get) => ({
  initialize: async () => {
    if (typeof window === 'undefined') return

    set({ isLoading: true, error: null })

    try {
      const basketId = getOrCreateBasketId()
      set({ basketId })

      const basketResponse = await fetchBasket(basketId)
      if (!basketResponse) {
        set({ isLoading: false })
        return
      }

      set({ ...applyServerBasket(basketResponse), isLoading: false })
    } catch (error) {
      set({ isLoading: false, error: toErrorMessage(error, 'Failed to initialize cart') })
    }
  },

  addItem: async (game) => {
    const { basketId, items } = get()
    if (!basketId) {
      set({ error: 'Basket not initialized' })
      return
    }

    const optimisticItems = items.some(item => item.id === game.id)
      ? items
      : [buildOptimisticCartItem(game), ...items]

    set({ items: optimisticItems, isLoading: true, error: null })

    try {
      const basketResponse = await addItemToBasket(basketId, game.id, 1)
      if (!basketResponse) {
        set({ items, isLoading: false, error: 'Failed to add item' })
        return
      }

      set({ ...applyServerBasket(basketResponse), isLoading: false })
    } catch (error) {
      set({ items, isLoading: false, error: toErrorMessage(error, 'Failed to add item') })
    }
  },

  removeItem: async (id) => {
    const { basketId, items } = get()
    if (!basketId) {
      set({ error: 'Basket not initialized' })
      return
    }

    if (!items.find(item => item.id === id)) {
      set({ error: 'Item not found in cart' })
      return
    }

    const optimisticItems = items.filter(item => item.id !== id)
    set({ items: optimisticItems, isLoading: true, error: null })

    try {
      const serverItemId = await ensureServerItemId(get, id)
      if (!serverItemId) {
        set({ items, isLoading: false, error: 'Item not found in server basket' })
        return
      }

      const basketResponse = await removeItemFromBasket(basketId, serverItemId)
      if (!basketResponse) {
        set({ items, isLoading: false, error: 'Failed to remove item' })
        return
      }

      set({ ...applyServerBasket(basketResponse), isLoading: false })
    } catch (error) {
      set({ items, isLoading: false, error: toErrorMessage(error, 'Failed to remove item') })
    }
  },

  updateQuantity: async (id, quantity) => {
    if (quantity < 1) {
      await get().removeItem(id)
      return
    }

    const { basketId, items } = get()
    if (!basketId) {
      set({ error: 'Basket not initialized' })
      return
    }

    if (!items.find(item => item.id === id)) {
      set({ error: 'Item not found in cart' })
      return
    }

    const optimisticItems = items.map(item => item.id === id ? { ...item, quantity } : item)
    set({ items: optimisticItems, isLoading: true, error: null })

    try {
      const serverItemId = await ensureServerItemId(get, id)
      if (!serverItemId) {
        set({ items, isLoading: false, error: 'Item not found in server basket' })
        return
      }

      const basketResponse = await updateItemQuantity(basketId, serverItemId, quantity)
      if (!basketResponse) {
        set({ items, isLoading: false, error: 'Failed to update quantity' })
        return
      }

      set({ ...applyServerBasket(basketResponse), isLoading: false })
    } catch (error) {
      set({ items, isLoading: false, error: toErrorMessage(error, 'Failed to update quantity') })
    }
  },

  clearCart: async () => {
    const { basketId } = get()
    if (!basketId) {
      set({ error: 'Basket not initialized' })
      return
    }

    set({ isLoading: true, error: null })

    try {
      const basketResponse = await fetchBasket(basketId)
      if (!basketResponse) {
        throw new Error('Failed to fetch basket')
      }

      for (const item of basketResponse.items) {
        await removeItemFromBasket(basketId, item.id)
      }

      set({ items: [], serverItemIdsByGameId: {}, isLoading: false })
    } catch (error) {
      set({ isLoading: false, error: toErrorMessage(error, 'Failed to clear cart') })
    }
  },

  syncWithServer: async () => {
    const { basketId } = get()
    if (!basketId) {
      set({ error: 'Basket not initialized' })
      return
    }

    set({ isLoading: true, error: null })

    try {
      const basketResponse = await fetchBasket(basketId)
      if (!basketResponse) {
        set({ isLoading: false })
        return
      }

      set({ ...applyServerBasket(basketResponse), isLoading: false })
    } catch (error) {
      set({ isLoading: false, error: toErrorMessage(error, 'Failed to sync cart') })
    }
  },

  setBasketId: (basketId: string) => {
    if (typeof window !== 'undefined') {
      localStorage.setItem('basket-id', basketId)
    }
    set({ basketId })
  },

  clearError: () => {
    set({ error: null })
  },

  resetCart: () => {
    if (typeof window !== 'undefined') {
      localStorage.removeItem('basket-id')
      localStorage.removeItem('cart-storage')
    }

    set({
      items: [],
      basketId: null,
      serverItemIdsByGameId: {},
      isLoading: false,
      error: null,
    })
  },
})
