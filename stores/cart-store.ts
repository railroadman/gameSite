import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import { CartStore } from '@/types/cart'
import { initialCartState } from '@/stores/cart/cart-state'
import { createCartActions } from '@/stores/cart/cart-actions'

export const useCartStore = create<CartStore>()(
  persist(
    (set, get, api) => ({
      ...initialCartState,
      ...createCartActions(set, get, api),

      getTotalItems: () => get().items.reduce((total, item) => total + item.quantity, 0),

      getSubtotal: () => {
        return get().items.reduce((total, item) => {
          const price = item.price * (1 - item.discount / 100)
          return total + price * item.quantity
        }, 0)
      },

      getTotal: () => {
        const subtotal = get().getSubtotal()
        const tax = subtotal * 0.1
        return subtotal + tax
      },
    }),
    {
      name: 'cart-storage',
      partialize: (state) => ({
        basketId: state.basketId,
        items: state.items,
        serverItemIdsByGameId: state.serverItemIdsByGameId,
      }),
    }
  )
)
