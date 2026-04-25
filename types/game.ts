export type GameGenre = 'Action' | 'Adventure' | 'RPG' | 'Strategy' | 'Simulation' | 'Sports' | 'Racing' | 'Horror' | 'Indie' | 'Multiplayer' | 'Open World' | 'Shooter' | 'Platformer' | 'Puzzle' | 'Arcade' | 'Sandbox' | 'Battle Royale' | 'Rogue-like' | 'Life' | 'Tactical'

export type GamePlatform = 'PC' | 'PlayStation 5' | 'Xbox Series X' | 'Nintendo Switch' | 'iOS' | 'Android' | 'Mac'

export type GameRating = 'E' | 'E10+' | 'T' | 'M' | 'AO'

export interface Game {
  id: string
  title: string
  description: string
  shortDescription: string
  developer: string
  publisher: string
  releaseDate: string
  genres: GameGenre[]
  platforms: GamePlatform[]
  rating: GameRating
  price: number
  discount: number
  ratingScore: number
  reviewCount: number
  tags: string[]
  features: string[]
  imageUrl: string
  screenshots: string[]
  isNew: boolean
  isTopSeller: boolean
  isOnSale: boolean
}

export interface CartItem extends Game {
  quantity: number
  addedAt: string
}

export interface FilterOptions {
  genres: GameGenre[]
  platforms: GamePlatform[]
  minPrice: number
  maxPrice: number
  minRating: number
  onSale: boolean
  isNew: boolean
}

export interface SortOption {
  label: string
  value: 'newest' | 'price-low' | 'price-high' | 'rating' | 'popular'
}
