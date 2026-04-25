'use client'

import { Game } from '@/types/game'
import { Button } from '@/components/ui/button'
import { ShoppingCart, Loader2 } from 'lucide-react'
import { useCartStore } from '@/stores/cart-store'
import { useState } from 'react'

interface AddToCartButtonProps {
  game: Game
}

export function AddToCartButton({ game }: AddToCartButtonProps) {
  const addItem = useCartStore((state) => state.addItem)
  const isLoading = useCartStore((state) => state.isLoading)
  const [isAdding, setIsAdding] = useState(false)

  const handleAddToCart = async () => {
    setIsAdding(true)
    try {
      await addItem(game)
    } finally {
      setIsAdding(false)
    }
  }

  const isProcessing = isLoading || isAdding

  return (
    <Button 
      size="lg" 
      className="w-full gap-2" 
      onClick={handleAddToCart}
      disabled={isProcessing}
    >
      {isProcessing ? (
        <Loader2 className="h-5 w-5 animate-spin" />
      ) : (
        <ShoppingCart className="h-5 w-5" />
      )}
      {isProcessing ? 'Adding...' : 'Add to Cart'}
    </Button>
  )
}
