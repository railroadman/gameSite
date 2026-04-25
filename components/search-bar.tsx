'use client'

import { useState, useRef, useEffect, useCallback } from 'react'
import { Search, X } from 'lucide-react'
import { Input } from '@/components/ui/input'
import { Button } from '@/components/ui/button'
import { Game } from '@/types/game'
import { formatPrice } from '@/utils'
import Link from 'next/link'
import debounce from 'lodash.debounce'

interface SearchBarProps {
  className?: string
}

export function SearchBar({ className }: SearchBarProps) {
  const [query, setQuery] = useState('')
  const [results, setResults] = useState<Game[]>([])
  const [isOpen, setIsOpen] = useState(false)
  const [loading, setLoading] = useState(false)
  const searchRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (searchRef.current && !searchRef.current.contains(event.target as Node)) {
        setIsOpen(false)
      }
    }

    document.addEventListener('mousedown', handleClickOutside)
    return () => document.removeEventListener('mousedown', handleClickOutside)
  }, [])

  const fetchSearchResults = useCallback(async (searchTerm: string) => {
    if (searchTerm.trim().length < 2) {
      setResults([])
      setIsOpen(false)
      return
    }

    setLoading(true)
    try {
      const response = await fetch(`/api/games/search?q=${encodeURIComponent(searchTerm)}&limit=5`)
      if (!response.ok) throw new Error('Search failed')
      const data = await response.json()
      setResults(data.slice(0, 5))
      setIsOpen(true)
    } catch (error) {
      console.error('Search error:', error)
      setResults([])
    } finally {
      setLoading(false)
    }
  }, [])

  const debouncedSearch = useCallback(
    debounce((term: string) => {
      fetchSearchResults(term)
    }, 300),
    [fetchSearchResults]
  )

  const handleSearch = (value: string) => {
    setQuery(value)
    debouncedSearch(value)
  }

  const clearSearch = () => {
    setQuery('')
    setResults([])
    setIsOpen(false)
    debouncedSearch.cancel()
  }

  return (
     <div className="relative" ref={searchRef}>
      <div className="relative">
        <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
        <Input
          type="search"
          placeholder="Search games, developers, genres..."
          className="pl-10 pr-10"
          value={query}
          onChange={(e) => handleSearch(e.target.value)}
          onFocus={() => results.length > 0 && setIsOpen(true)}
        />
        {query && (
          <Button
            variant="ghost"
            size="icon"
            className="absolute right-1 top-1/2 h-7 w-7 -translate-y-1/2"
            onClick={clearSearch}
          >
            <X className="h-3 w-3" />
          </Button>
        )}
      </div>

      {isOpen && (results.length > 0 || loading) && (
        <div className="absolute top-full mt-2 w-full rounded-lg border bg-popover shadow-lg z-50">
          <div className="p-2">
            {loading ? (
              <div className="p-2 text-center text-sm text-muted-foreground">Searching...</div>
            ) : (
              <>
                {results.map((game) => (
                  <Link
                    key={game.id}
                     href={`/game/${game.id}`}
                    className="flex items-center gap-3 p-2 rounded-md hover:bg-accent transition-colors"
                    onClick={() => {
                      setQuery(game.title)
                      setIsOpen(false)
                    }}
                  >
                    <div className="h-10 w-10 rounded-md bg-muted overflow-hidden flex-shrink-0">
                      <img
                        src={game.imageUrl}
                        alt={game.title}
                        className="h-full w-full object-cover"
                      />
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="font-medium text-sm truncate">{game.title}</p>
                      <p className="text-xs text-muted-foreground truncate">
                        {game.developer} • {game.genres[0]}
                      </p>
                    </div>
                    <div className="text-sm font-semibold">
                      {formatPrice(game.price)}
                    </div>
                  </Link>
                ))}
                <div className="p-2 border-t">
                  <Link
                     href={`/search?q=${query}`}
                    className="text-sm text-primary hover:underline font-medium"
                    onClick={() => setIsOpen(false)}
                  >
                     {`View all results for "${query}"`}
                  </Link>
                </div>
              </>
            )}
          </div>
        </div>
      )}
    </div>
  )
}
