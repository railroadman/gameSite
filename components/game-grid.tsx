"use client"

import { useState } from 'react'
import Image from 'next/image'
import Link from 'next/link'
import { Grid3X3, List } from 'lucide-react'
import { Game } from '@/types/game'
import { GameCard } from '@/components/game-card'
import { AddToCartButton } from '@/components/add-to-cart-button'
import { WishlistButton } from '@/components/wishlist-button'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { formatDiscountedPrice, formatPrice } from '@/utils'

interface GameGridProps {
  games: Game[]
  title?: string
  description?: string
  enableViewToggle?: boolean
  defaultViewMode?: 'grid' | 'row'
}

export function GameGrid({
  games,
  title,
  description,
  enableViewToggle = false,
  defaultViewMode = 'grid',
}: GameGridProps) {
  const [viewMode, setViewMode] = useState<'grid' | 'row'>(defaultViewMode)

  if (games.length === 0) {
    return (
      <div className="py-12 text-center">
        <h3 className="text-lg font-semibold">No games found</h3>
        <p className="text-muted-foreground">Try adjusting your filters</p>
      </div>
    )
  }

  return (
    <div>
      {(title || description) && (
        <div className="mb-8 flex items-start justify-between gap-4">
          <div>
            {title && <h2 className="text-3xl font-bold tracking-tight">{title}</h2>}
            {description && (
              <p className="text-muted-foreground mt-2">{description}</p>
            )}
          </div>

          {enableViewToggle && (
            <div className="flex items-center gap-2">
              <Button
                variant={viewMode === 'row' ? 'default' : 'outline'}
                size="icon"
                onClick={() => setViewMode('row')}
                aria-label="Row view"
              >
                <List className="h-4 w-4" />
              </Button>
              <Button
                variant={viewMode === 'grid' ? 'default' : 'outline'}
                size="icon"
                onClick={() => setViewMode('grid')}
                aria-label="Grid view"
              >
                <Grid3X3 className="h-4 w-4" />
              </Button>
            </div>
          )}
        </div>
      )}

      {viewMode === 'grid' || !enableViewToggle ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
          {games.map((game) => (
            <GameCard key={game.id} game={game} />
          ))}
        </div>
      ) : (
        <div className="space-y-4">
          {games.map((game) => {
            const discountedPrice = formatDiscountedPrice(game.price, game.discount)
            const originalPrice = formatPrice(game.price)

            return (
              <article key={game.id} className="rounded-xl border bg-card p-4">
                <div className="flex flex-col gap-4 md:flex-row">
                  <Link href={`/game/${game.id}`} className="relative block h-44 md:h-32 md:w-56 shrink-0 overflow-hidden rounded-lg bg-muted">
                    <Image
                      src={game.imageUrl}
                      alt={game.title}
                      fill
                      className="object-cover"
                      sizes="(max-width: 768px) 100vw, 224px"
                    />
                  </Link>

                  <div className="flex flex-1 flex-col justify-between gap-3">
                    <div className="space-y-2">
                      <div className="flex items-start justify-between gap-3">
                        <div>
                          <Link href={`/game/${game.id}`} className="text-lg font-semibold hover:text-primary">
                            {game.title}
                          </Link>
                          <p className="text-sm text-muted-foreground">{game.developer}</p>
                        </div>
                        <WishlistButton gameId={game.id} size="sm" />
                      </div>

                      <p className="text-sm text-muted-foreground line-clamp-2">{game.shortDescription}</p>

                      <div className="flex flex-wrap gap-2">
                        {game.genres.slice(0, 3).map((genre) => (
                          <Badge key={genre} variant="secondary" className="text-xs">
                            {genre}
                          </Badge>
                        ))}
                      </div>
                    </div>

                    <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                      <div className="flex items-center gap-2">
                        {game.discount > 0 ? (
                          <>
                            <span className="text-xl font-bold">{discountedPrice}</span>
                            <span className="text-sm text-muted-foreground line-through">{originalPrice}</span>
                            <Badge className="bg-red-600 hover:bg-red-700">-{game.discount}%</Badge>
                          </>
                        ) : (
                          <span className="text-xl font-bold">{originalPrice}</span>
                        )}
                      </div>

                      <div className="sm:w-56">
                        <AddToCartButton game={game} />
                      </div>
                    </div>
                  </div>
                </div>
              </article>
            )
          })}
        </div>
      )}
    </div>
  )
}
