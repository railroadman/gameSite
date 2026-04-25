import { create } from 'zustand'

interface WishlistStore {
  gameIds: string[]
  isLoading: boolean
  error: string | null
  isInitialized: boolean
  notice: { type: 'success' | 'error'; message: string } | null
  hydrate: (gameIds: string[]) => void
  initialize: () => Promise<void>
  toggle: (gameId: string) => Promise<void>
  add: (gameId: string) => Promise<void>
  remove: (gameId: string) => Promise<void>
  clearNotice: () => void
  reset: () => void
}

async function fetchWishlistIds(): Promise<string[]> {
  const response = await fetch('/api/wishlist')
  if (!response.ok) {
    throw new Error('Failed to fetch wishlist')
  }

  const data = await response.json()
  return data.gameIds || []
}

export const useWishlistStore = create<WishlistStore>((set, get) => ({
  gameIds: [],
  isLoading: false,
  error: null,
  isInitialized: false,
  notice: null,

  hydrate: (gameIds: string[]) => {
    set({ gameIds, isInitialized: true, error: null })
  },

  initialize: async () => {
    if (get().isInitialized || get().isLoading) {
      return
    }

    set({ isLoading: true, error: null })
    try {
      const gameIds = await fetchWishlistIds()
      set({ gameIds, isLoading: false, isInitialized: true })
    } catch (error) {
      set({
        isLoading: false,
        isInitialized: false,
        error: error instanceof Error ? error.message : 'Failed to fetch wishlist',
      })
    }
  },

  add: async (gameId: string) => {
    const currentIds = get().gameIds
    if (currentIds.includes(gameId)) {
      return
    }

    set({ gameIds: [...currentIds, gameId], error: null, notice: null })

    try {
      const response = await fetch('/api/wishlist', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ gameId }),
      })

      if (!response.ok) {
        const data = await response.json().catch(() => ({}))
        throw new Error(data.error || 'Failed to add to wishlist')
      }

      set({ notice: { type: 'success', message: 'Added to wishlist' } })
    } catch (error) {
      set({
        gameIds: get().gameIds.filter((id) => id !== gameId),
        error: error instanceof Error ? error.message : 'Failed to add to wishlist',
        notice: {
          type: 'error',
          message: error instanceof Error ? error.message : 'Failed to add to wishlist',
        },
      })
      throw error
    }
  },

  remove: async (gameId: string) => {
    const prevIds = get().gameIds
    set({ gameIds: prevIds.filter((id) => id !== gameId), error: null, notice: null })

    try {
      const response = await fetch(`/api/wishlist?gameId=${encodeURIComponent(gameId)}`, {
        method: 'DELETE',
      })

      if (!response.ok) {
        const data = await response.json().catch(() => ({}))
        throw new Error(data.error || 'Failed to remove from wishlist')
      }

      set({ notice: { type: 'success', message: 'Removed from wishlist' } })
    } catch (error) {
      set({
        gameIds: prevIds,
        error: error instanceof Error ? error.message : 'Failed to remove from wishlist',
        notice: {
          type: 'error',
          message: error instanceof Error ? error.message : 'Failed to remove from wishlist',
        },
      })
      throw error
    }
  },

  toggle: async (gameId: string) => {
    const isActive = get().gameIds.includes(gameId)
    if (isActive) {
      await get().remove(gameId)
      return
    }
    await get().add(gameId)
  },

  clearNotice: () => {
    set({ notice: null })
  },

  reset: () => {
    set({ gameIds: [], isLoading: false, error: null, isInitialized: false, notice: null })
  },
}))
