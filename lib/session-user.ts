import { createUser, findUserByEmail } from '@/lib/users-repository'

interface SessionLikeUser {
  id?: string | null
  email?: string | null
  name?: string | null
  image?: string | null
}

export async function resolveLocalUserId(sessionUser?: SessionLikeUser | null): Promise<string | null> {
  if (!sessionUser?.email) {
    return null
  }

  const existingUser = await findUserByEmail(sessionUser.email)
  if (existingUser) {
    return existingUser.id
  }

  const createdUser = await createUser({
    email: sessionUser.email,
    name: sessionUser.name || undefined,
    image: sessionUser.image || undefined,
    provider: 'google',
    providerId: sessionUser.id || sessionUser.email,
  })

  return createdUser.id
}
