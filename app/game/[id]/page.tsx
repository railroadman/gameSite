import { Footer } from '@/components/footer'
import { Header } from '@/components/header'
import { AddToCartButton } from '@/components/add-to-cart-button'
import { WishlistButton } from '@/components/wishlist-button'
import { Badge } from '@/components/ui/badge'
import { Separator } from '@/components/ui/separator'
import { getGameById } from '@/lib/games-repository'
import { formatDate, formatDiscountedPrice, formatPrice } from '@/utils'
import { Calendar, Check, Star, Tag, Users } from 'lucide-react'
import Image from 'next/image'
import { notFound } from 'next/navigation'

interface GamePageProps {
  params: Promise<{ id: string }>
}

export async function generateStaticParams() {
  return []
}

export default async function GamePage({ params }: GamePageProps) {
  const { id } = await params
  const game = await getGameById(id)

  if (!game) {
    notFound()
  }

  const discountedPrice = formatDiscountedPrice(game.price, game.discount)
  const originalPrice = formatPrice(game.price)

  return (
    <div className="flex min-h-screen flex-col">
      <Header />
      
      <main className="flex-1">
        <div className="bg-gradient-to-b from-muted/20 to-background py-8">
          <div className="container mx-auto px-4">
            <div className="flex flex-col lg:flex-row gap-8">
              <div className="lg:w-2/3">
                <div className="rounded-xl overflow-hidden bg-card border shadow-lg">
                  <div className="relative aspect-video bg-gradient-to-br from-primary/10 to-primary/5">
                    <Image
                      src={game.imageUrl}
                      alt={game.title}
                      fill
                      className="object-cover"
                      priority
                    />
                    <div className="absolute top-4 left-4 flex gap-2">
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
                  </div>
                </div>

                <div className="mt-8">
                  <h1 className="text-4xl font-bold mb-4">{game.title}</h1>
                  
                  <div className="flex flex-wrap items-center gap-4 mb-6">
                    <div className="flex items-center gap-2">
                      <div  className="flex items-center gap-1">
                        <Star className="h-5 w-5 fill-current" />
                        <span className="font-bold">{game.ratingScore.toFixed(1)}</span>
                      </div>
                      <span className="text-muted-foreground">
                        ({game.reviewCount.toLocaleString()} reviews)
                      </span>
                    </div>
                    
                    <div className="flex items-center gap-2 text-muted-foreground">
                      <Calendar className="h-4 w-4" />
                      <span>Released {formatDate(game.releaseDate)}</span>
                    </div>
                    
                    <div className="flex items-center gap-2 text-muted-foreground">
                      <Users className="h-4 w-4" />
                      <span>Rating: {game.rating}</span>
                    </div>
                  </div>

                  <div className="prose max-w-none">
                    <h2 className="text-2xl font-bold mb-4">About This Game</h2>
                    <p className="text-lg mb-6">{game.description}</p>
                    
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">
                      <div>
                        <h3 className="font-semibold mb-3">Genres</h3>
                        <div className="flex flex-wrap gap-2">
                          {game.genres.map((genre) => (
                            <Badge key={genre} variant="secondary">
                              {genre}
                            </Badge>
                          ))}
                        </div>
                      </div>
                      
                      <div>
                        <h3 className="font-semibold mb-3">Platforms</h3>
                        <div className="flex flex-wrap gap-2">
                          {game.platforms.map((platform) => (
                            <Badge key={platform} variant="secondary">
                              {platform}
                            </Badge>
                          ))}
                        </div>
                      </div>
                    </div>

                    <div className="mb-8">
                      <h3 className="font-semibold mb-3">Features</h3>
                      <ul className="space-y-2">
                        {game.features.map((feature, index) => (
                          <li key={index} className="flex items-center gap-2">
                            <Check className="h-4 w-4 text-green-600" />
                            <span>{feature}</span>
                          </li>
                        ))}
                      </ul>
                    </div>

                    <div className="mb-8">
                      <h3 className="font-semibold mb-3">Tags</h3>
                      <div className="flex flex-wrap gap-2">
                        {game.tags.map((tag) => (
                          <Badge key={tag} variant="outline">
                            <Tag className="h-3 w-3 mr-1" />
                            {tag}
                          </Badge>
                        ))}
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              <div className="lg:w-1/3">
                <div className="sticky top-24 rounded-xl border bg-card p-6 shadow-lg">
                  <div className="mb-6">
                    {game.discount > 0 ? (
                      <>
                        <div className="flex items-end gap-2 mb-2">
                          <span className="text-4xl font-bold">{discountedPrice}</span>
                          <span className="text-xl text-muted-foreground line-through">
                            {originalPrice}
                          </span>
                          <Badge className="bg-red-600 hover:bg-red-700">
                            -{game.discount}%
                          </Badge>
                        </div>
                        <p className="text-sm text-muted-foreground">
                          Sale ends soon
                        </p>
                      </>
                    ) : (
                      <span className="text-4xl font-bold">{originalPrice}</span>
                    )}
                  </div>

                  <div className="space-y-4">
                    <AddToCartButton game={game} />
                    <WishlistButton gameId={game.id} size="lg" className="w-full" />
                  </div>

                  <Separator className="my-6" />

                  <div className="space-y-4">
                    <div>
                      <h4 className="font-semibold mb-2">Developer</h4>
                      <p className="text-muted-foreground">{game.developer}</p>
                    </div>
                    
                    <div>
                      <h4 className="font-semibold mb-2">Publisher</h4>
                      <p className="text-muted-foreground">{game.publisher}</p>
                    </div>
                    
                    <div>
                      <h4 className="font-semibold mb-2">Release Date</h4>
                      <p className="text-muted-foreground">{formatDate(game.releaseDate)}</p>
                    </div>
                  </div>

                  <div className="mt-8 p-4 rounded-lg bg-muted/50">
                    <h4 className="font-semibold mb-2">Purchase includes</h4>
                    <ul className="space-y-2 text-sm">
                      <li className="flex items-center gap-2">
                        <Check className="h-4 w-4 text-green-600" />
                        <span>Full game license</span>
                      </li>
                      <li className="flex items-center gap-2">
                        <Check className="h-4 w-4 text-green-600" />
                        <span>Future updates</span>
                      </li>
                      <li className="flex items-center gap-2">
                        <Check className="h-4 w-4 text-green-600" />
                        <span>Steam Cloud saves</span>
                      </li>
                      <li className="flex items-center gap-2">
                        <Check className="h-4 w-4 text-green-600" />
                        <span>Achievements</span>
                      </li>
                    </ul>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </main>
      
      <Footer />
    </div>
  )
}
