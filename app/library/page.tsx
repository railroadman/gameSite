import { redirect } from 'next/navigation'
import { Header } from '@/components/header'
import { auth } from '@/lib/auth'
import { resolveLocalUserId } from '@/lib/session-user'
import { getTopSellers } from '@/lib/games-repository'
import { getUserLibraryGames } from '@/lib/library-repository'
import { LibraryShell } from '@/components/library-shell'

export default async function LibraryPage() {
  const session = await auth()
  const localUserId = await resolveLocalUserId(session?.user)

  if (!localUserId) {
    redirect('/auth/signin')
  }

  const [libraryItems, topSellers] = await Promise.all([
    getUserLibraryGames(localUserId),
    getTopSellers(),
  ])

  const ownedIds = new Set(libraryItems.map((item) => item.game.id))
  const recommendations = topSellers.filter((game) => !ownedIds.has(game.id)).slice(0, 10)
  return (
    <div className="min-h-screen bg-[#111822] text-[#d6e0ee]">
      <Header />
      <LibraryShell
        userName={session?.user?.name || 'Profile'}
        userId={localUserId}
        libraryItems={libraryItems.map((item) => ({
          game: item.game,
          acquiredAt: new Date(item.acquiredAt).toISOString(),
          isInstalled: item.isInstalled,
          playtimeMinutes: item.playtimeMinutes,
          lastPlayedAt: item.lastPlayedAt ? new Date(item.lastPlayedAt).toISOString() : null,
        }))}
        recommendations={recommendations}
      />
    </div>
  )
}
