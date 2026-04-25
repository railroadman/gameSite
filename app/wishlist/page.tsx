import { redirect } from 'next/navigation'
import { Heart } from 'lucide-react'
import { auth } from '@/lib/auth'
import { Header } from '@/components/header'
import { Footer } from '@/components/footer'
import { WishlistContent } from '@/components/wishlist-content'
import { resolveLocalUserId } from '@/lib/session-user'
import { getWishlistByUserId } from '@/lib/wishlist-repository'

export default async function WishlistPage() {
  const session = await auth()
  const userId = await resolveLocalUserId(session?.user)

  if (!userId) {
    redirect('/auth/signin')
  }

  const wishlistItems = await getWishlistByUserId(userId)
  const games = wishlistItems.map((item) => item.game)

  return (
    <div className="flex min-h-screen flex-col">
      <Header />

      <main className="flex-1 container mx-auto px-4 py-8">
        <div className="mb-8 flex items-center gap-3">
          <Heart className="h-7 w-7 text-red-500" />
          <div>
            <h1 className="text-3xl font-bold">My Wishlist</h1>
            <p className="text-muted-foreground">Games you saved for later.</p>
          </div>
        </div>

        <WishlistContent games={games} />
      </main>

      <Footer />
    </div>
  )
}
