import { useCartStore } from '@/stores/cart-store'
import * as cartApi from '@/lib/cart-api'
import { Game } from '@/types/game'

jest.mock('@/lib/cart-api')

const mockedApi = cartApi as jest.Mocked<typeof cartApi>

const baseGame: Game = {
  id: 'game-1',
  title: 'Game 1',
  description: '',
  shortDescription: '',
  developer: '',
  publisher: '',
  releaseDate: '2026-01-01',
  genres: [],
  platforms: [],
  rating: 'T',
  price: 100,
  discount: 10,
  ratingScore: 0,
  reviewCount: 0,
  tags: [],
  features: [],
  imageUrl: 'img.jpg',
  screenshots: [],
  isNew: false,
  isTopSeller: false,
  isOnSale: false,
}

function makeBasketResponse() {
  const now = new Date('2026-01-01T00:00:00.000Z')
  return {
    basket: {
      id: 'basket-1',
      userId: null,
      basketId: 'client-basket-1',
      status: 'active' as const,
      createdAt: now,
      updatedAt: now,
    },
    items: [
      {
        id: 'server-item-1',
        basketId: 'basket-1',
        gameId: 'game-1',
        quantity: 1,
        addedAt: now,
        updatedAt: now,
        game: {
          id: 'game-1',
          title: 'Game 1',
          price: 100,
          discount: 10,
          imageUrl: 'img.jpg',
        },
      },
    ],
    summary: {
      subtotal: 90,
      tax: 9,
      total: 99,
      totalItems: 1,
    },
  }
}

describe('cart-store', () => {
  beforeEach(() => {
    jest.clearAllMocks()

    const storage: Record<string, string> = {}
    Object.defineProperty(global, 'localStorage', {
      value: {
        getItem: (key: string) => storage[key] ?? null,
        setItem: (key: string, value: string) => {
          storage[key] = value
        },
        removeItem: (key: string) => {
          delete storage[key]
        },
        clear: () => {
          Object.keys(storage).forEach(key => delete storage[key])
        },
      },
      writable: true,
    })

    Object.defineProperty(global, 'window', {
      value: { localStorage: global.localStorage },
      writable: true,
    })

    useCartStore.setState({
      items: [],
      basketId: null,
      serverItemIdsByGameId: {},
      isLoading: false,
      error: null,
    })
    Object.defineProperty(global, 'crypto', {
      value: { randomUUID: () => 'client-basket-1' },
      writable: true,
    })
  })

  it('initialize sets basket id and hydrates items + server item ids', async () => {
    mockedApi.fetchBasket.mockResolvedValueOnce(makeBasketResponse())

    await useCartStore.getState().initialize()

    const state = useCartStore.getState()
    expect(state.basketId).toBe('client-basket-1')
    expect(state.items).toHaveLength(1)
    expect(state.serverItemIdsByGameId['game-1']).toBe('server-item-1')
  })

  it('removeItem uses mapped server item id without extra fetch', async () => {
    mockedApi.fetchBasket.mockResolvedValueOnce(makeBasketResponse())
    await useCartStore.getState().initialize()

    mockedApi.removeItemFromBasket.mockResolvedValueOnce({
      ...makeBasketResponse(),
      items: [],
      summary: { subtotal: 0, tax: 0, total: 0, totalItems: 0 },
    })

    await useCartStore.getState().removeItem('game-1')

    expect(mockedApi.fetchBasket).toHaveBeenCalledTimes(1)
    expect(mockedApi.removeItemFromBasket).toHaveBeenCalledWith('client-basket-1', 'server-item-1')
    expect(useCartStore.getState().items).toHaveLength(0)
  })

  it('updateQuantity does optimistic update and rollback on api error', async () => {
    mockedApi.fetchBasket.mockResolvedValueOnce(makeBasketResponse())
    await useCartStore.getState().initialize()

    mockedApi.updateItemQuantity.mockRejectedValueOnce(new Error('boom'))

    await useCartStore.getState().updateQuantity('game-1', 1)

    const state = useCartStore.getState()
    expect(state.error).toBe('boom')
    expect(state.items[0].quantity).toBe(1)
  })

  it('addItem does optimistic insert and syncs with server response', async () => {
    useCartStore.setState({ basketId: 'client-basket-1', items: [], serverItemIdsByGameId: {} })
    mockedApi.addItemToBasket.mockResolvedValueOnce(makeBasketResponse())

    await useCartStore.getState().addItem(baseGame)

    const state = useCartStore.getState()
    expect(state.items).toHaveLength(1)
    expect(state.serverItemIdsByGameId['game-1']).toBe('server-item-1')
  })
})
