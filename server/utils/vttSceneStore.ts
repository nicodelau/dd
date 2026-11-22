import prisma from '~/server/utils/prisma'
import { PILOTES_SCENARIOS } from '~/utils/pilotesScenarios'
import { snapPointToGrid } from '~/utils/combatEngine'
import type {
  AoETemplate,
  DmHandout,
  DrawingStroke,
  FogShape,
  GridConfig,
  MapToken,
  VttScene
} from '~/types/vtt'

const PLAYER_TOKEN_COLORS = ['#38bdf8', '#10b981', '#f59e0b', '#a855f7', '#ec4899', '#14b8a6']

export interface PlayerTokenIdentity {
  name: string
  avatar?: string
}

const DEFAULT_GRID_CONFIG: GridConfig = {
  type: 'square',
  cellSize: 64,
  metersPerCell: 1.5,
  feetPerCell: 5,
  visible: true,
  snap: true,
  color: '#ffffff',
  opacity: 0.18,
  offsetX: 0,
  offsetY: 0,
  mapFit: 'fill'
}

export class VttSceneStore {
  private scenesByRoom: Map<string, VttScene[]> = new Map()
  private handoutsByRoom: Map<string, DmHandout[]> = new Map()
  private roomDbIds: Map<string, string> = new Map()
  private loadedRooms: Set<string> = new Set()
  private playerIdentitiesByRoom: Map<string, Map<string, PlayerTokenIdentity>> = new Map()

  setPlayerIdentity(roomCode: string, userId: string, identity: PlayerTokenIdentity): void {
    let map = this.playerIdentitiesByRoom.get(roomCode)
    if (!map) {
      map = new Map()
      this.playerIdentitiesByRoom.set(roomCode, map)
    }
    const prev = map.get(userId)
    map.set(userId, {
      name: identity.name.trim() || prev?.name || 'Jugador',
      avatar: identity.avatar !== undefined ? identity.avatar : prev?.avatar
    })
  }

  getPlayerIdentity(roomCode: string, userId: string): PlayerTokenIdentity | null {
    return this.playerIdentitiesByRoom.get(roomCode)?.get(userId) || null
  }

  registerRoomDbId(roomCode: string, dbRoomId: string): void {
    this.roomDbIds.set(roomCode, dbRoomId)
  }

  async ensureLoadedFromDb(roomCode: string, dbRoomId?: string): Promise<void> {
    if (dbRoomId) {
      this.roomDbIds.set(roomCode, dbRoomId)
    }
    if (this.loadedRooms.has(roomCode)) return
    this.loadedRooms.add(roomCode)

    const resolvedRoomId = dbRoomId || this.roomDbIds.get(roomCode)
    if (!resolvedRoomId) return

    try {
      const [dbScenes, dbHandouts] = await Promise.all([
        (prisma as any).vttScene?.findMany({
          where: { roomId: resolvedRoomId },
          orderBy: { createdAt: 'asc' }
        }) ?? [],
        (prisma as any).roomHandout?.findMany({
          where: { roomId: resolvedRoomId },
          orderBy: { createdAt: 'desc' }
        }) ?? []
      ])

      if (Array.isArray(dbScenes) && dbScenes.length > 0) {
        const mapped: VttScene[] = dbScenes.map((s: any) => ({
          id: s.id,
          roomCode,
          name: s.name,
          mapImageUrl: s.mapImageUrl || null,
          mapWidth: s.mapWidth || 1920,
          mapHeight: s.mapHeight || 1080,
          grid: { ...DEFAULT_GRID_CONFIG, ...(s.gridConfig || {}) },
          fogEnabled: Boolean(s.fogEnabled),
          fogBaseCovered: Boolean(s.fogBaseCovered),
          fogShapes: Array.isArray(s.fogShapes) ? s.fogShapes : [],
          tokens: Array.isArray(s.tokens) ? s.tokens : [],
          drawings: Array.isArray(s.drawings) ? s.drawings : [],
          templates: Array.isArray(s.templates) ? s.templates : [],
          isActive: Boolean(s.isActive),
          createdAt: s.createdAt ? new Date(s.createdAt).toISOString() : new Date().toISOString(),
          updatedAt: s.updatedAt ? new Date(s.updatedAt).toISOString() : new Date().toISOString()
        }))

        if (!mapped.some(s => s.isActive)) {
          mapped[0].isActive = true
        }
        this.scenesByRoom.set(roomCode, mapped)
      }

      if (Array.isArray(dbHandouts) && dbHandouts.length > 0) {
        const mappedHandouts: DmHandout[] = dbHandouts.map((h: any) => ({
          id: h.id,
          roomCode,
          title: h.title,
          imageUrl: h.imageUrl,
          caption: h.caption || undefined,
          sharedBy: h.sharedBy,
          isVisibleToAll: Boolean(h.isVisibleToAll),
          createdAt: h.createdAt ? new Date(h.createdAt).toISOString() : new Date().toISOString()
        }))
        this.handoutsByRoom.set(roomCode, mappedHandouts)
      }
    } catch (error) {
      console.warn(`🗺️ Could not load VTT scenes/handouts from DB for room ${roomCode}, using in-memory:`, error)
    }
  }

