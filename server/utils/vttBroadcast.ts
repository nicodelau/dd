import prisma from './prisma'
import { diceRoomStore } from './diceRoomStore'
import { vttBattleStore } from './vttBattleStore'
import { vttSceneStore } from './vttSceneStore'
import { vttMusicStore } from './vttMusicStore'
import type { DmHandout, VttDiceRollEvent } from '~/types/vtt'

function getOnlineUserIds(roomCode: string): Set<string> {
  const room = diceRoomStore.getRoom(roomCode)
  const online = new Set<string>()
  if (!room) return online
  for (const conn of room.socketConnections.values()) {
    if (conn.socket.connected) {
      online.add(conn.userId)
    }
  }
  return online
}

export function buildRoomRoster(roomCode: string, viewerRole?: 'DM' | 'Player', viewerUserId?: string) {
  const room = diceRoomStore.getRoom(roomCode)
  if (!room) return []
  const onlineIds = getOnlineUserIds(roomCode)

  return Array.from(room.users.values()).map(u => {
    const identity = vttSceneStore.getPlayerIdentity(roomCode, u.id)
    return {
      userId: u.id,
      name: u.name,
      characterName: identity?.name,
      avatar: identity?.avatar,
      role: u.role,
      isOnline: onlineIds.has(u.id),
      ...(viewerRole ? { stats: viewerRole === 'DM' || u.id === viewerUserId ? u.stats : undefined } : {})
    }
  })
}

export function broadcastRoomUsersToRoom(roomCode: string): void {
  const room = diceRoomStore.getRoom(roomCode)
  if (!room) return
  const users = buildRoomRoster(roomCode)
  for (const conn of room.socketConnections.values()) {
    if (!conn.socket.connected) continue
    conn.socket.emit('room:users_updated', { users })
  }
}

export async function ensureRoomVttLoaded(roomCode: string): Promise<void> {
  const room = diceRoomStore.getRoom(roomCode)
  if (room?.isPersistedInDb && room.id) {
    vttSceneStore.registerRoomDbId(roomCode, room.id)
    vttBattleStore.registerRoomDbId(roomCode, room.id)
    vttMusicStore.registerRoomDbId(roomCode, room.id)
    await Promise.all([
      vttSceneStore.ensureLoadedFromDb(roomCode, room.id),
      vttBattleStore.ensureLoadedFromDb(roomCode, room.id),
      vttMusicStore.ensureLoadedFromDb(roomCode, room.id)
    ])
  }
}

async function resolvePlayerDisplayIdentity(roomCode: string, userId: string, fallbackName: string): Promise<{ name: string; avatar?: string }> {
  const cached = vttSceneStore.getPlayerIdentity(roomCode, userId)
  if (cached?.name) return cached

  const battle = vttBattleStore.getBattleState(roomCode)
  const bp = battle?.participants.find(p => p.userId === userId || p.id === userId)
  if (bp?.name) {
    return { name: bp.name, avatar: bp.avatar }
  }

  try {
    const char = await prisma.character.findFirst({
      where: { userId },
      orderBy: { updatedAt: 'desc' },
      select: { name: true, avatar: true }
    })
    if (char?.name) {
      const resolved = { name: char.name, avatar: char.avatar || undefined }
      vttSceneStore.setPlayerIdentity(roomCode, userId, resolved)
      return resolved
    }
  } catch {
    // DB unavailable or guest user -> fallback cleanly
  }

  return { name: fallbackName }
}

/**
 * Ensures all connected players (or all room players when includeOffline is true)
 * have a visible token on the room's active tactical scene, without moving existing tokens.
 */
export async function syncRoomPlayersToActiveScene(
  roomCode: string,
  options: { includeOffline?: boolean; onlyUserId?: string } = {}
): Promise<boolean> {
  const room = diceRoomStore.getRoom(roomCode)
  if (!room) return false

  const onlineIds = getOnlineUserIds(roomCode)
  const battle = vttBattleStore.getBattleState(roomCode)
  const battlePlayerIds = new Set((battle?.participants || []).filter(p => p.type === 'player').map(p => p.userId || p.id))
  const hasAnyOnlineSockets = onlineIds.size > 0

  const targetUsers = Array.from(room.users.values()).filter(u => {
    if (u.role !== 'Player') return false
    if (options.onlyUserId && u.id !== options.onlyUserId) return false
    if (options.includeOffline || !hasAnyOnlineSockets) return true
    return onlineIds.has(u.id) || battlePlayerIds.has(u.id)
  })

  if (targetUsers.length === 0) return false

  const resolvedPlayers = await Promise.all(
    targetUsers.map(async u => {
      const identity = await resolvePlayerDisplayIdentity(roomCode, u.id, u.name)
      return {
        userId: u.id,
        name: identity.name,
        avatar: identity.avatar
      }
    })
  )

  const activeScene = vttSceneStore.getActiveScene(roomCode)
  vttSceneStore.ensurePlayerTokensOnScene(roomCode, activeScene.id, resolvedPlayers)
  return true
}

