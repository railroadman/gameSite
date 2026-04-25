'use client'

import { useEffect, useMemo, useState } from 'react'
import Image from 'next/image'
import Link from 'next/link'
import { ChevronRight, Clock3, HardDrive, Library, Search, Star } from 'lucide-react'
import { Badge } from '@/components/ui/badge'
import { Input } from '@/components/ui/input'
import { Button } from '@/components/ui/button'
import { Game } from '@/types/game'

interface LibraryShellProps {
  userName: string
  userId: string
  libraryItems: Array<{
    game: Game
    acquiredAt: string
    isInstalled: boolean
    playtimeMinutes: number
    lastPlayedAt: string | null
  }>
  recommendations: Game[]
}

type LibraryFilter = 'all' | 'installed' | 'favorites'

function formatRelativeDate(date: string): string {
  const days = Math.max(1, Math.floor((Date.now() - new Date(date).getTime()) / (1000 * 60 * 60 * 24)))
  if (days === 1) {
    return 'Yesterday'
  }
  if (days < 7) {
    return `${days} days ago`
  }
  const weeks = Math.floor(days / 7)
  return `${weeks} week${weeks > 1 ? 's' : ''} ago`
}

function formatHours(hours: number): string {
  return `${hours.toFixed(1)}h`
}

export function LibraryShell({ userName, userId, libraryItems, recommendations }: LibraryShellProps) {
  const [filter, setFilter] = useState<LibraryFilter>('all')
  const [searchQuery, setSearchQuery] = useState('')
  const [favorites, setFavorites] = useState<string[]>([])
  const [items, setItems] = useState(libraryItems)

  useEffect(() => {
    setItems(libraryItems)
  }, [libraryItems])

  useEffect(() => {
    const key = `library-favorites:${userId}`
    const raw = window.localStorage.getItem(key)
    if (!raw) {
      return
    }
    try {
      const parsed = JSON.parse(raw)
      if (Array.isArray(parsed)) {
        setFavorites(parsed)
      }
    } catch {
      setFavorites([])
    }
  }, [userId])

  const toggleFavorite = (gameId: string) => {
    setFavorites((prev) => {
      const next = prev.includes(gameId) ? prev.filter((id) => id !== gameId) : [...prev, gameId]
      window.localStorage.setItem(`library-favorites:${userId}`, JSON.stringify(next))
      return next
    })
  }

  const updateRemoteStats = async (
    gameId: string,
    payload: { isInstalled?: boolean; playtimeMinutesDelta?: number }
  ) => {
    const response = await fetch('/api/library/stats', {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ gameId, ...payload }),
    })

    if (!response.ok) {
      throw new Error('Failed to update library stats')
    }
  }

  const toggleInstalled = async (gameId: string) => {
    const target = items.find((item) => item.game.id === gameId)
    if (!target) {
      return
    }

    const nextInstalled = !target.isInstalled
    setItems((prev) =>
      prev.map((item) =>
        item.game.id === gameId
          ? {
              ...item,
              isInstalled: nextInstalled,
            }
          : item
      )
    )

    try {
      await updateRemoteStats(gameId, { isInstalled: nextInstalled })
    } catch {
      setItems((prev) =>
        prev.map((item) =>
          item.game.id === gameId
            ? {
                ...item,
                isInstalled: !nextInstalled,
              }
            : item
        )
      )
    }
  }

  const addPlaytime = async (gameId: string, minutes: number) => {
    if (minutes === 0) {
      return
    }

    setItems((prev) =>
      prev.map((item) =>
        item.game.id === gameId
          ? {
              ...item,
              playtimeMinutes: Math.max(0, item.playtimeMinutes + minutes),
              lastPlayedAt: minutes > 0 ? new Date().toISOString() : item.lastPlayedAt,
            }
          : item
      )
    )

    try {
      await updateRemoteStats(gameId, { playtimeMinutesDelta: minutes })
    } catch {
      setItems((prev) =>
        prev.map((item) =>
          item.game.id === gameId
            ? {
                ...item,
                playtimeMinutes: Math.max(0, item.playtimeMinutes - minutes),
              }
            : item
        )
      )
    }
  }

  const searchLower = searchQuery.trim().toLowerCase()
  const filteredItems = useMemo(() => {
    return items.filter((item) => {
      const matchesSearch =
        searchLower.length === 0 ||
        item.game.title.toLowerCase().includes(searchLower) ||
        item.game.developer.toLowerCase().includes(searchLower)

      if (!matchesSearch) {
        return false
      }

      if (filter === 'installed') {
        return item.isInstalled
      }
      if (filter === 'favorites') {
        return favorites.includes(item.game.id)
      }
      return true
    })
  }, [items, filter, searchLower, favorites])

  const recentItems = filteredItems.slice(0, 10)
  const newsItems = filteredItems.slice(0, 6)

  return (
    <main className="mx-auto max-w-[1700px] px-3 py-4 md:px-6">
      <div className="mb-4 flex items-center gap-6 border-b border-white/10 pb-3 text-sm uppercase tracking-wide text-slate-300">
        <Link href="/" className="hover:text-white">Store</Link>
        <span className="border-b-2 border-cyan-400 pb-1 font-semibold text-cyan-300">Library</span>
        <Link href="/wishlist" className="hover:text-white">Wishlist</Link>
        <Link href="/profile" className="hover:text-white">{userName}</Link>
      </div>

      <div className="mb-4 sticky top-20 z-20 rounded-md border border-white/10 bg-[#121c2acc] p-2 backdrop-blur">
        <div className="flex flex-wrap gap-2">
            <Button
              size="sm"
              variant={filter === 'all' ? 'default' : 'outline'}
              onClick={() => setFilter('all')}
            >
            All Games ({items.length})
          </Button>
            <Button
              size="sm"
              variant={filter === 'installed' ? 'default' : 'outline'}
              onClick={() => setFilter('installed')}
            >
              <HardDrive className="mr-1 h-4 w-4" />
            Installed ({items.filter((item) => item.isInstalled).length})
          </Button>
          <Button
            size="sm"
            variant={filter === 'favorites' ? 'default' : 'outline'}
            onClick={() => setFilter('favorites')}
          >
            <Star className="mr-1 h-4 w-4" />
            Favorites ({favorites.length})
          </Button>
        </div>
      </div>

      <div className="grid gap-4 lg:grid-cols-[260px_1fr]">
        <aside className="rounded-md border border-white/10 bg-[#182230] p-3 lg:sticky lg:top-36 lg:h-[calc(100vh-11rem)] lg:overflow-y-auto">
          <div className="mb-3 flex items-center gap-2 rounded bg-[#0f1722] px-2 py-2 text-xs text-slate-300">
            <Search className="h-4 w-4" />
            <Input
              value={searchQuery}
              onChange={(event) => setSearchQuery(event.target.value)}
              placeholder="Search library"
              className="h-7 border-0 bg-transparent px-0 text-xs shadow-none focus-visible:ring-0"
            />
          </div>
          <p className="mb-2 text-xs uppercase text-slate-400">Games</p>
          <div className="space-y-1">
            {filteredItems.length === 0 ? (
              <p className="rounded bg-[#121b27] px-2 py-2 text-sm text-slate-400">No games match your filters</p>
            ) : (
              filteredItems.map((item) => (
                <div key={item.game.id} className="group rounded bg-[#121b27] px-2 py-2 text-sm text-slate-200 transition-colors hover:bg-[#223142]">
                  <div className="flex items-center justify-between gap-2">
                    <Link href={`/game/${item.game.id}`} className="line-clamp-1">{item.game.title}</Link>
                    <div className="flex items-center gap-1">
                      <button
                        type="button"
                        onClick={() => toggleInstalled(item.game.id)}
                        className={`rounded px-1.5 py-0.5 text-[10px] ${item.isInstalled ? 'bg-emerald-700/40 text-emerald-200' : 'bg-slate-600/40 text-slate-200'}`}
                      >
                        {item.isInstalled ? 'Installed' : 'Cloud'}
                      </button>
                      <button
                        type="button"
                        onClick={() => toggleFavorite(item.game.id)}
                        className="opacity-70 hover:opacity-100"
                        aria-label="Toggle favorite"
                      >
                        <Star className={`h-3.5 w-3.5 ${favorites.includes(item.game.id) ? 'fill-yellow-400 text-yellow-400' : ''}`} />
                      </button>
                    </div>
                  </div>
                  <p className="mt-1 text-[11px] text-slate-400">Played {formatHours(item.playtimeMinutes / 60)}</p>
                </div>
              ))
            )}
          </div>
        </aside>

        <section className="space-y-6">
          <section className="rounded-md border border-white/10 bg-[#182230] p-3">
            <div className="mb-3 flex items-center justify-between">
              <h2 className="text-xl font-semibold">What&apos;s New</h2>
              <Link href="/catalog" className="inline-flex items-center gap-1 text-sm text-cyan-300 hover:text-cyan-200">
                Browse all
                <ChevronRight className="h-4 w-4" />
              </Link>
            </div>
            <div className="flex gap-3 overflow-x-auto pb-2">
              {(newsItems.length ? newsItems : recommendations.slice(0, 6)).map((item, index) => {
                const game = 'game' in item ? item.game : item
                const when = 'acquiredAt' in item ? formatRelativeDate(item.acquiredAt) : 'This week'
                return (
                  <Link key={game.id} href={`/game/${game.id}`} className="min-w-[280px] flex-1">
                    <article className="overflow-hidden rounded-md border border-white/10 bg-[#121a26]">
                      <div className="relative aspect-[16/7]">
                        <Image src={game.imageUrl} alt={game.title} fill className="object-cover" sizes="280px" />
                      </div>
                      <div className="p-2">
                        <p className="text-xs text-slate-400">{when}</p>
                        <p className="line-clamp-2 text-sm font-medium">{index % 2 === 0 ? `${game.title} maintenance update` : `${game.title} community highlights`}</p>
                      </div>
                    </article>
                  </Link>
                )
              })}
            </div>
          </section>

          <section className="rounded-md border border-white/10 bg-[#182230] p-3">
            <h3 className="mb-3 text-xl font-semibold">Recent Games</h3>
            <div className="flex gap-3 overflow-x-auto pb-2">
              {recentItems.map((item) => (
                <Link key={item.game.id} href={`/game/${item.game.id}`} className="min-w-[220px]">
                  <article className="overflow-hidden rounded-md border border-white/10 bg-[#111a27]">
                    <div className="relative aspect-[3/4]">
                      <Image src={item.game.imageUrl} alt={item.game.title} fill className="object-cover" sizes="220px" />
                    </div>
                    <div className="p-2">
                      <div className="mb-2 flex items-center justify-between gap-2">
                        <p className="line-clamp-1 text-sm font-medium">{item.game.title}</p>
                        <button
                          type="button"
                          onClick={(event) => {
                            event.preventDefault()
                            toggleFavorite(item.game.id)
                          }}
                          aria-label="Toggle favorite"
                        >
                          <Star className={`h-4 w-4 ${favorites.includes(item.game.id) ? 'fill-yellow-400 text-yellow-400' : 'text-slate-400'}`} />
                        </button>
                      </div>
                      <div className="rounded bg-gradient-to-r from-emerald-700/50 to-emerald-500/20 p-2">
                        <p className="flex items-center gap-1 text-xs text-emerald-100">
                          <Clock3 className="h-3.5 w-3.5" />
                          You played {formatHours(item.playtimeMinutes / 60)} in total
                        </p>
                        <div className="mt-2 flex gap-2">
                          <button
                            type="button"
                            className="rounded bg-black/30 px-2 py-1 text-[11px] hover:bg-black/45"
                            onClick={(event) => {
                              event.preventDefault()
                              addPlaytime(item.game.id, 30)
                            }}
                          >
                            +30m
                          </button>
                          <button
                            type="button"
                            className="rounded bg-black/30 px-2 py-1 text-[11px] hover:bg-black/45"
                            onClick={(event) => {
                              event.preventDefault()
                              addPlaytime(item.game.id, -30)
                            }}
                          >
                            -30m
                          </button>
                        </div>
                      </div>
                    </div>
                  </article>
                </Link>
              ))}
            </div>
          </section>

          <section className="rounded-md border border-white/10 bg-[#182230] p-3">
            <h3 className="mb-3 flex items-center gap-2 text-xl font-semibold">
              <Library className="h-5 w-5 text-cyan-300" />
              What To Play Next?
            </h3>
            <p className="mb-4 text-sm text-slate-400">Recommended by similarity to games in your library.</p>
            <div className="flex gap-3 overflow-x-auto pb-2">
              {recommendations.map((game) => (
                <Link key={game.id} href={`/game/${game.id}`} className="min-w-[220px]">
                  <article className="overflow-hidden rounded-md border border-white/10 bg-[#111a27]">
                    <div className="relative aspect-[16/9]">
                      <Image src={game.imageUrl} alt={game.title} fill className="object-cover" sizes="220px" />
                    </div>
                    <div className="space-y-2 p-2">
                      <p className="line-clamp-1 text-sm font-medium">{game.title}</p>
                      <div className="flex items-center gap-2">
                        {game.isOnSale && <Badge className="bg-emerald-700 text-white">-{game.discount}%</Badge>}
                        <span className="text-xs text-slate-300">{game.ratingScore.toFixed(1)} rating</span>
                      </div>
                    </div>
                  </article>
                </Link>
              ))}
            </div>
          </section>
        </section>
      </div>
    </main>
  )
}