  ensureDefaultScene(roomCode: string): VttScene {
    let list = this.scenesByRoom.get(roomCode)
    if (!list || list.length === 0) {
      const now = new Date().toISOString()
      list = PILOTES_SCENARIOS.map((preset, idx) => ({
        id: `scene_${preset.key}_${Date.now()}_${idx}`,
        roomCode,
        name: preset.name,
        mapImageUrl: preset.mapImageUrl,
        mapWidth: preset.mapWidth,
        mapHeight: preset.mapHeight,
        grid: { ...DEFAULT_GRID_CONFIG, ...preset.grid },
        fogEnabled: preset.fogEnabled,
        fogBaseCovered: preset.fogBaseCovered,
        fogShapes: preset.fogShapes.map(f => ({ ...f })),
        tokens: [],
        drawings: [],
        templates: [],
        isActive: idx === 0,
        createdAt: now,
        updatedAt: now
      }))
      this.scenesByRoom.set(roomCode, list)
      for (const s of list) {
        this.persistScene(roomCode, s)
      }
    }
    return list.find(s => s.isActive) || list[0]
  }

  loadPilotesScenarioPack(roomCode: string, activateKey?: string): VttScene[] {
    const list = this.getScenes(roomCode)
    const existingNames = new Set(list.map(s => s.name.toLowerCase()))
    const now = new Date().toISOString()
    let targetSceneId: string | null = null

    for (const preset of PILOTES_SCENARIOS) {
      const existing = list.find(s => s.name.toLowerCase() === preset.name.toLowerCase())
      if (existing) {
        if (activateKey && preset.key === activateKey) targetSceneId = existing.id
        continue
      }
      const scene: VttScene = {
        id: `scene_${preset.key}_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
        roomCode,
        name: preset.name,
        mapImageUrl: preset.mapImageUrl,
        mapWidth: preset.mapWidth,
        mapHeight: preset.mapHeight,
        grid: { ...DEFAULT_GRID_CONFIG, ...preset.grid },
        fogEnabled: preset.fogEnabled,
        fogBaseCovered: preset.fogBaseCovered,
        fogShapes: preset.fogShapes.map(f => ({ ...f })),
        tokens: [],
        drawings: [],
        templates: [],
        isActive: false,
        createdAt: now,
        updatedAt: now
      }
      list.push(scene)
      this.persistScene(roomCode, scene)
      existingNames.add(preset.name.toLowerCase())
      if (activateKey && preset.key === activateKey) {
        targetSceneId = scene.id
      }
    }

    if (targetSceneId) {
      this.setActiveScene(roomCode, targetSceneId)
    } else if (list.length > 0 && !list.some(s => s.isActive)) {
      list[0].isActive = true
    }

    return list
  }

  getScenes(roomCode: string): VttScene[] {
    this.ensureDefaultScene(roomCode)
    return this.scenesByRoom.get(roomCode) || []
  }

  getActiveScene(roomCode: string): VttScene {
    return this.ensureDefaultScene(roomCode)
  }

  getSceneById(roomCode: string, sceneId: string): VttScene | null {
    const list = this.getScenes(roomCode)
    return list.find(s => s.id === sceneId) || null
  }

  createScene(
    roomCode: string,
    payload: {
      name: string
      mapImageUrl?: string | null
      mapWidth?: number
      mapHeight?: number
      grid?: Partial<GridConfig>
      fogEnabled?: boolean
      fogBaseCovered?: boolean
      activate?: boolean
    }
  ): VttScene {
    const list = this.getScenes(roomCode)
    const now = new Date().toISOString()
    const shouldActivate = payload.activate !== false

    if (shouldActivate) {
      for (const s of list) {
        s.isActive = false
      }
    }

    const scene: VttScene = {
      id: `scene_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`,
      roomCode,
      name: payload.name.trim() || `Escena ${list.length + 1}`,
      mapImageUrl: payload.mapImageUrl || null,
      mapWidth: payload.mapWidth || 1920,
      mapHeight: payload.mapHeight || 1280,
      grid: { ...DEFAULT_GRID_CONFIG, ...(payload.grid || {}) },
      fogEnabled: Boolean(payload.fogEnabled),
      fogBaseCovered: Boolean(payload.fogBaseCovered),
      fogShapes: [],
      tokens: [],
      drawings: [],
      templates: [],
      isActive: shouldActivate,
      createdAt: now,
      updatedAt: now
    }

    list.push(scene)
    this.scenesByRoom.set(roomCode, list)
    if (shouldActivate) {
      this.persistActiveFlag(roomCode, scene.id)
    }
    this.persistScene(roomCode, scene)
    return scene
  }

  updateScene(
    roomCode: string,
    sceneId: string,
    patch: Partial<Pick<VttScene, 'name' | 'mapImageUrl' | 'mapWidth' | 'mapHeight' | 'fogEnabled' | 'fogBaseCovered' | 'fogShapes' | 'drawings' | 'templates'>> & {
      grid?: Partial<GridConfig>
    }
  ): VttScene | null {
    const scene = this.getSceneById(roomCode, sceneId)
    if (!scene) return null

    if (patch.name !== undefined) scene.name = patch.name.trim() || scene.name
    if (patch.mapImageUrl !== undefined) scene.mapImageUrl = patch.mapImageUrl
    if (patch.mapWidth !== undefined) scene.mapWidth = Math.max(320, patch.mapWidth)
    if (patch.mapHeight !== undefined) scene.mapHeight = Math.max(240, patch.mapHeight)
    if (patch.grid) scene.grid = { ...scene.grid, ...patch.grid }
    if (patch.fogEnabled !== undefined) scene.fogEnabled = patch.fogEnabled
    if (patch.fogBaseCovered !== undefined) scene.fogBaseCovered = patch.fogBaseCovered
    if (patch.fogShapes !== undefined) scene.fogShapes = patch.fogShapes
    if (patch.drawings !== undefined) scene.drawings = patch.drawings
    if (patch.templates !== undefined) scene.templates = patch.templates
    scene.updatedAt = new Date().toISOString()

    this.persistScene(roomCode, scene)
    return scene
  }

  setActiveScene(roomCode: string, sceneId: string): VttScene | null {
    const list = this.getScenes(roomCode)
    const target = list.find(s => s.id === sceneId)
    if (!target) return null

    for (const s of list) {
      s.isActive = s.id === sceneId
    }
    target.updatedAt = new Date().toISOString()
    this.persistActiveFlag(roomCode, sceneId)
    return target
  }

  deleteScene(roomCode: string, sceneId: string): boolean {
    const list = this.getScenes(roomCode)
    if (list.length <= 1) {
      throw new Error('Cannot delete the last remaining scene in the room')
    }
    const idx = list.findIndex(s => s.id === sceneId)
    if (idx === -1) return false

    const wasActive = list[idx].isActive
    list.splice(idx, 1)
    if (wasActive && list[0]) {
      list[0].isActive = true
      this.persistActiveFlag(roomCode, list[0].id)
    }

    this.deleteSceneInDb(sceneId)
    return true
  }

  // ==========================================
  // Tokens
  // ==========================================

  addToken(
    roomCode: string,
    sceneId: string,
    tokenData: Omit<MapToken, 'id'> & { id?: string }
  ): MapToken {
    const scene = this.getSceneById(roomCode, sceneId) || this.getActiveScene(roomCode)
    const existingByParticipant = tokenData.participantId
      ? scene.tokens.find(t => t.participantId === tokenData.participantId)
      : null

    if (existingByParticipant) {
      Object.assign(existingByParticipant, tokenData, { id: existingByParticipant.id })
      scene.updatedAt = new Date().toISOString()
      this.persistScene(roomCode, scene)
      return existingByParticipant
    }

    const token: MapToken = {
      ...tokenData,
      id: tokenData.id || `tok_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`
    }
    scene.tokens.push(token)
    scene.updatedAt = new Date().toISOString()
    this.persistScene(roomCode, scene)
    return token
  }

  moveToken(
    roomCode: string,
    sceneId: string,
    tokenId: string,
    x: number,
    y: number,
    actorUserId: string,
    actorRole: 'DM' | 'Player'
  ): MapToken | null {
    const scene = this.getSceneById(roomCode, sceneId) || this.getActiveScene(roomCode)
    const token = scene.tokens.find(t => t.id === tokenId)
    if (!token) return null

    if (actorRole !== 'DM') {
      if (token.locked) {
        throw new Error('Token is locked by DM')
      }
      if (token.ownerUserId !== actorUserId) {
        throw new Error('Players can only move their own token')
      }
    }

    token.x = Math.round(x)
    token.y = Math.round(y)
    scene.updatedAt = new Date().toISOString()
    this.persistScene(roomCode, scene)
    return token
  }

  updateToken(
    roomCode: string,
    sceneId: string,
    tokenId: string,
    patch: Partial<MapToken>
  ): MapToken | null {
    const scene = this.getSceneById(roomCode, sceneId) || this.getActiveScene(roomCode)
    const token = scene.tokens.find(t => t.id === tokenId)
    if (!token) return null

    Object.assign(token, patch, { id: token.id })
    scene.updatedAt = new Date().toISOString()
    this.persistScene(roomCode, scene)
    return token
  }

  removeToken(roomCode: string, sceneId: string, tokenId: string): boolean {
    const scene = this.getSceneById(roomCode, sceneId) || this.getActiveScene(roomCode)
    const idx = scene.tokens.findIndex(t => t.id === tokenId)
    if (idx === -1) return false
    scene.tokens.splice(idx, 1)
    scene.updatedAt = new Date().toISOString()
    this.persistScene(roomCode, scene)
    return true
  }

  removeTokenByParticipantId(roomCode: string, participantId: string): boolean {
    const scene = this.getActiveScene(roomCode)
    const idx = scene.tokens.findIndex(t => t.participantId === participantId)
    if (idx === -1) return false
    scene.tokens.splice(idx, 1)
    scene.updatedAt = new Date().toISOString()
    this.persistScene(roomCode, scene)
    return true
  }

  setTokenHiddenByParticipantId(roomCode: string, participantId: string, hidden: boolean): MapToken | null {
    const scene = this.getActiveScene(roomCode)
    const token = scene.tokens.find(t => t.participantId === participantId)
    if (!token) return null
    token.hidden = hidden
    scene.updatedAt = new Date().toISOString()
    this.persistScene(roomCode, scene)
    return token
  }

  private computePlayerSpawnAnchor(scene: VttScene): { x: number; y: number } {
    const cell = Math.max(24, scene.grid?.cellSize || 64)
    if (scene.fogEnabled && scene.fogBaseCovered) {
      const reveal = scene.fogShapes.find(s => s.mode === 'reveal')
      if (reveal) {
        if (reveal.shape === 'circle' && reveal.x !== undefined && reveal.y !== undefined) {
          return { x: reveal.x, y: reveal.y }
        }
        if (reveal.shape === 'rect' && reveal.x !== undefined && reveal.y !== undefined) {
          return {
            x: reveal.x + (reveal.width || cell * 4) / 2,
            y: reveal.y + (reveal.height || cell * 4) / 2
          }
        }
      }
      return {
        x: Math.min(scene.mapWidth - cell * 2, cell * 4),
        y: Math.min(scene.mapHeight - cell * 2, cell * 4)
      }
    }

    return {
      x: Math.min(scene.mapWidth - cell * 2, cell * 3),
      y: Math.max(cell * 2, Math.round(scene.mapHeight * 0.45))
    }
  }

  private findFreeGridSpot(
    scene: VttScene,
    anchor: { x: number; y: number },
    occupied: Array<{ x: number; y: number }>
  ): { x: number; y: number } {
    const cell = Math.max(24, scene.grid?.cellSize || 64)
    const minDist = cell * 0.72
    const clamp = (x: number, y: number) => ({
      x: Math.max(cell, Math.min(scene.mapWidth - cell, x)),
      y: Math.max(cell, Math.min(scene.mapHeight - cell, y))
    })

    // Compact tactical party formation rings around the spawn anchor
    const offsets: Array<[number, number]> = [[0, 0]]
    for (let ring = 1; ring <= 6; ring++) {
      for (let dx = -ring; dx <= ring; dx++) {
        for (let dy = -ring; dy <= ring; dy++) {
          if (Math.abs(dx) === ring || Math.abs(dy) === ring) {
            offsets.push([dx, dy])
          }
        }
      }
    }

    for (const [dx, dy] of offsets) {
      const raw = clamp(anchor.x + dx * cell, anchor.y + dy * cell)
      const snapped = snapPointToGrid(raw.x, raw.y, { ...scene.grid, snap: true }, 1)
      const finalPt = clamp(snapped.x, snapped.y)
      const blocked = occupied.some(pt => Math.hypot(pt.x - finalPt.x, pt.y - finalPt.y) < minDist)
      if (!blocked) {
        return { x: Math.round(finalPt.x), y: Math.round(finalPt.y) }
      }
    }

    const fallback = snapPointToGrid(anchor.x, anchor.y, { ...scene.grid, snap: true }, 1)
    return { x: Math.round(fallback.x), y: Math.round(fallback.y) }
  }

  /**
   * Ensures every listed room player has a visible token on the specified scene.
   * Existing tokens NEVER lose their current (x, y) coordinates — only missing tokens are spawned.
   */
  ensurePlayerTokensOnScene(
    roomCode: string,
    sceneId: string,
    players: Array<{ userId: string; name: string; avatar?: string; color?: string }>
  ): MapToken[] {
    const scene = this.getSceneById(roomCode, sceneId) || this.getActiveScene(roomCode)
    const anchor = this.computePlayerSpawnAnchor(scene)
    const occupied = scene.tokens.map(t => ({ x: t.x, y: t.y }))
    const result: MapToken[] = []
    let changed = false

    players.forEach((player, idx) => {
      const cleanName = player.name.trim() || 'Jugador'
      const existing = scene.tokens.find(
        t => t.ownerUserId === player.userId || (t.type === 'player' && t.participantId === player.userId)
      )

      if (existing) {
        if (existing.label !== cleanName) {
          existing.label = cleanName
          changed = true
        }
        if (player.avatar && existing.imageUrl !== player.avatar) {
          existing.imageUrl = player.avatar
          changed = true
        }
        if (!existing.ownerUserId) {
          existing.ownerUserId = player.userId
          changed = true
        }
        if (!existing.participantId) {
          existing.participantId = player.userId
          changed = true
        }
        result.push(existing)
        return
      }

      const spot = this.findFreeGridSpot(scene, anchor, occupied)
      occupied.push(spot)
      const existingPlayerCount = scene.tokens.filter(t => t.type === 'player').length
      const token: MapToken = {
        id: `tok_player_${player.userId}_${Date.now()}_${idx}`,
        participantId: player.userId,
        label: cleanName,
        imageUrl: player.avatar,
        color: player.color || PLAYER_TOKEN_COLORS[(existingPlayerCount + idx) % PLAYER_TOKEN_COLORS.length],
        x: spot.x,
        y: spot.y,
        sizeCells: 1,
        type: 'player',
        ownerUserId: player.userId,
        hidden: false
      }
      scene.tokens.push(token)
      result.push(token)
      changed = true
    })

    if (changed) {
      scene.updatedAt = new Date().toISOString()
      this.persistScene(roomCode, scene)
    }
    return result
  }

  /**
   * Updates label and avatar on all existing tokens owned by a player across room scenes.
   */
  updatePlayerTokenIdentity(
    roomCode: string,
    userId: string,
    identity: { name?: string; avatar?: string }
  ): boolean {
    const scenes = this.scenesByRoom.get(roomCode)
    if (!scenes || scenes.length === 0) return false
    let anyChanged = false

    for (const scene of scenes) {
      let sceneChanged = false
      for (const tok of scene.tokens) {
        if (tok.ownerUserId === userId || (tok.type === 'player' && tok.participantId === userId)) {
          if (identity.name && identity.name.trim() && tok.label !== identity.name.trim()) {
            tok.label = identity.name.trim()
            sceneChanged = true
          }
          if (identity.avatar !== undefined && tok.imageUrl !== identity.avatar) {
            tok.imageUrl = identity.avatar
            sceneChanged = true
          }
        }
      }
      if (sceneChanged) {
        scene.updatedAt = new Date().toISOString()
        this.persistScene(roomCode, scene)
        anyChanged = true
      }
    }

    return anyChanged
  }

  // ==========================================
  // Fog, Drawings & AoE Templates
  // ==========================================

  addFogShape(roomCode: string, sceneId: string, shape: Omit<FogShape, 'id'>): VttScene | null {
    const scene = this.getSceneById(roomCode, sceneId) || this.getActiveScene(roomCode)
    const full: FogShape = {
      ...shape,
      id: `fog_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`
    }
    scene.fogEnabled = true
    scene.fogShapes.push(full)
    scene.updatedAt = new Date().toISOString()
    this.persistScene(roomCode, scene)
    return scene
  }

  resetFog(roomCode: string, sceneId: string, covered: boolean, enabled: boolean = true): VttScene | null {
    const scene = this.getSceneById(roomCode, sceneId) || this.getActiveScene(roomCode)
    scene.fogEnabled = enabled
    scene.fogBaseCovered = covered
    scene.fogShapes = []
    scene.updatedAt = new Date().toISOString()
    this.persistScene(roomCode, scene)
    return scene
  }

  addDrawing(roomCode: string, sceneId: string, stroke: Omit<DrawingStroke, 'id'>): DrawingStroke {
    const scene = this.getSceneById(roomCode, sceneId) || this.getActiveScene(roomCode)
    const full: DrawingStroke = {
      ...stroke,
      id: `draw_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`
    }
    scene.drawings.push(full)
    if (scene.drawings.length > 250) {
      scene.drawings = scene.drawings.slice(-250)
    }
    scene.updatedAt = new Date().toISOString()
    this.persistScene(roomCode, scene)
    return full
  }

  removeDrawing(roomCode: string, sceneId: string, strokeId: string): boolean {
    const scene = this.getSceneById(roomCode, sceneId) || this.getActiveScene(roomCode)
    const idx = scene.drawings.findIndex(d => d.id === strokeId)
    if (idx === -1) return false
    scene.drawings.splice(idx, 1)
    scene.updatedAt = new Date().toISOString()
    this.persistScene(roomCode, scene)
    return true
  }

  clearDrawings(roomCode: string, sceneId: string): void {
    const scene = this.getSceneById(roomCode, sceneId) || this.getActiveScene(roomCode)
    scene.drawings = []
    scene.updatedAt = new Date().toISOString()
    this.persistScene(roomCode, scene)
  }

  addTemplate(roomCode: string, sceneId: string, template: Omit<AoETemplate, 'id'>): AoETemplate {
    const scene = this.getSceneById(roomCode, sceneId) || this.getActiveScene(roomCode)
    const full: AoETemplate = {
      ...template,
      id: `aoe_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`
    }
    scene.templates.push(full)
    scene.updatedAt = new Date().toISOString()
    this.persistScene(roomCode, scene)
    return full
  }

  removeTemplate(roomCode: string, sceneId: string, templateId: string): boolean {
    const scene = this.getSceneById(roomCode, sceneId) || this.getActiveScene(roomCode)
    const idx = scene.templates.findIndex(t => t.id === templateId)
    if (idx === -1) return false
    scene.templates.splice(idx, 1)
    scene.updatedAt = new Date().toISOString()
    this.persistScene(roomCode, scene)
    return true
  }

  clearTemplates(roomCode: string, sceneId: string): void {
    const scene = this.getSceneById(roomCode, sceneId) || this.getActiveScene(roomCode)
    scene.templates = []
    scene.updatedAt = new Date().toISOString()
    this.persistScene(roomCode, scene)
  }

  // ==========================================
  // Role Sanitization (Hide hidden enemy tokens from Players)
  // ==========================================

  sanitizeSceneForRole(scene: VttScene, role: 'DM' | 'Player'): VttScene {
    if (role === 'DM') {
      return { ...scene, tokens: [...scene.tokens] }
    }
    return {
      ...scene,
      tokens: scene.tokens.filter(t => !t.hidden)
    }
  }

  // ==========================================
  // DM Handouts (Shared Images Library)
  // ==========================================

  getHandouts(roomCode: string): DmHandout[] {
    return this.handoutsByRoom.get(roomCode) || []
  }

  getActiveHandout(roomCode: string): DmHandout | null {
    const list = this.getHandouts(roomCode)
    return list.find(h => h.isVisibleToAll) || null
  }

  addHandout(
    roomCode: string,
    payload: {
      title: string
      imageUrl: string
      caption?: string
      sharedBy: string
      isVisibleToAll?: boolean
    }
  ): DmHandout {
    const list = this.handoutsByRoom.get(roomCode) || []
    const visible = Boolean(payload.isVisibleToAll)

    if (visible) {
      for (const h of list) {
        h.isVisibleToAll = false
      }
    }

    const handout: DmHandout = {
      id: `handout_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`,
      roomCode,
      title: payload.title.trim() || 'Imagen de Escena',
      imageUrl: payload.imageUrl,
      caption: payload.caption?.trim() || undefined,
      sharedBy: payload.sharedBy,
      isVisibleToAll: visible,
      shownAt: visible ? Date.now() : undefined,
      createdAt: new Date().toISOString()
    }

    list.unshift(handout)
    this.handoutsByRoom.set(roomCode, list)
    this.persistHandout(roomCode, handout, visible)
    return handout
  }

  showHandout(roomCode: string, handoutId: string): DmHandout | null {
    const list = this.getHandouts(roomCode)
    const target = list.find(h => h.id === handoutId)
    if (!target) return null

    const now = Date.now()
    for (const h of list) {
      h.isVisibleToAll = h.id === handoutId
      if (h.id === handoutId) {
        h.shownAt = now
      }
    }
    this.persistActiveHandout(roomCode, handoutId)
    return target
  }

  hideActiveHandout(roomCode: string): void {
    const list = this.getHandouts(roomCode)
    for (const h of list) {
      h.isVisibleToAll = false
    }
    this.persistActiveHandout(roomCode, null)
  }

  deleteHandout(roomCode: string, handoutId: string): boolean {
    const list = this.getHandouts(roomCode)
    const idx = list.findIndex(h => h.id === handoutId)
    if (idx === -1) return false
    list.splice(idx, 1)
    const dbRoomId = this.roomDbIds.get(roomCode)
    if (dbRoomId) {
      (prisma as any).roomHandout?.delete({ where: { id: handoutId } }).catch(() => {})
    }
    return true
  }

  // ==========================================
  // Non-blocking PostgreSQL Persistence Helpers
  // ==========================================

  private persistScene(roomCode: string, scene: VttScene): void {
    const dbRoomId = this.roomDbIds.get(roomCode)
    if (!dbRoomId) return

    ;(prisma as any).vttScene?.upsert({
      where: { id: scene.id },
      update: {
        name: scene.name,
        mapImageUrl: scene.mapImageUrl,
        mapWidth: scene.mapWidth,
        mapHeight: scene.mapHeight,
        gridConfig: scene.grid,
        fogEnabled: scene.fogEnabled,
        fogBaseCovered: scene.fogBaseCovered,
        fogShapes: scene.fogShapes,
        tokens: scene.tokens,
        drawings: scene.drawings,
        templates: scene.templates,
        isActive: scene.isActive
      },
      create: {
        id: scene.id,
        roomId: dbRoomId,
        name: scene.name,
        mapImageUrl: scene.mapImageUrl,
        mapWidth: scene.mapWidth,
        mapHeight: scene.mapHeight,
        gridConfig: scene.grid,
        fogEnabled: scene.fogEnabled,
        fogBaseCovered: scene.fogBaseCovered,
        fogShapes: scene.fogShapes,
        tokens: scene.tokens,
        drawings: scene.drawings,
        templates: scene.templates,
        isActive: scene.isActive
      }
    }).catch((err: any) => console.warn('🗺️ Scene DB persist skipped:', err?.message || err))
  }

  private persistActiveFlag(roomCode: string, activeSceneId: string): void {
    const dbRoomId = this.roomDbIds.get(roomCode)
    if (!dbRoomId) return

    ;(prisma as any).vttScene?.updateMany({
      where: { roomId: dbRoomId },
      data: { isActive: false }
    }).then(() => {
      return (prisma as any).vttScene?.updateMany({
        where: { id: activeSceneId },
        data: { isActive: true }
      })
    }).catch((err: any) => console.warn('🗺️ Scene active flag DB persist skipped:', err?.message || err))
  }

  private deleteSceneInDb(sceneId: string): void {
    ;(prisma as any).vttScene?.delete({ where: { id: sceneId } }).catch(() => {})
  }

  private persistHandout(roomCode: string, handout: DmHandout, setVisible: boolean): void {
    const dbRoomId = this.roomDbIds.get(roomCode)
    if (!dbRoomId) return

    const save = async () => {
      if (setVisible) {
        await (prisma as any).roomHandout?.updateMany({
          where: { roomId: dbRoomId },
          data: { isVisibleToAll: false }
        })
      }
      await (prisma as any).roomHandout?.create({
        data: {
          id: handout.id,
          roomId: dbRoomId,
          title: handout.title,
          imageUrl: handout.imageUrl,
          caption: handout.caption || null,
          sharedBy: handout.sharedBy,
          isVisibleToAll: handout.isVisibleToAll
        }
      })
    }
    save().catch((err: any) => console.warn('🖼️ Handout DB persist skipped:', err?.message || err))
  }

  private persistActiveHandout(roomCode: string, activeHandoutId: string | null): void {
    const dbRoomId = this.roomDbIds.get(roomCode)
    if (!dbRoomId) return

    const save = async () => {
      await (prisma as any).roomHandout?.updateMany({
        where: { roomId: dbRoomId },
        data: { isVisibleToAll: false }
      })
      if (activeHandoutId) {
        await (prisma as any).roomHandout?.update({
          where: { id: activeHandoutId },
          data: { isVisibleToAll: true }
        })
      }
    }
    save().catch(() => {})
  }
}

export const vttSceneStore = new VttSceneStore()
