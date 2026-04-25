'use client'

import { FilterOptions, GameGenre, GamePlatform } from '@/types/game'
import { Button } from '@/components/ui/button'
import { Checkbox } from '@/components/ui/checkbox'
import { Label } from '@/components/ui/label'
import { Slider } from '@/components/ui/slider'
import { Filter, X } from 'lucide-react'
import { useState } from 'react'

const allGenres: GameGenre[] = ['Action', 'Adventure', 'RPG', 'Strategy', 'Simulation', 'Sports', 'Racing', 'Horror', 'Indie', 'Multiplayer', 'Open World', 'Shooter', 'Platformer', 'Puzzle', 'Arcade']
const allPlatforms: GamePlatform[] = ['PC', 'PlayStation 5', 'Xbox Series X', 'Nintendo Switch', 'iOS', 'Android', 'Mac']

interface FilterSidebarProps {
  filters: FilterOptions
  onChange: (filters: FilterOptions) => void
  onReset: () => void
}

export function FilterSidebar({ filters, onChange, onReset }: FilterSidebarProps) {
  const [isOpen, setIsOpen] = useState(false)

  const handleGenreChange = (genre: GameGenre) => {
    const newGenres = filters.genres.includes(genre)
      ? filters.genres.filter(g => g !== genre)
      : [...filters.genres, genre]
    onChange({ ...filters, genres: newGenres })
  }

  const handlePlatformChange = (platform: GamePlatform) => {
    const newPlatforms = filters.platforms.includes(platform)
      ? filters.platforms.filter(p => p !== platform)
      : [...filters.platforms, platform]
    onChange({ ...filters, platforms: newPlatforms })
  }

   const handlePriceChange = (value: number | readonly number[]) => {
     const arr = Array.isArray(value) ? value : [value, value]
     onChange({ ...filters, minPrice: arr[0], maxPrice: arr[1] })
   }

  return (
    <>
      <Button
        variant="outline"
        className="lg:hidden mb-4"
        onClick={() => setIsOpen(true)}
      >
        <Filter className="mr-2 h-4 w-4" />
        Filters
      </Button>

      <aside className="fixed lg:static top-0 left-0 h-full w-80 bg-background border-r z-50 p-6 transform transition-transform duration-300 ease-in-out lg:block">
        <div className="flex items-center justify-between mb-6">
          <h3 className="text-lg font-semibold">Filters</h3>
          <div className="flex gap-2">
            <Button variant="ghost" size="sm" onClick={onReset}>
              Reset
            </Button>
            <Button
              variant="ghost"
              size="icon"
              className="lg:hidden"
              onClick={() => setIsOpen(false)}
            >
              <X className="h-4 w-4" />
            </Button>
          </div>
        </div>

        <div className="space-y-8">
          <div>
            <h4 className="font-medium mb-4">Price Range</h4>
            <div className="px-2">
              <Slider
                defaultValue={[filters.minPrice, filters.maxPrice]}
                max={100}
                step={5}
                onValueChange={handlePriceChange}
                className="mb-4"
              />
              <div className="flex justify-between text-sm text-muted-foreground">
                <span></span>
                <span></span>
              </div>
            </div>
          </div>

          <div>
            <h4 className="font-medium mb-4">Genres</h4>
            <div className="space-y-3">
              {allGenres.map((genre) => (
                <div key={genre} className="flex items-center space-x-2">
                  <Checkbox
                    id={`genre-${genre}`}
                    checked={filters.genres.includes(genre)}
                    onCheckedChange={() => handleGenreChange(genre)}
                  />
                  <Label htmlFor={`genre-${genre}`} className="text-sm cursor-pointer">
                    {genre}
                  </Label>
                </div>
              ))}
            </div>
          </div>

          <div>
            <h4 className="font-medium mb-4">Platforms</h4>
            <div className="space-y-3">
              {allPlatforms.map((platform) => (
                <div key={platform} className="flex items-center space-x-2">
                   <Checkbox
                    id={`platform-${platform}`}
                    checked={filters.platforms.includes(platform)}
                    onCheckedChange={() => handlePlatformChange(platform)}
                  />
                  <Label htmlFor={`platform-${platform}`} className="text-sm cursor-pointer">
                    {platform}
                  </Label>
                </div>
              ))}
            </div>
          </div>

          <div>
            <h4 className="font-medium mb-4">Status</h4>
            <div className="space-y-3">
              <div className="flex items-center space-x-2">
                <Checkbox
                  id="onSale"
                  checked={filters.onSale}
                  onCheckedChange={(checked) => 
                    onChange({ ...filters, onSale: checked as boolean })
                  }
                />
                <Label htmlFor="onSale" className="text-sm cursor-pointer">
                  On Sale
                </Label>
              </div>
              <div className="flex items-center space-x-2">
                <Checkbox
                  id="isNew"
                  checked={filters.isNew}
                  onCheckedChange={(checked) => 
                    onChange({ ...filters, isNew: checked as boolean })
                  }
                />
                <Label htmlFor="isNew" className="text-sm cursor-pointer">
                  New Releases
                </Label>
              </div>
            </div>
          </div>

          <div>
            <h4 className="font-medium mb-4">Rating</h4>
            <div className="px-2">
              <Slider
                defaultValue={[filters.minRating]}
                max={5}
                step={0.5}
                 onValueChange={(value) => {
                   const arr = Array.isArray(value) ? value : [value]
                   onChange({ ...filters, minRating: arr[0] })
                 }}
              />
              <div className="mt-2 text-sm text-muted-foreground">
                Minimum: {filters.minRating}+ stars
              </div>
            </div>
          </div>
        </div>
      </aside>
      
      {isOpen && (
        <div 
          className="fixed inset-0 bg-black/50 z-40 lg:hidden"
          onClick={() => setIsOpen(false)}
        />
      )}
    </>
  )
}
