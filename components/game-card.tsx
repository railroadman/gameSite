'use client'

import { Game } from '@/types/game'
import { formatPrice, formatDiscountedPrice } from '@/utils'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { ShoppingCart, Star } from 'lucide-react'
import Image from 'next/image'
import Link from 'next/link'
import { useCartStore } from '@/stores/cart-store'
import { WishlistButton } from '@/components/wishlist-button'

interface GameCardProps {
  game: Game
}

export function GameCard({ game }: GameCardProps) {
  const addItem = useCartStore((state) => state.addItem)
  const discountedPrice = formatDiscountedPrice(game.price, game.discount)
  const originalPrice = formatPrice(game.price)
  
  const handleAddToCart = (e: React.MouseEvent) => {
    e.preventDefault()
    e.stopPropagation()
    addItem(game)
  }

  return (
    <div className="group relative flex flex-col overflow-hidden rounded-xl border bg-card transition-all hover:shadow-lg hover:-translate-y-1">
      <div className="relative aspect-video overflow-hidden bg-muted">
        <Image
          src={game.imageUrl}
          alt={game.title}
          fill
          className="object-cover transition-transform group-hover:scale-105"
          sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
        />
        
        <div className="absolute top-3 left-3 flex gap-2">
          {game.isNew && (
            <Badge className="bg-green-600 hover:bg-green-700">New</Badge>
          )}
          {game.isOnSale && (
            <Badge className="bg-red-600 hover:bg-red-700">-{game.discount}%</Badge>
          )}
          {game.isTopSeller && (
            <Badge className="bg-blue-600 hover:bg-blue-700">Top Seller</Badge>
          )}
        </div>

        <div className="absolute top-3 right-3">
          <WishlistButton gameId={game.id} size="icon" className="bg-background/90 backdrop-blur" />
        </div>
      </div>
      
      <div className="flex flex-1 flex-col p-4">
        <div className="mb-2 flex items-start justify-between">
          <div>
            <h3 className="font-semibold leading-tight line-clamp-1">
               <Link href={`/game/${game.id}`} className="hover:text-primary">
                {game.title}
              </Link>
            </h3>
            <p className="text-sm text-muted-foreground">{game.developer}</p>
          </div>
          
          <div className="flex items-center gap-1">
             <Star className="h-4 w-4 fill-current" />
            <span className="text-sm font-medium">{game.ratingScore.toFixed(1)}</span>
          </div>
        </div>
        
        <p className="mb-4 text-sm text-muted-foreground line-clamp-2 flex-1">
          {game.shortDescription}
        </p>
        
        <div className="mb-4 flex flex-wrap gap-1">
          {game.genres.slice(0, 2).map((genre) => (
            <Badge key={genre} variant="secondary" className="text-xs">
              {genre}
            </Badge>
          ))}
          {game.genres.length > 2 && (
            <Badge variant="secondary" className="text-xs">
              +{game.genres.length - 2}
            </Badge>
          )}
        </div>
        
        <div className="mt-auto flex items-center justify-between">
          <div className="flex flex-col">
            {game.discount > 0 ? (
              <>
                <span className="text-2xl font-bold">{discountedPrice}</span>
                <span className="text-sm text-muted-foreground line-through">
                  {originalPrice}
                </span>
              </>
            ) : (
              <span className="text-2xl font-bold">{originalPrice}</span>
            )}
          </div>
          
          <Button size="sm" className="gap-2" onClick={handleAddToCart}>
            <ShoppingCart className="h-4 w-4" />
            Add to Cart
          </Button>
        </div>
      </div>
    </div>
  )
}
