'use client'

import { useEffect, useMemo, useState } from 'react'
import Image from 'next/image'
import Link from 'next/link'
import { Grid3X3, List } from 'lucide-react'
import { Game } from '@/types/game'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { GameGrid } from '@/components/game-grid'
import { AddToCartButton } from '@/components/add-to-cart-button'
import { WishlistButton } from '@/components/wishlist-button'
import { useWishlistStore } from '@/stores/wishlist-store'
import { formatDiscountedPrice, formatPrice } from '@/utils'

interface WishlistContentProps {
  games: Game[]
}

export function WishlistContent({ games }: WishlistContentProps) {
  const [viewMode, setViewMode] = useState<'row' | 'grid'>('row')
  const gameIds = useWishlistStore((state) => state.gameIds)
  const isInitialized = useWishlistStore((state) => state.isInitialized)
  const hydrate = useWishlistStore((state) => state.hydrate)

  useEffect(() => {
    hydrate(games.map((game) => game.id))
  }, [games, hydrate])

  const visibleGames = useMemo(() => {
    if (!isInitialized) {
      return games
    }
    return games.filter((game) => gameIds.includes(game.id))
  }, [games, gameIds, isInitialized])

  if (visibleGames.length === 0) {
    return (
      <GameGrid
        games={visibleGames}
        title="Wishlist is empty"
        description="Browse the catalog and add games to wishlist with the heart icon."
      />
    )
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <p className="text-sm text-muted-foreground">{visibleGames.length} games saved</p>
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
      </div>

      {viewMode === 'grid' ? (
        <GameGrid games={visibleGames} />
      ) : (
        <section className="space-y-4">
          {visibleGames.map((game) => {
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
        </section>
      )}
    </div>
  )
}
