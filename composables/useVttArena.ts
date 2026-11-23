import type {
  ActiveCondition,
  AoETemplate,
  ConditionId,
  DiceSkinId,
  DmHandout,
  DrawingStroke,
  FogShape,
  GridConfig,
  MapPing,
  MapToken,
  MapTool,
  RollMode,
  SyncMusicState,
  VttBattleParticipant,
  VttBattleState,
  VttDiceRollEvent,
  VttScene
} from '~/types/vtt'
import { DEFAULT_DICE_SKIN, DICE_SKINS } from '~/utils/diceSkins'
import { useSocketIO } from './useSocketIO'

export interface SceneSummary {
  id: string
  name: string
  mapImageUrl?: string | null
  isActive: boolean
  tokenCount: number
}

export interface RoomRosterUser {
  userId: string
  name: string
  characterName?: string
  avatar?: string
  role: 'DM' | 'Player'
  isOnline?: boolean
}

export const useVttArena = (
  roomCodeRef: Ref<string> | ComputedRef<string>,
  userRoleRef: Ref<'DM' | 'Player'> | ComputedRef<'DM' | 'Player'>,
  userIdRef: Ref<string> | ComputedRef<string>
) => {
  const socketIO = useSocketIO()
  const toast = useToast()

  // Core VTT state
  const roomUsers = ref<RoomRosterUser[]>([])
  const scenes = ref<SceneSummary[]>([])
  const activeScene = ref<VttScene | null>(null)
  const battleState = ref<VttBattleState | null>(null)
  const musicState = ref<SyncMusicState | null>(null)
  const handouts = ref<DmHandout[]>([])
  const activeHandout = ref<DmHandout | null>(null)
  const dismissedHandoutKeys = ref<Set<string>>(new Set())

  const handoutStorageKey = computed(() => `vtt_dismissed_handouts_${roomCodeRef.value || 'default'}`)

  const handoutVersionKey = (h: DmHandout): string => `${h.id}:${h.shownAt || h.createdAt}`

  const loadDismissedHandouts = () => {
    if (!import.meta.client) return
    try {
      const raw = localStorage.getItem(handoutStorageKey.value)
      if (raw) {
        const arr = JSON.parse(raw)
        if (Array.isArray(arr)) {
          dismissedHandoutKeys.value = new Set(arr.map(String))
        }
      }
    } catch {
      dismissedHandoutKeys.value = new Set()
    }
  }

  const persistDismissedHandouts = () => {
    if (!import.meta.client) return
    try {
      const arr = Array.from(dismissedHandoutKeys.value).slice(-60)
      localStorage.setItem(handoutStorageKey.value, JSON.stringify(arr))
    } catch {
      // Ignore storage quota errors
    }
  }

  loadDismissedHandouts()
  watch(roomCodeRef, () => loadDismissedHandouts())

  // Map interaction state
  const activeTool = ref<MapTool>('select')
  const selectedTargetId = ref<string | null>(null)
  const selectedTokenId = ref<string | null>(null)
  const drawColor = ref<string>('#f59e0b')
  const drawWidth = ref<number>(4)
  const aoeColor = ref<string>('#f43f5e')
  const pings = ref<MapPing[]>([])
  const focusPointRequest = ref<{ x: number; y: number; label?: string; ts: number } | null>(null)

  // 3D Dice Skin selector (persisted per user and broadcast on rolls)
  const diceSkin = ref<DiceSkinId>(DEFAULT_DICE_SKIN)
  const activeDiceRoll = ref<VttDiceRollEvent | null>(null)
  const isBusy = ref(false)

  if (import.meta.client) {
    const savedSkin = localStorage.getItem('vtt_dice_skin_v1')
    if (savedSkin && DICE_SKINS.some(s => s.id === savedSkin)) {
      diceSkin.value = savedSkin as DiceSkinId
    }
  }

  const setDiceSkin = (skin: DiceSkinId) => {
    diceSkin.value = skin
    if (import.meta.client) {
      localStorage.setItem('vtt_dice_skin_v1', skin)
    }
  }

  // Computed helpers
  const isDm = computed(() => userRoleRef.value === 'DM')

  const currentTurnParticipant = computed<VttBattleParticipant | null>(() => {
    if (!battleState.value?.isActive || !battleState.value.initiativeOrder.length) return null
    return battleState.value.initiativeOrder[battleState.value.currentTurnIndex] || null
  })

  const myParticipant = computed<VttBattleParticipant | null>(() => {
    if (!battleState.value?.participants?.length) return null
    return battleState.value.participants.find(p => p.userId === userIdRef.value || p.id === userIdRef.value) || null
  })

  const isMyTurn = computed(() => {
    const cur = currentTurnParticipant.value
    if (!cur) return false
    return cur.userId === userIdRef.value || cur.id === userIdRef.value
  })

  const selectedTarget = computed<VttBattleParticipant | null>(() => {
    if (!selectedTargetId.value || !battleState.value?.participants) return null
    return battleState.value.participants.find(p => p.id === selectedTargetId.value) || null
  })

  const visibleHandoutToShow = computed<DmHandout | null>(() => {
    if (!activeHandout.value) return null
    if (dismissedHandoutKeys.value.has(handoutVersionKey(activeHandout.value))) return null
    return activeHandout.value
  })

  const dismissHandoutLocally = () => {
    if (activeHandout.value) {
      const next = new Set(dismissedHandoutKeys.value)
      next.add(handoutVersionKey(activeHandout.value))
      dismissedHandoutKeys.value = next
      persistDismissedHandouts()
    }
  }

  const reopenActiveHandout = () => {
    if (activeHandout.value) {
      const next = new Set(dismissedHandoutKeys.value)
      next.delete(handoutVersionKey(activeHandout.value))
      dismissedHandoutKeys.value = next
      persistDismissedHandouts()
    }
  }

  // ==========================================
  // Socket.IO Event Listeners
  // ==========================================
  const handleSnapshot = (data: any) => {
    if (Array.isArray(data.roomUsers)) roomUsers.value = data.roomUsers
    if (Array.isArray(data.scenes)) scenes.value = data.scenes
    if (data.activeScene) activeScene.value = data.activeScene
    if (data.battleState !== undefined) battleState.value = data.battleState
    if (data.musicState) musicState.value = data.musicState
    if (Array.isArray(data.handouts)) handouts.value = data.handouts
    if (data.activeHandout !== undefined) {
      activeHandout.value = data.activeHandout
      // On initial snapshot (join / rejoin), do NOT auto-popup old handouts from before;
      // players can still open it manually via the top bar button, and live DM broadcasts will pop up immediately.
      if (data.activeHandout) {
        const next = new Set(dismissedHandoutKeys.value)
        next.add(handoutVersionKey(data.activeHandout))
        dismissedHandoutKeys.value = next
        persistDismissedHandouts()
      }
    }
  }

  const handleUsersUpdated = (data: any) => {
    if (Array.isArray(data?.users)) {
      roomUsers.value = data.users
    }
  }

  const handleScenesUpdated = (data: any) => {
    if (Array.isArray(data.scenes)) scenes.value = data.scenes
    if (data.activeScene) activeScene.value = data.activeScene
  }

  const handleBattleUpdated = (data: any) => {
    battleState.value = data.battleState || null
    // Clear selected target if removed/hidden
    if (selectedTargetId.value && battleState.value) {
      const stillExists = battleState.value.participants.some(p => p.id === selectedTargetId.value)
      if (!stillExists) selectedTargetId.value = null
    }
  }

  const handleTokenDrag = (data: { sceneId: string; tokenId: string; x: number; y: number }) => {
    if (!activeScene.value || activeScene.value.id !== data.sceneId) return
    const tok = activeScene.value.tokens.find(t => t.id === data.tokenId)
    if (tok) {
      tok.x = data.x
      tok.y = data.y
    }
  }

  const handlePing = (ping: MapPing) => {
    pings.value.push(ping)
    setTimeout(() => {
      pings.value = pings.value.filter(p => p.id !== ping.id)
    }, 2600)
  }

  const handleMusicStateChanged = (state: SyncMusicState) => {
    musicState.value = state
  }

  const handleHandoutsUpdated = (data: { handouts: DmHandout[]; activeHandout: DmHandout | null }) => {
    if (Array.isArray(data.handouts)) handouts.value = data.handouts
    const prevKey = activeHandout.value ? handoutVersionKey(activeHandout.value) : null
    activeHandout.value = data.activeHandout || null
    if (data.activeHandout && handoutVersionKey(data.activeHandout) !== prevKey) {
      // Fresh live broadcast from DM -> un-dismiss so everyone sees it immediately
      const next = new Set(dismissedHandoutKeys.value)
      next.delete(handoutVersionKey(data.activeHandout))
      dismissedHandoutKeys.value = next
      persistDismissedHandouts()
    }
  }

  const handleDiceRoll = (roll: VttDiceRollEvent) => {
    activeDiceRoll.value = {
      ...roll,
      // Trigger fresh reactivity even if identical timestamp
      id: roll.id || `roll_${Date.now()}`
    }
  }

  socketIO.on('vtt:snapshot', handleSnapshot)
  socketIO.on('room:users_updated', handleUsersUpdated)
  socketIO.on('vtt:scenes:updated', handleScenesUpdated)
  socketIO.on('vtt:battle:updated', handleBattleUpdated)
  socketIO.on('vtt:token:drag', handleTokenDrag)
  socketIO.on('vtt:ping', handlePing)
  socketIO.on('music:state_changed', handleMusicStateChanged)
  socketIO.on('vtt:handouts:updated', handleHandoutsUpdated)
  socketIO.on('dice:roll', handleDiceRoll)

  onBeforeUnmount(() => {
    socketIO.off('vtt:snapshot', handleSnapshot)
    socketIO.off('room:users_updated', handleUsersUpdated)
    socketIO.off('vtt:scenes:updated', handleScenesUpdated)
    socketIO.off('vtt:battle:updated', handleBattleUpdated)
    socketIO.off('vtt:token:drag', handleTokenDrag)
    socketIO.off('vtt:ping', handlePing)
    socketIO.off('music:state_changed', handleMusicStateChanged)
    socketIO.off('vtt:handouts:updated', handleHandoutsUpdated)
    socketIO.off('dice:roll', handleDiceRoll)
  })

  // ==========================================
  // Map / Token / Fog / Drawing / Template Actions
  // ==========================================

  const emitTokenDrag = (tokenId: string, x: number, y: number) => {
    if (!activeScene.value) return
    socketIO.emit('vtt:token:drag', { sceneId: activeScene.value.id, tokenId, x, y })
  }

  const commitTokenMove = (tokenId: string, x: number, y: number) => {
    if (!activeScene.value) return
    const tok = activeScene.value.tokens.find(t => t.id === tokenId)
    if (tok) {
      tok.x = Math.round(x)
      tok.y = Math.round(y)
    }
    socketIO.emit('vtt:token:move', { sceneId: activeScene.value.id, tokenId, x, y }, (res: any) => {
      if (res && !res.success) {
        toast.add({ title: 'Movimiento bloqueado', description: res.error, color: 'amber' })
      }
    })
  }

  const addCustomToken = (token: Omit<MapToken, 'id'>) => {
    if (!activeScene.value) return
    socketIO.emit('vtt:token:add', { sceneId: activeScene.value.id, token })
  }

  const updateToken = (tokenId: string, patch: Partial<MapToken>) => {
    if (!activeScene.value) return
    socketIO.emit('vtt:token:update', { sceneId: activeScene.value.id, tokenId, patch })
  }

  const removeToken = (tokenId: string) => {
    if (!activeScene.value) return
    socketIO.emit('vtt:token:remove', { sceneId: activeScene.value.id, tokenId })
  }

  const addFogShape = (shape: Omit<FogShape, 'id'>) => {
    if (!activeScene.value || !isDm.value) return
    socketIO.emit('vtt:fog:add', { sceneId: activeScene.value.id, shape })
  }

  const resetFog = (covered: boolean, enabled: boolean = true) => {
    if (!activeScene.value || !isDm.value) return
    socketIO.emit('vtt:fog:reset', { sceneId: activeScene.value.id, covered, enabled })
  }

  const addDrawingStroke = (stroke: Omit<DrawingStroke, 'id' | 'authorId'>) => {
    if (!activeScene.value) return
    socketIO.emit('vtt:drawing:add', { sceneId: activeScene.value.id, stroke })
  }

  const removeDrawingStroke = (strokeId: string) => {
    if (!activeScene.value) return
    socketIO.emit('vtt:drawing:remove', { sceneId: activeScene.value.id, strokeId })
  }

  const clearDrawings = () => {
    if (!activeScene.value) return
    socketIO.emit('vtt:drawing:clear', { sceneId: activeScene.value.id })
  }

  const addAoETemplate = (template: Omit<AoETemplate, 'id' | 'authorId'>) => {
    if (!activeScene.value) return
    socketIO.emit('vtt:template:add', { sceneId: activeScene.value.id, template })
  }

  const removeAoETemplate = (templateId: string) => {
    if (!activeScene.value) return
    socketIO.emit('vtt:template:remove', { sceneId: activeScene.value.id, templateId })
  }

  const clearAoETemplates = () => {
    if (!activeScene.value) return
    socketIO.emit('vtt:template:clear', { sceneId: activeScene.value.id })
  }

  const sendMapPing = (x: number, y: number) => {
    socketIO.emit('vtt:ping', { x, y })
  }

  const focusOnToken = (token: MapToken) => {
    focusPointRequest.value = { x: token.x, y: token.y, label: token.label, ts: Date.now() }
  }

  const syncPlayerCharacter = (characterName: string, avatar?: string) => {
    if (!characterName.trim()) return
    socketIO.emit('vtt:player:set_character', { characterName: characterName.trim(), avatar })
  }

  const syncPlayersToMap = async (userId?: string) => {
    return await $fetch('/api/vtt/scenes', {
      method: 'POST',
      body: { roomCode: roomCodeRef.value, action: 'sync_players', userId }
    })
  }

  // ==========================================
  // Scene Library API Actions (DM)
  // ==========================================

  // HTTP fallback: no depender solo de Socket.IO para la lista de escenas
  // (en Vercel/serverless el socket no llega y la biblioteca quedaba vacía).
  const refreshScenes = async () => {
    if (!roomCodeRef.value) return
    try {
      const res = await $fetch<{ scenes?: SceneSummary[]; activeScene?: VttScene | null }>('/api/vtt/scenes', {
        method: 'POST',
        body: { roomCode: roomCodeRef.value, action: 'list' }
      })
      if (Array.isArray(res?.scenes)) scenes.value = res.scenes
      if (res?.activeScene) activeScene.value = res.activeScene
    } catch (err) {
      console.warn('🗺️ No se pudo refrescar la lista de escenas:', err)
    }
  }

  const withSceneRefresh = async <T>(request: Promise<T>): Promise<T> => {
    const res = await request
    await refreshScenes()
    return res
  }

  if (import.meta.client) {
    watch(roomCodeRef, (code) => { if (code) refreshScenes() }, { immediate: true })
  }

  const createScene = async (payload: {
    name: string
    mapImageUrl?: string | null
    mapWidth?: number
    mapHeight?: number
    grid?: Partial<GridConfig>
    fogEnabled?: boolean
    fogBaseCovered?: boolean
  }) => {
    return await withSceneRefresh($fetch('/api/vtt/scenes', {
      method: 'POST',
      body: { roomCode: roomCodeRef.value, action: 'create', ...payload }
    }))
  }

  const updateActiveScene = async (patch: {
    name?: string
    mapImageUrl?: string | null
    mapWidth?: number
    mapHeight?: number
    grid?: Partial<GridConfig>
    fogEnabled?: boolean
    fogBaseCovered?: boolean
  }) => {
    if (!activeScene.value) return
    return await withSceneRefresh($fetch('/api/vtt/scenes', {
      method: 'POST',
      body: { roomCode: roomCodeRef.value, action: 'update', sceneId: activeScene.value.id, ...patch }
    }))
  }

  const activateScene = async (sceneId: string) => {
    return await withSceneRefresh($fetch('/api/vtt/scenes', {
      method: 'POST',
      body: { roomCode: roomCodeRef.value, action: 'activate', sceneId }
    }))
  }

  const deleteScene = async (sceneId: string) => {
    return await withSceneRefresh($fetch('/api/vtt/scenes', {
      method: 'POST',
      body: { roomCode: roomCodeRef.value, action: 'delete', sceneId }
    }))
  }

  const loadPilotesPack = async (activateKey?: string) => {
    return await withSceneRefresh($fetch('/api/vtt/scenes', {
      method: 'POST',
      body: { roomCode: roomCodeRef.value, action: 'load_pilotes_pack', activateKey }
    }))
  }

  const spawnScenarioEncounter = async () => {
    return await withSceneRefresh($fetch('/api/vtt/scenes', {
      method: 'POST',
      body: { roomCode: roomCodeRef.value, action: 'spawn_scenario_encounter' }
    }))
  }

  // ==========================================
  // Autonomous Combat API Actions
  // ==========================================

  const battleAction = async (action: string, payload: Record<string, any> = {}) => {
    isBusy.value = true
    try {
      return await $fetch('/api/vtt/battle/action', {
        method: 'POST',
        body: { roomCode: roomCodeRef.value, action, ...payload }
      })
    } catch (err: any) {
      toast.add({
        title: 'Error de combate',
        description: err?.data?.statusMessage || err?.message || 'No se pudo completar la acción',
        color: 'rose'
      })
      throw err
    } finally {
      isBusy.value = false
    }
  }

  const executeAttack = async (payload: {
    attackerId?: string
    attackerName: string
    characterId?: string
    attackName: string
    attackBonus?: number | null
    damageFormula?: string | null
    damageType?: string | null
    attackCategory?: string | null
    attackForm?: string | null
    attackType?: string | null
    autoHit?: boolean
    characterModifiers?: any[]
    equippedItemIds?: string[]
    manualRollMode?: RollMode
    extraAttackMod?: number
    extraDamageMod?: number
    targetId?: string | null
    applyDamageAutomatically?: boolean
  }) => {
    isBusy.value = true
    try {
      return await $fetch('/api/vtt/battle/attack', {
        method: 'POST',
        body: {
          roomCode: roomCodeRef.value,
          targetId: payload.targetId !== undefined ? payload.targetId : selectedTargetId.value,
          diceSkin: diceSkin.value,
          ...payload
        }
      })
    } catch (err: any) {
      toast.add({
        title: 'Error al atacar',
        description: err?.data?.statusMessage || err?.message || 'No se pudo resolver el ataque',
        color: 'rose'
      })
      throw err
    } finally {
      isBusy.value = false
    }
  }

  const addCondition = (targetId: string, payload: { conditionId: ConditionId; [k: string]: any }) =>
    battleAction('add_condition', { targetId, ...payload })

  const removeCondition = (targetId: string, conditionId: string) =>
    battleAction('remove_condition', { targetId, conditionId })

  // ==========================================
  // Handouts API Actions
  // ==========================================

  const addAndShowHandout = async (payload: { title: string; imageUrl: string; caption?: string; showNow?: boolean }) => {
    return await $fetch('/api/vtt/handouts', {
      method: 'POST',
      body: { roomCode: roomCodeRef.value, action: 'add', ...payload }
    })
  }

  const showHandout = async (handoutId: string) => {
    return await $fetch('/api/vtt/handouts', {
      method: 'POST',
      body: { roomCode: roomCodeRef.value, action: 'show', handoutId }
    })
  }

  const hideHandoutForAll = async () => {
    return await $fetch('/api/vtt/handouts', {
      method: 'POST',
      body: { roomCode: roomCodeRef.value, action: 'hide' }
    })
  }

  const deleteHandout = async (handoutId: string) => {
    return await $fetch('/api/vtt/handouts', {
      method: 'POST',
      body: { roomCode: roomCodeRef.value, action: 'delete', handoutId }
    })
  }

  // ==========================================
  // Synchronized YouTube Music API Actions
  // ==========================================

  const importYouTubeMusic = async (url: string, options: { replaceQueue?: boolean; playImmediately?: boolean; customTitle?: string } = {}) => {
    return await $fetch('/api/vtt/music/import', {
      method: 'POST',
      body: { roomCode: roomCodeRef.value, url, ...options }
    })
  }

  const controlMusic = async (payload: Record<string, any>) => {
    return await $fetch('/api/vtt/music/control', {
      method: 'POST',
      body: { roomCode: roomCodeRef.value, ...payload }
    })
  }

  // Upload helper (persisted via /api/upload)
  const uploadImageFile = async (file: File): Promise<string> => {
    const form = new FormData()
    form.append('file', file)
    const res = await $fetch<{ url: string }>('/api/upload', {
      method: 'POST',
      body: form
    })
    return res.url
  }

  return {
    // State
    roomUsers,
    scenes,
    activeScene,
    battleState,
    musicState,
    handouts,
    activeHandout,
    visibleHandoutToShow,
    activeTool,
    selectedTargetId,
    selectedTokenId,
    drawColor,
    drawWidth,
    aoeColor,
    pings,
    focusPointRequest,
    diceSkin,
    activeDiceRoll,
    isBusy,

    // Computed
    isDm,
    currentTurnParticipant,
    myParticipant,
    isMyTurn,
    selectedTarget,

    // Setters & helpers
    setDiceSkin,
    dismissHandoutLocally,
    reopenActiveHandout,
    triggerLocalTestDiceRoll: (roll: VttDiceRollEvent) => {
      activeDiceRoll.value = roll
    },

    // Map actions
    emitTokenDrag,
    commitTokenMove,
    addCustomToken,
    updateToken,
    removeToken,
    addFogShape,
    resetFog,
    addDrawingStroke,
    removeDrawingStroke,
    clearDrawings,
    addAoETemplate,
    removeAoETemplate,
    clearAoETemplates,
    sendMapPing,
    focusOnToken,
    syncPlayerCharacter,
    syncPlayersToMap,

    // Scene library
    createScene,
    updateActiveScene,
    activateScene,
    deleteScene,
    loadPilotesPack,
    refreshScenes,
    spawnScenarioEncounter,

    // Battle actions
    battleAction,
    executeAttack,
    addCondition,
    removeCondition,

    // Handouts
    addAndShowHandout,
    showHandout,
    hideHandoutForAll,
    deleteHandout,

    // Music
    importYouTubeMusic,
    controlMusic,

    // Upload
    uploadImageFile
  }
}
