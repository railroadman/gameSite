'use client'

import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import { useSession } from 'next-auth/react'
import { Heart } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { cn } from '@/lib/utils'
import { useWishlistStore } from '@/stores/wishlist-store'

interface WishlistButtonProps {
  gameId: string
  size?: 'sm' | 'default' | 'lg' | 'icon'
  className?: string
}

export function WishlistButton({ gameId, size = 'icon', className }: WishlistButtonProps) {
  const router = useRouter()
  const { status } = useSession()
  const [isPending, setIsPending] = useState(false)

  const gameIds = useWishlistStore((state) => state.gameIds)
  const initialize = useWishlistStore((state) => state.initialize)
  const toggle = useWishlistStore((state) => state.toggle)
  const reset = useWishlistStore((state) => state.reset)

  const isWishlisted = gameIds.includes(gameId)

  useEffect(() => {
    if (status === 'authenticated') {
      initialize()
      return
    }

    if (status === 'unauthenticated') {
      reset()
    }
  }, [status, initialize, reset])

  const handleToggle = async (event: React.MouseEvent) => {
    event.preventDefault()
    event.stopPropagation()

    if (status !== 'authenticated') {
      router.push('/auth/signin')
      return
    }

    setIsPending(true)
    try {
      await toggle(gameId)
    } catch {
      // Error is already stored in wishlist store; keep UI stable.
    } finally {
      setIsPending(false)
    }
  }

  return (
    <Button
      variant={isWishlisted ? 'default' : 'outline'}
      size={size}
      onClick={handleToggle}
      className={cn(className, isWishlisted && 'bg-red-600 text-white hover:bg-red-700')}
      disabled={isPending}
      aria-label={isWishlisted ? 'Remove from wishlist' : 'Add to wishlist'}
    >
      <Heart className={cn('h-4 w-4', isWishlisted && 'fill-current')} />
      {size !== 'icon' && (isWishlisted ? 'In Wishlist' : 'Add to Wishlist')}
    </Button>
  )
}
