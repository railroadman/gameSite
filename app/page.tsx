import { Header } from '@/components/header'
import { Hero } from '@/components/hero'
import { GameGrid } from '@/components/game-grid'
import { Footer } from '@/components/footer'
import { getNewGames, getTopSellers, getOnSaleGames } from '@/lib/games-repository'

export default async function Home() {
  const [newGames, topSellers, onSaleGames] = await Promise.all([
    getNewGames(),
    getTopSellers(),
    getOnSaleGames(),
  ])

  return (
    <div className="flex min-h-screen flex-col">
      <Header />
      
      <main className="flex-1 container mx-auto px-4 py-8">
        <div className="space-y-12">
          <Hero />
          
          <section>
            <GameGrid
              games={newGames}
              title="New Releases"
              description="Discover the latest games just added to our catalog"
              enableViewToggle
              defaultViewMode="grid"
            />
          </section>
          
          <section>
            <GameGrid
              games={topSellers}
              title="Top Sellers"
              description="The most popular games this week"
              enableViewToggle
              defaultViewMode="grid"
            />
          </section>
          
          <section>
            <GameGrid
              games={onSaleGames}
              title="On Sale"
              description="Great deals on popular titles"
              enableViewToggle
              defaultViewMode="grid"
            />
          </section>
          
          <section className="rounded-2xl border bg-gradient-to-r from-primary/10 to-primary/5 p-8">
            <div className="max-w-2xl">
              <h2 className="text-3xl font-bold mb-4">Why Choose GameHub?</h2>
              <p className="text-lg text-muted-foreground mb-6">
                We offer the best selection of digital games with instant delivery, 
                competitive prices, and a community-driven review system.
              </p>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <div className="space-y-2">
                  <div className="text-2xl font-bold text-primary">10,000+</div>
                  <div className="text-sm text-muted-foreground">Games Available</div>
                </div>
                <div className="space-y-2">
                  <div className="text-2xl font-bold text-primary">24/7</div>
                  <div className="text-sm text-muted-foreground">Instant Delivery</div>
                </div>
                <div className="space-y-2">
                  <div className="text-2xl font-bold text-primary">4.8★</div>
                  <div className="text-sm text-muted-foreground">Average Rating</div>
                </div>
              </div>
            </div>
          </section>
        </div>
      </main>
      
      <Footer />
    </div>
  )
}
