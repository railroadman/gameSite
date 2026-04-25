import { NextRequest, NextResponse } from 'next/server'
import { auth } from '@/lib/auth'
import { resolveLocalUserId } from '@/lib/session-user'
import {
  addGameToWishlist,
  getWishlistByUserId,
  removeGameFromWishlist,
} from '@/lib/wishlist-repository'

export async function GET() {
  try {
    const session = await auth()
    const userId = await resolveLocalUserId(session?.user)

    if (!userId) {
      return NextResponse.json({ error: 'Authentication required' }, { status: 401 })
    }

    const items = await getWishlistByUserId(userId)
    return NextResponse.json({
      items,
      gameIds: items.map((item) => item.gameId),
    })
  } catch (error) {
    console.error('Error fetching wishlist:', error)
    return NextResponse.json({ error: 'Failed to fetch wishlist' }, { status: 500 })
  }
}

export async function POST(request: NextRequest) {
  try {
    const session = await auth()
    const userId = await resolveLocalUserId(session?.user)

    if (!userId) {
      return NextResponse.json({ error: 'Authentication required' }, { status: 401 })
    }

    const body = await request.json()
    const gameId = body?.gameId

    if (!gameId) {
      return NextResponse.json({ error: 'gameId is required' }, { status: 400 })
    }

    await addGameToWishlist(userId, gameId)
    return NextResponse.json({ success: true })
  } catch (error) {
    if (error instanceof Error && error.message.includes('Game not found')) {
      return NextResponse.json({ error: error.message }, { status: 404 })
    }
    console.error('Error adding to wishlist:', error)
    return NextResponse.json({ error: 'Failed to add to wishlist' }, { status: 500 })
  }
}

export async function DELETE(request: NextRequest) {
  try {
    const session = await auth()
    const userId = await resolveLocalUserId(session?.user)

    if (!userId) {
      return NextResponse.json({ error: 'Authentication required' }, { status: 401 })
    }

    const { searchParams } = new URL(request.url)
    const gameId = searchParams.get('gameId')

    if (!gameId) {
      return NextResponse.json({ error: 'gameId query parameter is required' }, { status: 400 })
    }

    await removeGameFromWishlist(userId, gameId)
    return NextResponse.json({ success: true })
  } catch (error) {
    console.error('Error removing from wishlist:', error)
    return NextResponse.json({ error: 'Failed to remove from wishlist' }, { status: 500 })
  }
}
