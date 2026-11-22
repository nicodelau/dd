import type { H3Event } from 'h3'
import { authenticateUser } from './auth'
import { diceRoomStore } from './diceRoomStore'

export interface RoomActor {
  userId: string
  userName: string
  role: 'DM' | 'Player'
}

/**
 * Resolves the authenticated actor and their authoritative role ('DM' | 'Player') inside the specified room.
 */
export async function resolveRoomActor(event: H3Event, roomCode: string): Promise<RoomActor> {
  if (!roomCode) {
    throw createError({ statusCode: 400, statusMessage: 'roomCode is required' })
  }

  let authUser: any = null
  try {
    authUser = await authenticateUser(event)
  } catch {
    throw createError({ statusCode: 401, statusMessage: 'Authentication required' })
  }

  const room = (await diceRoomStore.ensureRoomLoaded(roomCode)) || diceRoomStore.getRoom(roomCode)
  if (!room) {
    throw createError({ statusCode: 404, statusMessage: `Room ${roomCode} not found` })
  }

  const member = room.users.get(authUser.id)
  const effectiveRole: 'DM' | 'Player' =
    member?.role === 'DM' || authUser.role === 'DM' || authUser.role === 'ADMIN'
      ? 'DM'
      : 'Player'

  return {
    userId: authUser.id,
    userName: member?.name || authUser.username || 'Usuario',
    role: effectiveRole
  }
}

export function assertDmRole(actor: RoomActor, actionLabel: string): void {
  if (actor.role !== 'DM') {
    throw createError({
      statusCode: 403,
      statusMessage: `Solo el DM puede realizar: ${actionLabel}`
    })
  }
}
