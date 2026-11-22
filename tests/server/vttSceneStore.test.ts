import { describe, it, expect, vi, beforeEach } from 'vitest'

// Mock Prisma so unit tests run cleanly without DB connection
vi.mock('~/server/utils/prisma', () => ({
  default: {
    vttScene: {
      findMany: vi.fn().mockResolvedValue([]),
      upsert: vi.fn().mockResolvedValue({}),
      updateMany: vi.fn().mockResolvedValue({}),
      delete: vi.fn().mockResolvedValue({})
    },
    roomHandout: {
      findMany: vi.fn().mockResolvedValue([]),
      create: vi.fn().mockResolvedValue({}),
      update: vi.fn().mockResolvedValue({}),
      updateMany: vi.fn().mockResolvedValue({}),
      delete: vi.fn().mockResolvedValue({})
    }
  }
}))

import { VttSceneStore } from '../../server/utils/vttSceneStore'

describe('VttSceneStore — scenes, token permissions, fog, templates & handouts', () => {
  let store: VttSceneStore

  beforeEach(() => {
    store = new VttSceneStore()
  })

  it('should create a default active scene for a room and allow DM to create & switch scenes', () => {
    const initial = store.ensureDefaultScene('ROOM1')
    expect(initial.isActive).toBe(true)
    expect(initial.grid.type).toBe('square')

    const dungeon = store.createScene('ROOM1', {
      name: 'Cripta de Pilotes',
      mapImageUrl: '/uploads/crypt.png',
      mapWidth: 2400,
      mapHeight: 1600
    })
    expect(dungeon.name).toBe('Cripta de Pilotes')

    const activated = store.setActiveScene('ROOM1', dungeon.id)
    expect(activated?.id).toBe(dungeon.id)
    expect(store.getActiveScene('ROOM1')?.id).toBe(dungeon.id)
  })

  it('should allow players to move ONLY their own token and reject moving enemy/other tokens', () => {
    const scene = store.ensureDefaultScene('ROOM2')
    const playerToken = store.addToken('ROOM2', scene.id, {
      label: 'Olivar',
      type: 'player',
      ownerUserId: 'user-p1',
      x: 128,
      y: 128,
      color: '#38bdf8',
      sizeCells: 1,
      hidden: false
    })
    const enemyToken = store.addToken('ROOM2', scene.id, {
      label: 'Goblin',
      type: 'enemy',
      x: 320,
      y: 320,
      color: '#f43f5e',
      sizeCells: 1,
      hidden: true
    })

    // Player moves own token -> allowed
    const moved = store.moveToken('ROOM2', scene.id, playerToken.id, 192, 128, 'user-p1', 'Player')
    expect(moved?.x).toBe(192)

    // Player tries to move enemy token -> throws
    expect(() =>
      store.moveToken('ROOM2', scene.id, enemyToken.id, 256, 320, 'user-p1', 'Player')
    ).toThrow()

    // DM moves enemy token -> allowed
    const dmMoved = store.moveToken('ROOM2', scene.id, enemyToken.id, 256, 320, 'user-dm', 'DM')
    expect(dmMoved?.x).toBe(256)
  })

  it('should sanitize hidden enemy tokens when serializing a scene for Players', () => {
    const scene = store.ensureDefaultScene('ROOM3')
    store.addToken('ROOM3', scene.id, {
      label: 'Hero',
      type: 'player',
      ownerUserId: 'p1',
      x: 64,
      y: 64,
      color: '#10b981',
      sizeCells: 1,
      hidden: false
    })
    store.addToken('ROOM3', scene.id, {
      label: 'Emboscador',
      type: 'enemy',
      x: 300,
      y: 300,
      color: '#f43f5e',
      sizeCells: 1,
      hidden: true
    })

    const forPlayer = store.sanitizeSceneForRole(scene, 'Player')
    expect(forPlayer.tokens).toHaveLength(1)
    expect(forPlayer.tokens[0].label).toBe('Hero')

    const forDm = store.sanitizeSceneForRole(scene, 'DM')
    expect(forDm.tokens).toHaveLength(2)
  })

  it('should store, broadcast, hide and delete DM handouts', () => {
    const handout = store.addHandout('ROOM4', {
      title: 'Mapa de Pilotes',
      imageUrl: '/assets/maps/pilotes_map.png',
      caption: 'Distrito del Puerto',
      sharedBy: 'dm-1',
      isVisibleToAll: true
    })

    expect(store.getHandouts('ROOM4')).toHaveLength(1)
    expect(store.getActiveHandout('ROOM4')?.id).toBe(handout.id)

    store.hideActiveHandout('ROOM4')
    expect(store.getActiveHandout('ROOM4')).toBeNull()
  })

  it('should auto-place connected players on the active scene inside revealed Fog of War and preserve existing positions', () => {
    const fogScene = store.createScene('ROOM5', {
      name: 'Lafe - Arrabales',
      mapWidth: 1920,
      mapHeight: 1280,
      fogEnabled: true,
      fogBaseCovered: true,
      activate: true
    })
    store.addFogShape('ROOM5', fogScene.id, {
      mode: 'reveal',
      shape: 'circle',
      x: 448,
      y: 384,
      radius: 340
    })

    const placed = store.ensurePlayerTokensOnScene('ROOM5', fogScene.id, [
      { userId: 'u1', name: 'Olivar', avatar: '/avatars/olivar.png' },
      { userId: 'u2', name: 'Lyra' }
    ])

    expect(placed).toHaveLength(2)
    expect(fogScene.tokens).toHaveLength(2)

    const olivarTok = fogScene.tokens.find(t => t.ownerUserId === 'u1')!
    const lyraTok = fogScene.tokens.find(t => t.ownerUserId === 'u2')!
    expect(olivarTok).toBeDefined()
    expect(lyraTok).toBeDefined()
    expect(olivarTok.label).toBe('Olivar')
    expect(olivarTok.imageUrl).toBe('/avatars/olivar.png')
    expect(olivarTok.type).toBe('player')
    expect(olivarTok.hidden).toBe(false)

    // Both tokens must spawn inside the revealed fog circle around (448, 384)
    expect(Math.hypot(olivarTok.x - 448, olivarTok.y - 384)).toBeLessThan(340)
    expect(Math.hypot(lyraTok.x - 448, lyraTok.y - 384)).toBeLessThan(340)
    // And must not spawn on top of each other
    expect(Math.hypot(olivarTok.x - lyraTok.x, olivarTok.y - lyraTok.y)).toBeGreaterThanOrEqual(40)

    // Move Olivar manually, then sync again -> position MUST be preserved while name/avatar updates!
    store.moveToken('ROOM5', fogScene.id, olivarTok.id, 960, 704, 'u1', 'Player')
    store.ensurePlayerTokensOnScene('ROOM5', fogScene.id, [
      { userId: 'u1', name: 'Olivar el Bravo', avatar: '/avatars/olivar-v2.png' },
      { userId: 'u2', name: 'Lyra' }
    ])

    expect(fogScene.tokens).toHaveLength(2)
    const updatedOlivar = fogScene.tokens.find(t => t.ownerUserId === 'u1')!
    expect(updatedOlivar.x).toBe(960)
    expect(updatedOlivar.y).toBe(704)
    expect(updatedOlivar.label).toBe('Olivar el Bravo')
    expect(updatedOlivar.imageUrl).toBe('/avatars/olivar-v2.png')
  })

  it('should update player token identity across room scenes when character changes', () => {
    const s1 = store.ensureDefaultScene('ROOM6')
    store.ensurePlayerTokensOnScene('ROOM6', s1.id, [{ userId: 'u1', name: 'Usuario1' }])

    store.setPlayerIdentity('ROOM6', 'u1', { name: 'Kaelen', avatar: '/avatars/kaelen.png' })
    const updated = store.updatePlayerTokenIdentity('ROOM6', 'u1', { name: 'Kaelen', avatar: '/avatars/kaelen.png' })

    expect(updated).toBe(true)
    const tok = s1.tokens.find(t => t.ownerUserId === 'u1')!
    expect(tok.label).toBe('Kaelen')
    expect(tok.imageUrl).toBe('/avatars/kaelen.png')
    expect(store.getPlayerIdentity('ROOM6', 'u1')).toEqual({ name: 'Kaelen', avatar: '/avatars/kaelen.png' })
  })
})
