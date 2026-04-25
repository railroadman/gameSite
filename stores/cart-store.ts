import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import { Game, CartItem } from '@/types/game'
import { BasketItemWithGame, BasketResponse } from '@/types/basket'

interface CartStore {
  // Local state
  items: CartItem[]
  basketId: string | null
  isLoading: boolean
  error: string | null
  
  // Actions
  initialize: () => Promise<void>
  addItem: (game: Game) => Promise<void>
  removeItem: (id: string) => Promise<void>
  updateQuantity: (id: string, quantity: number) => Promise<void>
  clearCart: () => Promise<void>
  syncWithServer: () => Promise<void>
  
  // Computed values
  getTotalItems: () => number
  getSubtotal: () => number
  getTotal: () => number
  
  // Helper methods
  setBasketId: (basketId: string) => void
  clearError: () => void
  resetCart: () => void
}

// Generate or retrieve basket ID
function getOrCreateBasketId(): string {
  if (typeof window === 'undefined') return ''
  
  const stored = localStorage.getItem('basket-id')
  if (stored) return stored
  
  const newBasketId = crypto.randomUUID()
  localStorage.setItem('basket-id', newBasketId)
  return newBasketId
}

// API helper functions
async function fetchBasket(basketId?: string): Promise<BasketResponse | null> {
  try {
    const headers: Record<string, string> = {
      'Content-Type': 'application/json',
    }
    
    if (basketId) {
      headers['X-Basket-Id'] = basketId
    }
    
    const response = await fetch('/api/basket', {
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

async function addItemToBasketAPI(basketId: string, gameId: string, quantity: number): Promise<BasketResponse | null> {
  try {
    const response = await fetch('/api/basket', {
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

async function updateItemQuantityAPI(basketId: string, itemId: string, quantity: number): Promise<BasketResponse | null> {
  try {
    const response = await fetch(`/api/basket?itemId=${encodeURIComponent(itemId)}`, {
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

async function removeItemFromBasketAPI(basketId: string, itemId: string): Promise<BasketResponse | null> {
  try {
    const response = await fetch(`/api/basket?itemId=${encodeURIComponent(itemId)}`, {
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

function mapBasketItemToCartItem(item: BasketItemWithGame): CartItem {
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

function mapBasketResponseToItems(basketResponse: BasketResponse): CartItem[] {
  return basketResponse.items.map(mapBasketItemToCartItem)
}

export const useCartStore = create<CartStore>()(
  persist(
    (set, get) => ({
      items: [],
      basketId: null,
      isLoading: false,
      error: null,
      
      initialize: async () => {
        if (typeof window === 'undefined') return
        
        set({ isLoading: true, error: null })
        
        try {
          // Get or create basket ID
          const basketId = getOrCreateBasketId()
          set({ basketId })
          
          // Fetch basket from server
          const basketResponse = await fetchBasket(basketId)
          
          if (basketResponse) {
            const items = mapBasketResponseToItems(basketResponse)
            set({ items, isLoading: false })
          } else {
            set({ isLoading: false })
          }
        } catch (error) {
          console.error('Error initializing cart:', error)
          set({ 
            isLoading: false, 
            error: error instanceof Error ? error.message : 'Failed to initialize cart' 
          })
        }
      },
      
      addItem: async (game) => {
        const { basketId } = get()
        if (!basketId) {
          set({ error: 'Basket not initialized' })
          return
        }
        
        set({ isLoading: true, error: null })
        
        try {
          const basketResponse = await addItemToBasketAPI(basketId, game.id, 1)
          
          if (basketResponse) {
            const items = mapBasketResponseToItems(basketResponse)
            set({ items, isLoading: false })
          } else {
            set({ isLoading: false, error: 'Failed to add item' })
          }
        } catch (error) {
          console.error('Error adding item:', error)
          set({ 
            isLoading: false, 
            error: error instanceof Error ? error.message : 'Failed to add item' 
          })
        }
      },
      
      removeItem: async (id) => {
        const { basketId } = get()
        if (!basketId) {
          set({ error: 'Basket not initialized' })
          return
        }
        
        // Find itemId (API item ID, not game ID)
        const item = get().items.find(item => item.id === id)
        if (!item) {
          set({ error: 'Item not found in cart' })
          return
        }
        
        // Need to find the basket item ID - we don't have it in CartItem
        // This is a limitation - we need to sync with server first or store basket item IDs
        // For now, we'll sync with server and find the item
        set({ isLoading: true, error: null })
        
        try {
          // First sync to get current basket with API item IDs
          const basketResponse = await fetchBasket(basketId)
          if (!basketResponse) {
            throw new Error('Failed to fetch basket')
          }
          
          // Find the basket item with matching game ID
          const basketItem = basketResponse.items.find(item => item.gameId === id)
          if (!basketItem) {
            throw new Error('Item not found in server basket')
          }
          
          // Remove using basket item ID
          const updatedBasket = await removeItemFromBasketAPI(basketId, basketItem.id)
          
          if (updatedBasket) {
            const items = mapBasketResponseToItems(updatedBasket)
            set({ items, isLoading: false })
          } else {
            set({ isLoading: false, error: 'Failed to remove item' })
          }
        } catch (error) {
          console.error('Error removing item:', error)
          set({ 
            isLoading: false, 
            error: error instanceof Error ? error.message : 'Failed to remove item' 
          })
        }
      },
      
      updateQuantity: async (id, quantity) => {
        if (quantity < 1) {
          await get().removeItem(id)
          return
        }
        
        const { basketId } = get()
        if (!basketId) {
          set({ error: 'Basket not initialized' })
          return
        }
        
        // Find item
        const item = get().items.find(item => item.id === id)
        if (!item) {
          set({ error: 'Item not found in cart' })
          return
        }
        
        set({ isLoading: true, error: null })
        
        try {
          // First sync to get current basket with API item IDs
          const basketResponse = await fetchBasket(basketId)
          if (!basketResponse) {
            throw new Error('Failed to fetch basket')
          }
          
          // Find the basket item with matching game ID
          const basketItem = basketResponse.items.find(item => item.gameId === id)
          if (!basketItem) {
            throw new Error('Item not found in server basket')
          }
          
          const updatedBasket = await updateItemQuantityAPI(basketId, basketItem.id, quantity)
          
          if (updatedBasket) {
            const items = mapBasketResponseToItems(updatedBasket)
            set({ items, isLoading: false })
          } else {
            set({ isLoading: false, error: 'Failed to update quantity' })
          }
        } catch (error) {
          console.error('Error updating quantity:', error)
          set({ 
            isLoading: false, 
            error: error instanceof Error ? error.message : 'Failed to update quantity' 
          })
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
          // Remove all items one by one (API doesn't have bulk clear)
          const basketResponse = await fetchBasket(basketId)
          if (!basketResponse) {
            throw new Error('Failed to fetch basket')
          }
          
          // Remove each item
          for (const item of basketResponse.items) {
            await removeItemFromBasketAPI(basketId, item.id)
          }
          
          set({ items: [], isLoading: false })
        } catch (error) {
          console.error('Error clearing cart:', error)
          set({ 
            isLoading: false, 
            error: error instanceof Error ? error.message : 'Failed to clear cart' 
          })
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
          
          if (basketResponse) {
            const items = mapBasketResponseToItems(basketResponse)
            set({ items, isLoading: false })
          } else {
            set({ isLoading: false })
          }
        } catch (error) {
          console.error('Error syncing cart:', error)
          set({ 
            isLoading: false, 
            error: error instanceof Error ? error.message : 'Failed to sync cart' 
          })
        }
      },
      
      getTotalItems: () => {
        return get().items.reduce((total, item) => total + item.quantity, 0)
      },
      
      getSubtotal: () => {
        return get().items.reduce((total, item) => {
          const price = item.price * (1 - item.discount / 100)
          return total + price * item.quantity
        }, 0)
      },
      
      getTotal: () => {
        const subtotal = get().getSubtotal()
        const tax = subtotal * 0.1 // 10% tax
        return subtotal + tax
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
          isLoading: false,
          error: null,
        })
      },
    }),
    {
      name: 'cart-storage',
      partialize: (state) => ({
        basketId: state.basketId,
        items: state.items, // Keep local items as fallback
      }),
    }
  )
)
