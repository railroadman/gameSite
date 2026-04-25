import { NextRequest, NextResponse } from 'next/server'
import { auth } from '@/lib/auth'
import { resolveLocalUserId } from '@/lib/session-user'
import { updateLibraryGameStats } from '@/lib/library-repository'

export async function PATCH(request: NextRequest) {
  try {
    const session = await auth()
    const userId = await resolveLocalUserId(session?.user)

    if (!userId) {
      return NextResponse.json({ error: 'Authentication required' }, { status: 401 })
    }

    const body = await request.json().catch(() => ({}))
    const gameId = typeof body.gameId === 'string' ? body.gameId : null
    const isInstalled = typeof body.isInstalled === 'boolean' ? body.isInstalled : undefined
    const playtimeMinutesDelta =
      typeof body.playtimeMinutesDelta === 'number' ? body.playtimeMinutesDelta : undefined

    if (!gameId) {
      return NextResponse.json({ error: 'gameId is required' }, { status: 400 })
    }

    if (isInstalled === undefined && playtimeMinutesDelta === undefined) {
      return NextResponse.json({ error: 'No library stats fields to update' }, { status: 400 })
    }

    const updated = await updateLibraryGameStats(userId, gameId, {
      isInstalled,
      playtimeMinutesDelta,
    })

    return NextResponse.json({ success: true, stats: updated })
  } catch (error) {
    if (error instanceof Error && error.message.includes('not in user library')) {
      return NextResponse.json({ error: error.message }, { status: 403 })
    }

    console.error('Error updating library stats:', error)
    return NextResponse.json({ error: 'Failed to update library stats' }, { status: 500 })
  }
}
