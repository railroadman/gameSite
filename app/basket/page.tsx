'use client'

import Link from 'next/link'
import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import { ShoppingCart, Trash2, Loader2, AlertCircle } from 'lucide-react'
import { Header } from '@/components/header'
import { Footer } from '@/components/footer'
import { Button } from '@/components/ui/button'
import { buttonVariants } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Separator } from '@/components/ui/separator'
import { Alert, AlertDescription } from '@/components/ui/alert'
import { Input } from '@/components/ui/input'
import { Checkbox } from '@/components/ui/checkbox'
import { Label } from '@/components/ui/label'
import { cn } from '@/lib/utils'
import { formatPrice } from '@/utils'
import { useCartStore } from '@/stores/cart-store'

const EMAIL_REGEX = /^\S+@\S+\.\S+$/

export default function BasketPage() {
  const router = useRouter()
  const [isCheckingOut, setIsCheckingOut] = useState(false)
  const [checkoutNotice, setCheckoutNotice] = useState<{ type: 'success' | 'error'; message: string } | null>(null)
  const [isGiftCheckout, setIsGiftCheckout] = useState(false)
  const [giftRecipientEmail, setGiftRecipientEmail] = useState('')

  const {
    items,
    basketId,
    removeItem,
    clearCart,
    getTotalItems,
    getSubtotal,
    getTotal,
    isLoading,
    error,
    initialize,
    syncWithServer,
    clearError,
  } = useCartStore()

  const totalItems = getTotalItems()
  const subtotal = getSubtotal()
  const total = getTotal()
  const trimmedGiftEmail = giftRecipientEmail.trim()
  const giftEmailError =
    isGiftCheckout && trimmedGiftEmail.length > 0 && !EMAIL_REGEX.test(trimmedGiftEmail)
      ? 'Enter a valid recipient email.'
      : null

  useEffect(() => {
    initialize()
  }, [initialize])

  useEffect(() => {
    if (!basketId) {
      return
    }
    syncWithServer()
  }, [basketId, syncWithServer])

  const handleCheckout = async () => {
    if (isGiftCheckout && !giftRecipientEmail.trim()) {
      setCheckoutNotice({ type: 'error', message: 'Enter recipient email for gift checkout.' })
      return
    }

    if (isGiftCheckout && giftEmailError) {
      setCheckoutNotice({ type: 'error', message: giftEmailError })
      return
    }

    setCheckoutNotice(null)
    setIsCheckingOut(true)

    try {
      const response = await fetch('/api/basket/checkout', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          giftRecipientEmail: isGiftCheckout ? giftRecipientEmail.trim() : undefined,
        }),
      })

      const data = await response.json()

      if (!response.ok) {
        throw new Error(data.error || 'Failed to process checkout')
      }

      setCheckoutNotice({
        type: 'success',
        message: `${data.message || `Order #${data.order.id} created successfully`}. Redirecting to profile...`,
      })
      await syncWithServer()
      setTimeout(() => {
        router.push('/profile')
      }, 1200)
    } catch (error) {
      setCheckoutNotice({
        type: 'error',
        message: error instanceof Error ? error.message : 'Failed to process checkout',
      })
    } finally {
      setIsCheckingOut(false)
    }
  }

  return (
    <div className="flex min-h-screen flex-col">
      <Header />

      <main className="flex-1 container mx-auto px-4 py-8">
        <div className="mb-8 flex flex-wrap items-center gap-3">
          <h1 className="text-3xl font-bold">Your Basket</h1>
          {totalItems > 0 && <Badge variant="secondary">{totalItems} items</Badge>}
        </div>

        {error && (
          <Alert variant="destructive" className="mb-6">
            <AlertCircle className="h-4 w-4" />
            <AlertDescription className="flex items-center justify-between gap-4">
              <span>{error}</span>
              <Button variant="ghost" size="sm" onClick={clearError}>Dismiss</Button>
            </AlertDescription>
          </Alert>
        )}

        {checkoutNotice && (
          <Alert variant={checkoutNotice.type === 'error' ? 'destructive' : 'default'} className="mb-6">
            <AlertDescription>{checkoutNotice.message}</AlertDescription>
          </Alert>
        )}

        {isLoading ? (
          <div className="rounded-xl border p-16 text-center">
            <Loader2 className="mx-auto mb-4 h-10 w-10 animate-spin text-muted-foreground" />
            <p className="text-muted-foreground">Loading basket...</p>
          </div>
        ) : items.length === 0 ? (
          <div className="rounded-xl border p-16 text-center">
            <ShoppingCart className="mx-auto mb-4 h-12 w-12 text-muted-foreground" />
            <h2 className="mb-2 text-xl font-semibold">Your basket is empty</h2>
            <p className="mb-6 text-muted-foreground">Add some games from the catalog.</p>
            <Link href="/catalog" className={buttonVariants()}>
              Go to catalog
            </Link>
          </div>
        ) : (
          <div className="grid gap-6 lg:grid-cols-[1fr_360px]">
            <section className="space-y-4">
              {items.map((item) => (
                <article key={item.id} className="rounded-lg border p-4">
                  <div className="flex gap-4">
                    <div className="h-20 w-28 overflow-hidden rounded-md bg-muted shrink-0">
                      <img
                        src={item.imageUrl}
                        alt={item.title}
                        className="h-full w-full object-cover"
                      />
                    </div>

                    <div className="min-w-0 flex-1">
                      <div className="mb-1 flex items-start justify-between gap-3">
                        <h3 className="truncate font-semibold">{item.title}</h3>
                        <Button
                          variant="ghost"
                          size="icon"
                          className="h-8 w-8"
                          onClick={() => removeItem(item.id)}
                          disabled={isLoading}
                        >
                          <Trash2 className="h-4 w-4" />
                        </Button>
                      </div>

                      <p className="mb-3 text-sm text-muted-foreground">
                        {formatPrice(item.price)} {item.discount > 0 && `-${item.discount}%`}
                      </p>

                      <div className="flex items-center justify-between gap-4">
                        <Badge variant="outline">{item.quantity} copy</Badge>

                        <span className="font-semibold">
                          {formatPrice(item.price * (1 - item.discount / 100) * item.quantity)}
                        </span>
                      </div>
                    </div>
                  </div>
                </article>
              ))}
            </section>

            <aside className="h-fit rounded-lg border p-5">
              <h2 className="mb-4 text-lg font-semibold">Order Summary</h2>
              <div className="space-y-3 text-sm">
                <div className="flex justify-between">
                  <span>Subtotal</span>
                  <span>{formatPrice(subtotal)}</span>
                </div>
                <div className="flex justify-between">
                  <span>Tax (estimated)</span>
                  <span>{formatPrice(subtotal * 0.1)}</span>
                </div>
                <Separator />
                <div className="flex justify-between text-base font-semibold">
                  <span>Total</span>
                  <span>{formatPrice(total)}</span>
                </div>
              </div>

              <div className="mt-5 space-y-2">
                <Button className="w-full" onClick={handleCheckout} disabled={isLoading || isCheckingOut}>
                  {isCheckingOut ? 'Processing...' : isGiftCheckout ? 'Buy as Gift' : 'Proceed to Checkout'}
                </Button>
                <div className="rounded-md border p-3 space-y-3">
                  <div className="flex items-center gap-2">
                    <Checkbox
                      id="gift-checkout"
                      checked={isGiftCheckout}
                      onCheckedChange={(checked) => {
                        const enabled = Boolean(checked)
                        setIsGiftCheckout(enabled)
                        if (!enabled) {
                          setGiftRecipientEmail('')
                        }
                      }}
                      disabled={isLoading || isCheckingOut}
                    />
                    <Label htmlFor="gift-checkout">This is a gift</Label>
                  </div>

                  {isGiftCheckout && (
                    <>
                      <Input
                        type="email"
                        value={giftRecipientEmail}
                        onChange={(event) => setGiftRecipientEmail(event.target.value)}
                        placeholder="Recipient email"
                        aria-invalid={Boolean(giftEmailError)}
                        disabled={isLoading || isCheckingOut}
                      />
                      {giftEmailError && (
                        <p className="text-xs text-destructive">{giftEmailError}</p>
                      )}
                      <p className="text-xs text-muted-foreground">
                        Gift mode is required if you already own any game in this order.
                      </p>
                    </>
                  )}
                </div>
                <Button variant="outline" className="w-full" onClick={clearCart} disabled={isLoading || isCheckingOut}>
                  Clear Basket
                </Button>
                <Link
                  href="/catalog"
                  className={cn(buttonVariants({ variant: 'ghost' }), 'w-full justify-center')}
                >
                  Continue Shopping
                </Link>
              </div>
            </aside>
          </div>
        )}
      </main>

      <Footer />
    </div>
  )
}
