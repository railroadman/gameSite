'use client'

import { useState, useMemo, useEffect } from 'react'
import { Header } from '@/components/header'
import { GameGrid } from '@/components/game-grid'
import { FilterSidebar } from '@/components/filter-sidebar'
import { Footer } from '@/components/footer'
import { FilterOptions, Game } from '@/types/game'
import { Button } from '@/components/ui/button'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { ChevronDown, Grid3x3, List } from 'lucide-react'

const initialFilters: FilterOptions = {
  genres: [],
  platforms: [],
  minPrice: 0,
  maxPrice: 100,
  minRating: 0,
  onSale: false,
  isNew: false,
}

const sortOptions = [
  { label: 'Newest', value: 'newest' },
  { label: 'Price: Low to High', value: 'price-low' },
  { label: 'Price: High to Low', value: 'price-high' },
  { label: 'Rating', value: 'rating' },
  { label: 'Popular', value: 'popular' },
]

export default function CatalogPage() {
  const [allGames, setAllGames] = useState<Game[]>([])
  const [loading, setLoading] = useState(true)
  const [filters, setFilters] = useState<FilterOptions>(initialFilters)
  const [sortBy, setSortBy] = useState('newest')
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid')
  const [currentPage, setCurrentPage] = useState(1)
  const gamesPerPage = 12

  useEffect(() => {
    const fetchGames = async () => {
      try {
        const response = await fetch('/api/games')
        if (!response.ok) throw new Error('Failed to fetch games')
        const data = await response.json()
        setAllGames(data)
      } catch (error) {
        console.error('Error fetching games:', error)
      } finally {
        setLoading(false)
      }
    }

    fetchGames()
  }, [])

  const filteredGames = useMemo(() => {
    if (loading) return []

    const filtered = allGames.filter(game => {
      if (filters.genres.length > 0 && !filters.genres.some(genre => game.genres.includes(genre))) {
        return false
      }
      if (filters.platforms.length > 0 && !filters.platforms.some(platform => game.platforms.includes(platform))) {
        return false
      }
      const discountedPrice = game.price * (1 - game.discount / 100)
      if (discountedPrice < filters.minPrice || discountedPrice > filters.maxPrice) {
        return false
      }
      if (filters.minRating > 0 && game.ratingScore < filters.minRating) {
        return false
      }
      if (filters.onSale && !game.isOnSale) {
        return false
      }
      if (filters.isNew && !game.isNew) {
        return false
      }
      return true
    })

    filtered.sort((a, b) => {
      switch (sortBy) {
        case 'newest':
          return new Date(b.releaseDate).getTime() - new Date(a.releaseDate).getTime()
        case 'price-low':
          return (a.price * (1 - a.discount / 100)) - (b.price * (1 - b.discount / 100))
        case 'price-high':
          return (b.price * (1 - b.discount / 100)) - (a.price * (1 - a.discount / 100))
        case 'rating':
          return b.ratingScore - a.ratingScore
        case 'popular':
          return b.reviewCount - a.reviewCount
        default:
          return 0
      }
    })

    return filtered
  }, [allGames, filters, sortBy, loading])

  const totalPages = Math.ceil(filteredGames.length / gamesPerPage)
  const paginatedGames = filteredGames.slice(
    (currentPage - 1) * gamesPerPage,
    currentPage * gamesPerPage
  )

  const handleResetFilters = () => {
    setFilters(initialFilters)
    setCurrentPage(1)
  }

  if (loading) {
    return (
      <div className="flex min-h-screen flex-col">
        <Header />
        <main className="flex-1 container mx-auto px-4 py-8">
          <div className="text-center py-16">Loading games...</div>
        </main>
        <Footer />
      </div>
    )
  }

  return (
    <div className="flex min-h-screen flex-col">
      <Header />
      
      <main className="flex-1 container mx-auto px-4 py-8">
        <div className="mb-8">
          <h1 className="text-4xl font-bold mb-2">Game Catalog</h1>
          <p className="text-muted-foreground">
            Browse our collection of {allGames.length} games
          </p>
        </div>

        <div className="flex flex-col lg:flex-row gap-8">
          <div className="lg:w-1/4">
            <FilterSidebar
              filters={filters}
              onChange={(newFilters) => {
                setFilters(newFilters)
                setCurrentPage(1)
              }}
              onReset={handleResetFilters}
            />
          </div>

          <div className="lg:w-3/4">
            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-6">
              <div className="text-sm text-muted-foreground">
                Showing {paginatedGames.length} of {filteredGames.length} games
              </div>
              
              <div className="flex items-center gap-4">
                <div className="flex items-center gap-2">
                  <Button
                    variant={viewMode === 'grid' ? 'default' : 'outline'}
                    size="icon"
                    onClick={() => setViewMode('grid')}
                  >
                    <Grid3x3 className="h-4 w-4" />
                  </Button>
                  <Button
                    variant={viewMode === 'list' ? 'default' : 'outline'}
                    size="icon"
                    onClick={() => setViewMode('list')}
                  >
                    <List className="h-4 w-4" />
                  </Button>
                </div>
                
                 <Select value={sortBy} onValueChange={(value) => setSortBy(value || 'newest')}>
                  <SelectTrigger className="w-[180px]">
                    <SelectValue placeholder="Sort by" />
                  </SelectTrigger>
                  <SelectContent>
                    {sortOptions.map(option => (
                      <SelectItem key={option.value} value={option.value}>
                        {option.label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>

            <GameGrid games={paginatedGames} />
            
            {totalPages > 1 && (
              <div className="mt-12 flex justify-center">
                <div className="flex items-center gap-2">
                  <Button
                    variant="outline"
                    size="icon"
                    disabled={currentPage === 1}
                    onClick={() => setCurrentPage(prev => prev - 1)}
                  >
                    <ChevronDown className="h-4 w-4 rotate-90" />
                  </Button>
                  
                  {Array.from({ length: Math.min(5, totalPages) }, (_, i) => {
                    let pageNum
                    if (totalPages <= 5) {
                      pageNum = i + 1
                    } else if (currentPage <= 3) {
                      pageNum = i + 1
                    } else if (currentPage >= totalPages - 2) {
                      pageNum = totalPages - 4 + i
                    } else {
                      pageNum = currentPage - 2 + i
                    }
                    
                    return (
                      <Button
                        key={pageNum}
                        variant={currentPage === pageNum ? 'default' : 'outline'}
                        size="icon"
                        onClick={() => setCurrentPage(pageNum)}
                      >
                        {pageNum}
                      </Button>
                    )
                  })}
                  
                  <Button
                    variant="outline"
                    size="icon"
                    disabled={currentPage === totalPages}
                    onClick={() => setCurrentPage(prev => prev + 1)}
                  >
                    <ChevronDown className="h-4 w-4 -rotate-90" />
                  </Button>
                </div>
              </div>
            )}
          </div>
        </div>
      </main>
      
      <Footer />
    </div>
  )
}