/**
 * Broadcasts role-sanitized battle state to every connected socket in a room.
 * DM receives full state (including hidden enemies & enemy AC); Players receive sanitized state.
 */
export function broadcastBattleStateToRoom(roomCode: string): void {
  const room = diceRoomStore.getRoom(roomCode)
  if (!room) return

  const rawState = vttBattleStore.getBattleState(roomCode)
  const dmView = vttBattleStore.sanitizeBattleForRole(rawState, 'DM')
  const playerView = vttBattleStore.sanitizeBattleForRole(rawState, 'Player')

  for (const conn of room.socketConnections.values()) {
    if (!conn.socket.connected) continue
    const user = room.users.get(conn.userId)
    const isDm = user?.role === 'DM'
    conn.socket.emit('vtt:battle:updated', {
      battleState: isDm ? dmView : playerView
    })
  }
}

/**
 * Broadcasts role-sanitized active scene + scene library summary to every socket in a room.
 */
export function broadcastScenesToRoom(roomCode: string): void {
  const room = diceRoomStore.getRoom(roomCode)
  if (!room) return

  const allScenes = vttSceneStore.getScenes(roomCode)
  const activeScene = vttSceneStore.getActiveScene(roomCode)
  const dmActive = vttSceneStore.sanitizeSceneForRole(activeScene, 'DM')
  const playerActive = vttSceneStore.sanitizeSceneForRole(activeScene, 'Player')

  const sceneListSummary = allScenes.map(s => ({
    id: s.id,
    name: s.name,
    mapImageUrl: s.mapImageUrl,
    isActive: s.isActive,
    tokenCount: s.tokens.length
  }))

  for (const conn of room.socketConnections.values()) {
    if (!conn.socket.connected) continue
    const user = room.users.get(conn.userId)
    const isDm = user?.role === 'DM'
    conn.socket.emit('vtt:scenes:updated', {
      scenes: sceneListSummary,
      activeScene: isDm ? dmActive : playerActive
    })
  }
}

/**
 * Broadcasts a rich dice roll (with 3D/2D animation data & role-aware combat context)
 * to ALL connected sockets in the room INCLUDING the sender so everyone sees the animation.
 */
export function broadcastRoleAwareDiceRoll(
  roomCode: string,
  dmRoll: VttDiceRollEvent,
  playerRoll: VttDiceRollEvent
): void {
  const room = diceRoomStore.getRoom(roomCode)
  if (!room) return

  // Persist into room rollHistory (using player-safe version as canonical history)
  room.rollHistory.unshift(playerRoll as any)
  if (room.rollHistory.length > 100) {
    room.rollHistory = room.rollHistory.slice(0, 100)
  }

  for (const conn of room.socketConnections.values()) {
    if (!conn.socket.connected) continue
    const user = room.users.get(conn.userId)
    const isDm = user?.role === 'DM'
    const payload = isDm ? dmRoll : playerRoll
    conn.socket.emit('dice:roll', {
      ...payload,
      isOwn: conn.userId === payload.userId
    })
  }
}

/**
 * Broadcasts synchronized YouTube music state to everyone in the room.
 */
export function broadcastMusicStateToRoom(roomCode: string): void {
  const state = vttMusicStore.getState(roomCode)
  diceRoomStore.sendEvent('music:state_changed', state, roomCode)
}

/**
 * Broadcasts handouts list and currently displayed handout to everyone in the room.
 */
export function broadcastHandoutsToRoom(roomCode: string): void {
  const handouts = vttSceneStore.getHandouts(roomCode)
  const activeHandout: DmHandout | null = vttSceneStore.getActiveHandout(roomCode)
  diceRoomStore.sendEvent('vtt:handouts:updated', {
    handouts,
    activeHandout
  }, roomCode)
}

/**
 * Sends a complete initial VTT snapshot to a newly connected/reconnected socket.
 */
export async function sendInitialVttSnapshot(
  socket: any,
  roomCode: string,
  userId: string,
  role: 'DM' | 'Player'
): Promise<void> {
  await ensureRoomVttLoaded(roomCode)

  const allScenes = vttSceneStore.getScenes(roomCode)
  const activeScene = vttSceneStore.sanitizeSceneForRole(vttSceneStore.getActiveScene(roomCode), role)
  const battleState = vttBattleStore.sanitizeBattleForRole(vttBattleStore.getBattleState(roomCode), role)
  const musicState = vttMusicStore.getState(roomCode)
  const handouts = vttSceneStore.getHandouts(roomCode)
  const activeHandout = vttSceneStore.getActiveHandout(roomCode)
  const roomUsers = buildRoomRoster(roomCode, role, userId)

  socket.emit('vtt:snapshot', {
    roomUsers,
    scenes: allScenes.map(s => ({
      id: s.id,
      name: s.name,
      mapImageUrl: s.mapImageUrl,
      isActive: s.isActive,
      tokenCount: s.tokens.length
    })),
    activeScene,
    battleState,
    musicState,
    handouts,
    activeHandout
  })
}
