'use client'

import { useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { ShoppingCart } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { useCartStore } from '@/stores/cart-store'

export function Cart() {
  const router = useRouter()
  
  const {
    getTotalItems,
    initialize,
  } = useCartStore()

  const totalItems = getTotalItems()

  useEffect(() => {
    initialize()
  }, [initialize])

  return (
    <Button
      variant="ghost"
      size="icon"
      className="relative"
      onClick={() => router.push('/basket')}
      aria-label="Open basket page"
    >
      <ShoppingCart className="h-5 w-5" />
      {totalItems > 0 && (
        <Badge className="absolute -top-1 -right-1 h-5 w-5 p-0 flex items-center justify-center text-xs">
          {totalItems}
        </Badge>
      )}
    </Button>
  )
}
