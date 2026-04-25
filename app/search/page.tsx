'use client'

import { useState, useEffect, Suspense } from 'react'
import { useSearchParams } from 'next/navigation'
import { Header } from '@/components/header'
import { GameGrid } from '@/components/game-grid'
import { Footer } from '@/components/footer'
import { Button } from '@/components/ui/button'
import { Search, X } from 'lucide-react'

function SearchPageContent() {
  const searchParams = useSearchParams()
  const query = searchParams.get('q') || ''
  
  const [searchQuery, setSearchQuery] = useState(query)
  const [searchResults, setSearchResults] = useState([])
  const [loading, setLoading] = useState(false)

  useEffect(() => {
    if (query) {
      setSearchQuery(query)
      performSearch(query)
    } else {
      setSearchResults([])
    }
  }, [query])

  const performSearch = async (term: string) => {
    if (!term.trim()) {
      setSearchResults([])
      return
    }

    setLoading(true)
    try {
      const response = await fetch(`/api/games/search?q=${encodeURIComponent(term)}`)
      if (!response.ok) throw new Error('Search failed')
      const data = await response.json()
      setSearchResults(data)
    } catch (error) {
      console.error('Search error:', error)
      setSearchResults([])
    } finally {
      setLoading(false)
    }
  }

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault()
    performSearch(searchQuery)
    const url = new URL(window.location.href)
    url.searchParams.set('q', searchQuery)
    window.history.pushState({}, '', url)
  }

  const clearSearch = () => {
    setSearchQuery('')
    setSearchResults([])
    const url = new URL(window.location.href)
    url.searchParams.delete('q')
    window.history.pushState({}, '', url)
  }

  return (
    <div className="flex min-h-screen flex-col">
      <Header />
      
      <main className="flex-1 container mx-auto px-4 py-8">
        <div className="mb-8">
          <h1 className="text-4xl font-bold mb-2">Search Games</h1>
          <p className="text-muted-foreground">
            Find your next favorite game from our collection
          </p>
        </div>

        <div className="max-w-2xl mx-auto mb-12">
          <form onSubmit={handleSearch} className="relative">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 h-5 w-5 -translate-y-1/2 text-muted-foreground" />
              <input
                type="search"
                placeholder="Search games, developers, descriptions, genres..."
                className="w-full pl-12 pr-12 h-14 rounded-lg border bg-background text-lg focus:outline-none focus:ring-2 focus:ring-primary"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
              />
              {searchQuery && (
                <Button
                  type="button"
                  variant="ghost"
                  size="icon"
                  className="absolute right-3 top-1/2 h-8 w-8 -translate-y-1/2"
                  onClick={clearSearch}
                >
                  <X className="h-4 w-4" />
                </Button>
              )}
            </div>
            
            <div className="mt-4 flex justify-between items-center">
              <div className="text-sm text-muted-foreground">
                {searchQuery ? (
                  <>
                    Found {searchResults.length} result{searchResults.length !== 1 ? 's' : ''} for "{searchQuery}"
                  </>
                ) : (
                  <>Enter a search term to find games</>
                )}
              </div>
              
              <Button type="submit" disabled={loading}>
                {loading ? 'Searching...' : 'Search'}
              </Button>
            </div>
          </form>
        </div>

        {loading ? (
          <div className="text-center py-16">Searching...</div>
        ) : searchQuery && searchResults.length === 0 ? (
          <div className="text-center py-16">
            <Search className="h-16 w-16 mx-auto text-muted-foreground mb-4" />
            <h3 className="text-2xl font-semibold mb-2">No games found</h3>
            <p className="text-muted-foreground mb-6">
              Try different keywords or browse our catalog
            </p>
            <Button variant="outline" onClick={clearSearch}>
              Clear Search
            </Button>
          </div>
        ) : (
          <GameGrid
            games={searchResults}
            title={searchQuery ? `Search results for "${searchQuery}"` : 'Search Results'}
            description={searchQuery ? `${searchResults.length} games found` : 'Enter a search term above'}
          />
        )}
      </main>
      
      <Footer />
    </div>
  )
}

export default function SearchPage() {
  return (
    <Suspense fallback={null}>
      <SearchPageContent />
    </Suspense>
  )
}
