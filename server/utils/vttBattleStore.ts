import prisma from '~/server/utils/prisma'
import { vttSceneStore } from './vttSceneStore'
import {
  applyDamageToParticipant,
  applyHealingToParticipant,
  resolveAttackAction,
  tickParticipantConditions
} from '~/utils/combatEngine'
import { rollDie } from '~/utils/diceFormula'
import type {
  ActiveCondition,
  AttackExecutionInput,
  CombatLogEntry,
  IndividualDieRoll,
  VttBattleParticipant,
  VttBattleState,
  VttDiceRollEvent
} from '~/types/vtt'

const TOKEN_COLORS_PLAYER = ['#38bdf8', '#10b981', '#f59e0b', '#a855f7', '#ec4899', '#14b8a6']
const TOKEN_COLORS_ENEMY = ['#f43f5e', '#ea580c', '#dc2626', '#be123c', '#b91c1c']

export class VttBattleStore {
  private battlesByRoom: Map<string, VttBattleState> = new Map()
  private roomDbIds: Map<string, string> = new Map()
  private loadedRooms: Set<string> = new Set()

  registerRoomDbId(roomCode: string, dbRoomId: string): void {
    this.roomDbIds.set(roomCode, dbRoomId)
  }

  async ensureLoadedFromDb(roomCode: string, dbRoomId?: string): Promise<void> {
    if (dbRoomId) this.roomDbIds.set(roomCode, dbRoomId)
    if (this.loadedRooms.has(roomCode)) return
    this.loadedRooms.add(roomCode)

    const resolvedId = dbRoomId || this.roomDbIds.get(roomCode)
    if (!resolvedId) return

    try {
      const dbSession = await (prisma as any).battle_sessions?.findUnique({
        where: { roomId: resolvedId },
        include: { battle_participants: true }
      })

      if (!dbSession) return

      const participants: VttBattleParticipant[] = (dbSession.battle_participants || []).map((bp: any, i: number) => ({
        id: bp.id,
        name: bp.name,
        type: bp.isEnemy ? 'enemy' : 'player',
        userId: bp.userId || undefined,
        characterId: bp.characterId || undefined,
        avatar: bp.avatar || undefined,
        initiative: bp.initiative || 0,
        initiativeRoll: bp.initiativeRoll || 0,
        hasRolledInitiative: Boolean(bp.hasRolledInitiative || bp.initiativeRoll > 0),
        hitPoints: {
          current: bp.hpCurrent,
          max: bp.hpMax,
          temp: bp.tempHp || 0
        },
        armorClass: bp.armorClass || 10,
        isDefeated: bp.hpCurrent <= 0,
        isHiddenFromPlayers: Boolean(bp.isHidden),
        conditions: Array.isArray(bp.conditions) ? bp.conditions : [],
        resistances: Array.isArray(bp.resistances) ? bp.resistances : [],
        vulnerabilities: Array.isArray(bp.vulnerabilities) ? bp.vulnerabilities : [],
        immunities: Array.isArray(bp.immunities) ? bp.immunities : [],
        speed: 30,
        tokenColor: bp.tokenColor || (bp.isEnemy ? TOKEN_COLORS_ENEMY[i % TOKEN_COLORS_ENEMY.length] : TOKEN_COLORS_PLAYER[i % TOKEN_COLORS_PLAYER.length]),
        tokenSize: bp.tokenSize || 1
      }))

      const enemies: Record<string, VttBattleParticipant> = {}
      const selectedPlayerIds: string[] = []

      for (const p of participants) {
        if (p.type === 'enemy') {
          enemies[p.id] = p
        } else if (p.userId) {
          selectedPlayerIds.push(p.userId)
        }
      }

      const sorted = [...participants].sort((a, b) => b.initiativeRoll - a.initiativeRoll || b.initiative - a.initiative)
      const phase = (dbSession.phase || 'ended') as VttBattleState['phase']

      this.battlesByRoom.set(roomCode, {
        isActive: Boolean(dbSession.isActive),
        round: dbSession.round || 1,
        currentTurnIndex: Math.min(Math.max(0, dbSession.currentTurnIndex || 0), Math.max(0, sorted.length - 1)),
        phase,
        participants,
        initiativeOrder: phase === 'combat' ? sorted : [],
        enemies,
        selectedPlayerIds,
        hideEnemyAc: dbSession.hideEnemyAc !== false,
        hideEnemyHpNumbers: Boolean(dbSession.hideEnemyHpNumbers),
        combatLog: Array.isArray(dbSession.combatLog) ? dbSession.combatLog : []
      })
    } catch (error) {
      console.warn(`⚔️ Could not load VTT battle from DB for room ${roomCode}:`, error)
    }
  }

  getBattleState(roomCode: string): VttBattleState | null {
    return this.battlesByRoom.get(roomCode) || null
  }

  getOrCreateEmptyBattle(roomCode: string): VttBattleState {
    const existing = this.battlesByRoom.get(roomCode)
    if (existing) return existing

    const state: VttBattleState = {
      isActive: false,
      round: 0,
      currentTurnIndex: 0,
      phase: 'ended',
      participants: [],
      initiativeOrder: [],
      enemies: {},
      selectedPlayerIds: [],
      hideEnemyAc: true,
      hideEnemyHpNumbers: false,
      combatLog: []
    }
    this.battlesByRoom.set(roomCode, state)
    return state
  }

  startBattleSetup(
    roomCode: string,
    playersInRoom: Array<{
      userId: string
      name: string
      characterId?: string
      avatar?: string
      hpCurrent: number
      hpMax: number
      tempHp?: number
      armorClass: number
      initiative: number
      speed?: number
      stamina?: { current: number; max: number }
    }>
  ): VttBattleState {
    const participants: VttBattleParticipant[] = playersInRoom.map((pl, idx) => ({
      id: pl.userId,
      name: pl.name,
      type: 'player',
      userId: pl.userId,
      characterId: pl.characterId,
      avatar: pl.avatar,
      initiative: pl.initiative,
      initiativeRoll: 0,
      hasRolledInitiative: false,
      hitPoints: { current: pl.hpCurrent, max: pl.hpMax, temp: pl.tempHp || 0 },
      armorClass: pl.armorClass,
      isDefeated: pl.hpCurrent <= 0,
      isHiddenFromPlayers: false,
      conditions: [],
      resistances: [],
      vulnerabilities: [],
      immunities: [],
      speed: pl.speed || 30,
      stamina: pl.stamina,
      tokenColor: TOKEN_COLORS_PLAYER[idx % TOKEN_COLORS_PLAYER.length],
      tokenSize: 1
    }))

    const state: VttBattleState = {
      isActive: false,
      round: 0,
      currentTurnIndex: 0,
      phase: 'setup',
      participants,
      initiativeOrder: [],
      enemies: {},
      selectedPlayerIds: playersInRoom.map(p => p.userId),
      hideEnemyAc: true,
      hideEnemyHpNumbers: false,
      combatLog: []
    }

    this.battlesByRoom.set(roomCode, state)

    // Auto-place player tokens onto active scene without overwriting positions of players already on map
    const scene = vttSceneStore.getActiveScene(roomCode)
    vttSceneStore.ensurePlayerTokensOnScene(
      roomCode,
      scene.id,
      participants.map(p => ({
        userId: p.userId || p.id,
        name: p.name,
        avatar: p.avatar,
        color: p.tokenColor
      }))
    )

    this.persistBattle(roomCode, state)
    return state
  }

  addPlayerParticipant(
    roomCode: string,
    player: {
      userId: string
      name: string
      characterId?: string
      avatar?: string
      hpCurrent: number
      hpMax: number
      tempHp?: number
      armorClass: number
      initiative: number
      speed?: number
      stamina?: { current: number; max: number }
    }
  ): VttBattleParticipant {
    const state = this.getOrCreateEmptyBattle(roomCode)
    if (state.phase === 'ended') {
      state.phase = 'setup'
    }

    const existing = state.participants.find(p => p.id === player.userId || p.userId === player.userId)
    if (existing) {
      existing.name = player.name
      existing.characterId = player.characterId || existing.characterId
      existing.avatar = player.avatar || existing.avatar
      existing.hitPoints = { current: player.hpCurrent, max: player.hpMax, temp: player.tempHp || 0 }
      existing.armorClass = player.armorClass
      existing.initiative = player.initiative
      existing.speed = player.speed || 30
      if (player.stamina) existing.stamina = player.stamina
      this.persistBattle(roomCode, state)
      return existing
    }

    const colorIdx = state.participants.filter(p => p.type === 'player').length
    const participant: VttBattleParticipant = {
      id: player.userId,
      name: player.name,
      type: 'player',
      userId: player.userId,
      characterId: player.characterId,
      avatar: player.avatar,
      initiative: player.initiative,
      initiativeRoll: state.phase === 'combat' ? rollDie(20) + player.initiative : 0,
      hasRolledInitiative: state.phase === 'combat',
      hitPoints: { current: player.hpCurrent, max: player.hpMax, temp: player.tempHp || 0 },
      armorClass: player.armorClass,
      isDefeated: player.hpCurrent <= 0,
      isHiddenFromPlayers: false,
      conditions: [],
      resistances: [],
      vulnerabilities: [],
      immunities: [],
      speed: player.speed || 30,
      stamina: player.stamina,
      tokenColor: TOKEN_COLORS_PLAYER[colorIdx % TOKEN_COLORS_PLAYER.length],
      tokenSize: 1
    }

    state.participants.push(participant)
    if (!state.selectedPlayerIds.includes(player.userId)) {
      state.selectedPlayerIds.push(player.userId)
    }

    if (state.phase === 'combat') {
      this.resortInitiativeOrder(state)
    }

    const scene = vttSceneStore.getActiveScene(roomCode)
    vttSceneStore.ensurePlayerTokensOnScene(roomCode, scene.id, [
      {
        userId: participant.userId || participant.id,
        name: participant.name,
        avatar: participant.avatar,
        color: participant.tokenColor
      }
    ])

    this.persistBattle(roomCode, state)
    return participant
  }

  removeParticipant(roomCode: string, participantId: string): boolean {
    const state = this.battlesByRoom.get(roomCode)
    if (!state) return false

    const idx = state.participants.findIndex(p => p.id === participantId)
    if (idx === -1) return false

    const [removed] = state.participants.splice(idx, 1)
    delete state.enemies[participantId]
    state.selectedPlayerIds = state.selectedPlayerIds.filter(id => id !== participantId)

    const orderIdx = state.initiativeOrder.findIndex(p => p.id === participantId)
    if (orderIdx !== -1) {
      state.initiativeOrder.splice(orderIdx, 1)
      if (state.currentTurnIndex >= state.initiativeOrder.length) {
        state.currentTurnIndex = 0
      }
    }

    vttSceneStore.removeTokenByParticipantId(roomCode, removed.id)
    this.persistBattle(roomCode, state)
    return true
  }

  addEnemy(
    roomCode: string,
    payload: {
      name: string
      hpMax: number
      armorClass: number
      initiative?: number
      avatar?: string
      tokenColor?: string
      tokenSize?: number
      isHiddenFromPlayers?: boolean
      resistances?: string[]
      vulnerabilities?: string[]
      immunities?: string[]
      x?: number
      y?: number
    }
  ): VttBattleParticipant {
    const state = this.getOrCreateEmptyBattle(roomCode)
    if (state.phase === 'ended') {
      state.phase = 'setup'
    }

    const enemyCount = Object.keys(state.enemies).length
    const id = `enemy_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`
    const initMod = Number(payload.initiative) || 0
    const autoRoll = state.phase === 'combat' ? rollDie(20) + initMod : 0

    const enemy: VttBattleParticipant = {
      id,
      name: payload.name.trim() || `Enemigo ${enemyCount + 1}`,
      type: 'enemy',
      avatar: payload.avatar,
      initiative: initMod,
      initiativeRoll: autoRoll,
      hasRolledInitiative: state.phase === 'combat',
      hitPoints: { current: Math.max(1, payload.hpMax), max: Math.max(1, payload.hpMax), temp: 0 },
      armorClass: Math.max(1, payload.armorClass || 10),
      isDefeated: false,
      isHiddenFromPlayers: Boolean(payload.isHiddenFromPlayers),
      conditions: [],
      resistances: payload.resistances || [],
      vulnerabilities: payload.vulnerabilities || [],
      immunities: payload.immunities || [],
      speed: 30,
      tokenColor: payload.tokenColor || TOKEN_COLORS_ENEMY[enemyCount % TOKEN_COLORS_ENEMY.length],
      tokenSize: Math.max(1, Math.min(4, payload.tokenSize || 1))
    }

    state.participants.push(enemy)
    state.enemies[enemy.id] = enemy

    if (state.phase === 'combat') {
      this.resortInitiativeOrder(state)
    }

    // Spawn token on active scene
    const scene = vttSceneStore.getActiveScene(roomCode)
    const cell = scene.grid.cellSize || 64
    vttSceneStore.addToken(roomCode, scene.id, {
      participantId: enemy.id,
      label: enemy.name,
      imageUrl: enemy.avatar,
      color: enemy.tokenColor,
      x: payload.x ?? cell * (8 + (enemyCount % 5) * 2),
      y: payload.y ?? cell * (3 + Math.floor(enemyCount / 5) * 2),
      sizeCells: enemy.tokenSize,
      type: 'enemy',
      hidden: enemy.isHiddenFromPlayers
    })

    this.persistBattle(roomCode, state)
    return enemy
  }

  startInitiativePhase(roomCode: string): VttBattleState {
    const state = this.getOrCreateEmptyBattle(roomCode)
    if (state.participants.length === 0) {
      throw new Error('Add at least one participant before rolling initiative')
    }

    state.phase = 'rolling_initiative'
    state.isActive = false
    for (const p of state.participants) {
      p.initiativeRoll = 0
      p.hasRolledInitiative = false
    }

    this.persistBattle(roomCode, state)
    return state
  }

  rollParticipantInitiative(
    roomCode: string,
    actorUserId: string,
    actorRole: 'DM' | 'Player',
    participantId: string,
    rng: () => number = Math.random
  ): {
    participant: VttBattleParticipant
    d20: number
    modifier: number
    total: number
    allRolled: boolean
    diceRollEvent: VttDiceRollEvent
  } {
    const state = this.battlesByRoom.get(roomCode)
    if (!state) {
      throw new Error('Battle not active in room')
    }

    const participant = state.participants.find(p => p.id === participantId)
    if (!participant) {
      throw new Error('Participant not found')
    }

    if (actorRole !== 'DM' && participant.userId !== actorUserId) {
      throw new Error('Players can only roll their own initiative')
    }

    const d20 = rollDie(20, rng)
    const modifier = participant.initiative || 0
    const total = d20 + modifier

    participant.initiativeRoll = total
    participant.hasRolledInitiative = true

    const die: IndividualDieRoll = {
      id: `init_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
      type: 'd20',
      sides: 20,
      result: d20,
      kept: true,
      role: 'generic',
      isCritSuccess: d20 === 20,
      isCritFailure: d20 === 1,
      label: 'Iniciativa'
    }

    const diceRollEvent: VttDiceRollEvent = {
      id: `roll_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`,
      userName: participant.name,
      userId: participant.userId || actorUserId,
      timestamp: new Date().toISOString(),
      description: `Iniciativa — ${participant.name}`,
      total,
      details: [`1d20[${d20}]`, modifier >= 0 ? `+${modifier}` : `${modifier}`],
      diceRolled: [{ type: 'd20', count: 1, results: [d20] }],
      diceResults: [{ type: 'd20', result: d20 }],
      animatedDice: [die],
      modifier,
      rollType: 'normal',
      isCritical: d20 === 20 || d20 === 1,
      criticalType: d20 === 20 ? 'success' : d20 === 1 ? 'failure' : undefined,
      isOwn: false
    }

    this.pushLog(state, {
      actorId: participant.id,
      actorName: participant.name,
      actionName: 'Iniciativa',
      kind: 'initiative',
      attackTotal: total,
      summary: `${participant.name} sacó ${total} de iniciativa (1d20[${d20}] ${modifier >= 0 ? '+' : ''}${modifier})`,
      breakdown: [`1d20 = ${d20}`, `Modificador = ${modifier >= 0 ? '+' : ''}${modifier}`, `Total = ${total}`]
    })

    const allRolled = state.participants.length > 0 && state.participants.every(p => p.hasRolledInitiative)
    if (allRolled && state.phase === 'rolling_initiative') {
      this.startCombatPhase(roomCode)
    } else {
      if (state.phase === 'combat') {
        this.resortInitiativeOrder(state)
      }
      this.persistBattle(roomCode, state)
    }

    return { participant, d20, modifier, total, allRolled, diceRollEvent }
  }

  rollAllRemainingInitiative(roomCode: string, dmUserId: string): VttBattleState {
    const state = this.battlesByRoom.get(roomCode)
    if (!state) throw new Error('Battle not active in room')

    for (const p of state.participants) {
      if (!p.hasRolledInitiative) {
        const d20 = rollDie(20)
        p.initiativeRoll = d20 + (p.initiative || 0)
        p.hasRolledInitiative = true
      }
    }

    this.startCombatPhase(roomCode)
    return state
  }

  startCombatPhase(roomCode: string): VttBattleState {
    const state = this.battlesByRoom.get(roomCode)
    if (!state) throw new Error('Battle not active in room')

    for (const p of state.participants) {
      if (!p.hasRolledInitiative) {
        p.initiativeRoll = rollDie(20) + (p.initiative || 0)
        p.hasRolledInitiative = true
      }
    }

    this.resortInitiativeOrder(state)
    state.phase = 'combat'
    state.isActive = true
    state.round = Math.max(1, state.round || 1)
    state.currentTurnIndex = 0

    this.persistBattle(roomCode, state)
    return state
  }

  advanceTurn(
    roomCode: string,
    actorUserId: string,
    actorRole: 'DM' | 'Player',
    direction: 'next' | 'prev' = 'next'
  ): { state: VttBattleState; currentParticipant: VttBattleParticipant; expiredConditions: string[] } {
    const state = this.battlesByRoom.get(roomCode)
    if (!state || !state.isActive || state.initiativeOrder.length === 0) {
      throw new Error('Combat is not active')
    }

    const active = state.initiativeOrder[state.currentTurnIndex]
    if (actorRole !== 'DM') {
      if (direction !== 'next' || !active || active.userId !== actorUserId) {
        throw new Error('Solo el DM o el jugador del turno actual puede avanzar el turno')
      }
    }

    const expiredConditions: string[] = []

    if (direction === 'next') {
      state.currentTurnIndex++
      if (state.currentTurnIndex >= state.initiativeOrder.length) {
        state.currentTurnIndex = 0
        state.round++
      }
      const nextParticipant = state.initiativeOrder[state.currentTurnIndex]
      const expired = tickParticipantConditions(nextParticipant)
      for (const c of expired) {
        expiredConditions.push(`${c.name} (${nextParticipant.name})`)
        this.pushLog(state, {
          actorId: nextParticipant.id,
          actorName: nextParticipant.name,
          actionName: 'Condición expirada',
          kind: 'condition',
          summary: `${c.name} expiró en ${nextParticipant.name}`,
          breakdown: [`Duración completada al inicio de ronda ${state.round}`]
        })
      }
    } else {
      state.currentTurnIndex--
      if (state.currentTurnIndex < 0) {
        if (state.round > 1) {
          state.round--
          state.currentTurnIndex = state.initiativeOrder.length - 1
        } else {
          state.currentTurnIndex = 0
        }
      }
    }

    const currentParticipant = state.initiativeOrder[state.currentTurnIndex]
    this.persistBattle(roomCode, state)
    return { state, currentParticipant, expiredConditions }
  }

  /**
   * Executes an autonomous attack / skill / spell by a Player or DM:
   * - Evaluates real Advantage/Disadvantage + Conditions + ModifierGraph + Target AC
   * - Rolls attack & automatic damage (with crit doubling & resistances/vulnerabilities)
   * - Automatically applies damage to target HP (absorbing Temp HP first)
   * - Logs undoable entry in combatLog & generates rich VttDiceRollEvent for 3D/2D animation
   */
  executeAttack(
    roomCode: string,
    actorUserId: string,
    actorRole: 'DM' | 'Player',
    payload: Omit<AttackExecutionInput, 'attackerConditions' | 'target'> & {
      targetId?: string | null
      applyDamageAutomatically?: boolean
    },
    rng: () => number = Math.random
  ): {
    resolution: ReturnType<typeof resolveAttackAction>
    logEntry: CombatLogEntry
    diceRollEventForDm: VttDiceRollEvent
    diceRollEventForPlayers: VttDiceRollEvent
    targetParticipant: VttBattleParticipant | null
  } {
    const state = this.getOrCreateEmptyBattle(roomCode)

    const attackerParticipant =
      state.participants.find(p => p.id === payload.attackerId || p.userId === payload.attackerId) || null

    if (actorRole !== 'DM' && attackerParticipant && attackerParticipant.userId && attackerParticipant.userId !== actorUserId) {
      throw new Error('Players can only execute attacks for their own character')
    }

    const targetParticipant = payload.targetId
      ? state.participants.find(p => p.id === payload.targetId) || null
      : null

    const resolution = resolveAttackAction(
      {
        ...payload,
        attackerConditions: attackerParticipant?.conditions || [],
        target: targetParticipant
          ? {
              id: targetParticipant.id,
              name: targetParticipant.name,
              armorClass: targetParticipant.armorClass,
              conditions: targetParticipant.conditions,
              resistances: targetParticipant.resistances,
              vulnerabilities: targetParticipant.vulnerabilities,
              immunities: targetParticipant.immunities
            }
          : null
      },
      rng
    )

    let damageApplied = 0
    let previousHp: number | undefined
    let previousTempHp: number | undefined

    const shouldApply = payload.applyDamageAutomatically !== false
    if (shouldApply && targetParticipant && resolution.totalDamage > 0) {
      const snap = applyDamageToParticipant(targetParticipant, resolution.totalDamage)
      damageApplied = snap.appliedDamage
      previousHp = snap.previousHp
      previousTempHp = snap.previousTempHp

      // Sync target if also in enemies map
      if (state.enemies[targetParticipant.id]) {
        state.enemies[targetParticipant.id] = targetParticipant
      }
    }

    const outcomeText =
      resolution.hitOutcome === 'crit_hit'
        ? '¡CRÍTICO!'
        : resolution.hitOutcome === 'crit_miss'
          ? 'PIFIA (NAT 1)'
          : resolution.hitOutcome === 'hit'
            ? 'Impacta'
            : resolution.hitOutcome === 'miss'
              ? 'Falla'
              : 'Automático'

    const targetSuffix = targetParticipant ? ` → ${targetParticipant.name}` : ''
    const dmgSuffix =
      resolution.totalDamage > 0
        ? ` · ${resolution.totalDamage} daño${damageApplied > 0 ? ' aplicado' : ''}`
        : ''

    const logEntry = this.pushLog(state, {
      actorId: attackerParticipant?.id || payload.attackerId,
      actorName: payload.attackerName,
      targetId: targetParticipant?.id,
      targetName: targetParticipant?.name,
      actionName: payload.attackName,
      kind: 'attack',
      hitOutcome: resolution.hitOutcome,
      attackTotal: resolution.attackTotal ?? undefined,
      damageApplied: damageApplied > 0 ? damageApplied : undefined,
      previousHp,
      previousTempHp,
      summary: `${payload.attackerName} usa ${payload.attackName}${targetSuffix}: ${outcomeText}${resolution.attackTotal !== null ? ` (${resolution.attackTotal})` : ''}${dmgSuffix}`,
      breakdown: resolution.breakdown
    })

    const groupedMap = new Map<string, number[]>()
    for (const die of resolution.allDice) {
      const arr = groupedMap.get(die.type) || []
      arr.push(die.result)
      groupedMap.set(die.type, arr)
    }

    const diceRolled = Array.from(groupedMap.entries()).map(([type, results]) => ({
      type,
      count: results.length,
      results
    }))

    const baseRollEvent: Omit<VttDiceRollEvent, 'combatContext'> = {
      id: `roll_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`,
      userName: payload.attackerName,
      userId: actorUserId,
      timestamp: new Date().toISOString(),
      description: `${payload.attackName}${targetSuffix}`,
      total: resolution.totalDamage > 0 && resolution.attackTotal === null
        ? resolution.totalDamage
        : (resolution.attackTotal ?? resolution.totalDamage),
      details: resolution.breakdown,
      diceRolled,
      diceResults: resolution.allDice.map(d => ({
        type: d.type,
        result: d.result,
        isAdvantageDisadvantage: resolution.effectiveRollMode !== 'normal' && d.type === 'd20',
        isSelectedDie: d.kept
      })),
      animatedDice: resolution.allDice,
      modifier: resolution.attackModifierTotal,
      rollType: resolution.effectiveRollMode,
      isCritical: resolution.isCriticalSuccess || resolution.isCriticalFailure,
      criticalType: resolution.isCriticalSuccess
        ? 'success'
        : resolution.isCriticalFailure
          ? 'failure'
          : undefined,
      isOwn: false,
      advantageSources: resolution.advantageSources,
      disadvantageSources: resolution.disadvantageSources,
      appliedConditions: resolution.appliedConditions
    }

    const commonCombatCtx = {
      actionName: payload.attackName,
      attackerId: attackerParticipant?.id || payload.attackerId,
      attackerName: payload.attackerName,
      targetId: targetParticipant?.id,
      targetName: targetParticipant?.name,
      hitOutcome: resolution.hitOutcome,
      attackTotal: resolution.attackTotal ?? undefined,
      effectiveRollMode: resolution.effectiveRollMode,
      advantageSources: resolution.advantageSources,
      disadvantageSources: resolution.disadvantageSources,
      appliedConditions: resolution.appliedConditions,
      damageTotal: resolution.totalDamage,
      damageApplied,
      damageByType: resolution.damageByType,
      breakdown: resolution.breakdown,
      logEntryId: logEntry.id
    }

    const hideAc = Boolean(state.hideEnemyAc && targetParticipant?.type === 'enemy')

    const diceRollEventForDm: VttDiceRollEvent = {
      ...baseRollEvent,
      combatContext: {
        ...commonCombatCtx,
        targetAc: resolution.effectiveTargetAc,
        targetAcHidden: false
      }
    }

    const diceRollEventForPlayers: VttDiceRollEvent = {
      ...baseRollEvent,
      combatContext: {
        ...commonCombatCtx,
        targetAc: hideAc ? null : resolution.effectiveTargetAc,
        targetAcHidden: hideAc
      }
    }

    this.persistBattle(roomCode, state)
    return { resolution, logEntry, diceRollEventForDm, diceRollEventForPlayers, targetParticipant }
  }

  adjustParticipantHp(
    roomCode: string,
    actorUserId: string,
    actorRole: 'DM' | 'Player',
    targetId: string,
    options: { damage?: number; healing?: number; tempHp?: number; reason?: string }
  ): { participant: VttBattleParticipant; logEntry: CombatLogEntry } {
    const state = this.battlesByRoom.get(roomCode)
    if (!state) throw new Error('Battle not active')

    const participant = state.participants.find(p => p.id === targetId)
    if (!participant) throw new Error('Participant not found')

    if (actorRole !== 'DM' && participant.userId !== actorUserId) {
      throw new Error('Players can only adjust their own HP')
    }

    let previousHp = participant.hitPoints.current
    let previousTempHp = participant.hitPoints.temp || 0
    let summary = ''
    let kind: CombatLogEntry['kind'] = 'damage'
    let damageApplied = 0

    if (typeof options.tempHp === 'number') {
      participant.hitPoints.temp = Math.max(0, Math.floor(options.tempHp))
      kind = 'heal'
      summary = `${participant.name} obtuvo ${participant.hitPoints.temp} HP temporal`
    } else if (options.damage && options.damage > 0) {
      const snap = applyDamageToParticipant(participant, options.damage)
      previousHp = snap.previousHp
      previousTempHp = snap.previousTempHp
      damageApplied = snap.appliedDamage
      kind = 'damage'
      summary = `${participant.name} recibió ${damageApplied} de daño${options.reason ? ` (${options.reason})` : ''}`
    } else if (options.healing && options.healing > 0) {
      const snap = applyHealingToParticipant(participant, options.healing)
      previousHp = snap.previousHp
      previousTempHp = snap.previousTempHp
      kind = 'heal'
      summary = `${participant.name} recuperó ${snap.appliedHealing} HP${options.reason ? ` (${options.reason})` : ''}`
    }

    const logEntry = this.pushLog(state, {
      actorId: actorUserId,
      actorName: actorRole === 'DM' ? 'DM' : participant.name,
      targetId: participant.id,
      targetName: participant.name,
      actionName: options.reason || (kind === 'heal' ? 'Curación' : 'Daño manual'),
      kind,
      damageApplied: damageApplied > 0 ? damageApplied : undefined,
      previousHp,
      previousTempHp,
      summary,
      breakdown: [`HP: ${previousHp} → ${participant.hitPoints.current}/${participant.hitPoints.max}`]
    })

    this.persistBattle(roomCode, state)
    return { participant, logEntry }
  }

  undoCombatLogEntry(roomCode: string, entryId: string): { entry: CombatLogEntry; target: VttBattleParticipant } {
    const state = this.battlesByRoom.get(roomCode)
    if (!state) throw new Error('Battle not active')

    const entry = state.combatLog.find(e => e.id === entryId)
    if (!entry) throw new Error('Combat log entry not found')
    if (entry.undone) throw new Error('Entry was already undone')
    if (!entry.targetId || entry.previousHp === undefined) {
      throw new Error('This log entry cannot be undone')
    }

    const target = state.participants.find(p => p.id === entry.targetId)
    if (!target) throw new Error('Target participant no longer exists')

    target.hitPoints.current = entry.previousHp
    if (entry.previousTempHp !== undefined) {
      target.hitPoints.temp = entry.previousTempHp
    }
    target.isDefeated = target.hitPoints.current <= 0
    entry.undone = true

    this.persistBattle(roomCode, state)
    return { entry, target }
  }

  addCondition(
    roomCode: string,
    actorUserId: string,
    actorRole: 'DM' | 'Player',
    targetId: string,
    condition: ActiveCondition
  ): VttBattleParticipant {
    const state = this.battlesByRoom.get(roomCode)
    if (!state) throw new Error('Battle not active')

    const participant = state.participants.find(p => p.id === targetId)
    if (!participant) throw new Error('Participant not found')

    if (actorRole !== 'DM' && participant.userId !== actorUserId) {
      throw new Error('Players can only manage conditions on their own character')
    }

    // Avoid duplicate preset condition (replace duration/details if same preset)
    const existingIdx = condition.conditionId !== 'custom'
      ? participant.conditions.findIndex(c => c.conditionId === condition.conditionId)
      : -1

    if (existingIdx !== -1) {
      participant.conditions[existingIdx] = condition
    } else {
      participant.conditions.push(condition)
    }

    this.pushLog(state, {
      actorId: actorUserId,
      actorName: actorRole === 'DM' ? 'DM' : participant.name,
      targetId: participant.id,
      targetName: participant.name,
      actionName: condition.name,
      kind: 'condition',
      summary: `${condition.name} aplicado a ${participant.name}${condition.durationRounds ? ` (${condition.durationRounds} rondas)` : ''}`,
      breakdown: [condition.notes || condition.kind]
    })

    this.persistBattle(roomCode, state)
    return participant
  }

  removeCondition(
    roomCode: string,
    actorUserId: string,
    actorRole: 'DM' | 'Player',
    targetId: string,
    conditionId: string
  ): VttBattleParticipant {
    const state = this.battlesByRoom.get(roomCode)
    if (!state) throw new Error('Battle not active')

    const participant = state.participants.find(p => p.id === targetId)
    if (!participant) throw new Error('Participant not found')

    if (actorRole !== 'DM' && participant.userId !== actorUserId) {
      throw new Error('Players can only manage conditions on their own character')
    }

    participant.conditions = participant.conditions.filter(c => c.id !== conditionId)
    this.persistBattle(roomCode, state)
    return participant
  }

  toggleEnemyHidden(roomCode: string, enemyId: string, hidden: boolean): VttBattleParticipant {
    const state = this.battlesByRoom.get(roomCode)
    if (!state) throw new Error('Battle not active')

    const participant = state.participants.find(p => p.id === enemyId)
    if (!participant) throw new Error('Enemy not found')

    participant.isHiddenFromPlayers = hidden
    vttSceneStore.setTokenHiddenByParticipantId(roomCode, enemyId, hidden)
    this.persistBattle(roomCode, state)
    return participant
  }

  updateSettings(
    roomCode: string,
    settings: { hideEnemyAc?: boolean; hideEnemyHpNumbers?: boolean }
  ): VttBattleState {
    const state = this.getOrCreateEmptyBattle(roomCode)
    if (settings.hideEnemyAc !== undefined) state.hideEnemyAc = settings.hideEnemyAc
    if (settings.hideEnemyHpNumbers !== undefined) state.hideEnemyHpNumbers = settings.hideEnemyHpNumbers
    this.persistBattle(roomCode, state)
    return state
  }

  endBattle(roomCode: string): VttBattleState | null {
    const state = this.battlesByRoom.get(roomCode)
    if (!state) return null

    state.isActive = false
    state.phase = 'ended'
    this.persistBattle(roomCode, state)
    return state
  }

  /**
   * Sanitizes battle state for Players:
   * - Removes hidden enemies completely from participants, initiativeOrder, enemies
   * - Hides enemy numeric AC when `hideEnemyAc` is enabled
   * - Masks exact enemy HP numbers when `hideEnemyHpNumbers` is enabled (preserves 0..100 ratio)
   */
  sanitizeBattleForRole(state: VttBattleState | null, role: 'DM' | 'Player'): VttBattleState | null {
    if (!state) return null
    if (role === 'DM') {
      return state
    }

    const maskParticipant = (p: VttBattleParticipant): VttBattleParticipant => {
      if (p.type !== 'enemy') return p
      const ratio = p.hitPoints.max > 0 ? Math.round((p.hitPoints.current / p.hitPoints.max) * 100) : 0
      return {
        ...p,
        armorClass: state.hideEnemyAc ? 0 : p.armorClass,
        hitPoints: state.hideEnemyHpNumbers
          ? { current: ratio, max: 100, temp: 0 }
          : { ...p.hitPoints }
      }
    }

    const visibleParticipants = state.participants
      .filter(p => !p.isHiddenFromPlayers)
      .map(maskParticipant)

    const visibleOrder = state.initiativeOrder
      .filter(p => !p.isHiddenFromPlayers)
      .map(maskParticipant)

    const activeRaw = state.initiativeOrder[state.currentTurnIndex]
    const mappedTurnIdx = activeRaw
      ? Math.max(0, visibleOrder.findIndex(p => p.id === activeRaw.id))
      : 0

    const visibleEnemies: Record<string, VttBattleParticipant> = {}
    for (const [k, v] of Object.entries(state.enemies)) {
      if (!v.isHiddenFromPlayers) {
        visibleEnemies[k] = maskParticipant(v)
      }
    }

    return {
      ...state,
      currentTurnIndex: mappedTurnIdx,
      participants: visibleParticipants,
      initiativeOrder: visibleOrder,
      enemies: visibleEnemies
    }
  }

  private resortInitiativeOrder(state: VttBattleState): void {
    const activeId = state.initiativeOrder[state.currentTurnIndex]?.id
    state.initiativeOrder = [...state.participants].sort(
      (a, b) => b.initiativeRoll - a.initiativeRoll || b.initiative - a.initiative
    )
    if (activeId) {
      const nextIdx = state.initiativeOrder.findIndex(p => p.id === activeId)
      state.currentTurnIndex = nextIdx >= 0 ? nextIdx : 0
    }
  }

  private pushLog(
    state: VttBattleState,
    entry: Omit<CombatLogEntry, 'id' | 'timestamp' | 'round'>
  ): CombatLogEntry {
    const full: CombatLogEntry = {
      ...entry,
      id: `log_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`,
      timestamp: new Date().toISOString(),
      round: state.round || 1
    }
    state.combatLog.unshift(full)
    if (state.combatLog.length > 80) {
      state.combatLog = state.combatLog.slice(0, 80)
    }
    return full
  }

  private persistBattle(roomCode: string, state: VttBattleState): void {
    const dbRoomId = this.roomDbIds.get(roomCode)
    if (!dbRoomId) return

    const save = async () => {
      const sessionId = `battle_${dbRoomId}`
      const session = await (prisma as any).battle_sessions?.upsert({
        where: { roomId: dbRoomId },
        update: {
          isActive: state.isActive,
          round: state.round,
          currentTurnIndex: state.currentTurnIndex,
          phase: state.phase,
          hideEnemyAc: state.hideEnemyAc,
          hideEnemyHpNumbers: state.hideEnemyHpNumbers,
          combatLog: state.combatLog
        },
        create: {
          id: sessionId,
          roomId: dbRoomId,
          isActive: state.isActive,
          round: state.round,
          currentTurnIndex: state.currentTurnIndex,
          phase: state.phase,
          hideEnemyAc: state.hideEnemyAc,
          hideEnemyHpNumbers: state.hideEnemyHpNumbers,
          combatLog: state.combatLog
        }
      })

      if (!session) return

      await (prisma as any).battle_participants?.deleteMany({ where: { battleId: session.id } })
      if (state.participants.length > 0) {
        await (prisma as any).battle_participants?.createMany({
          data: state.participants.map(p => ({
            id: `${session.id}_${p.id}`,
            battleId: session.id,
            userId: p.userId && !p.userId.startsWith('guest_') && !p.userId.startsWith('user_') ? p.userId : null,
            characterId: p.characterId || null,
            name: p.name,
            isEnemy: p.type === 'enemy',
            initiative: p.initiative,
            initiativeRoll: p.initiativeRoll,
            hasRolledInitiative: p.hasRolledInitiative,
            hpCurrent: p.hitPoints.current,
            hpMax: p.hitPoints.max,
            tempHp: p.hitPoints.temp || 0,
            armorClass: p.armorClass,
            isHidden: p.isHiddenFromPlayers,
            avatar: p.avatar || null,
            conditions: p.conditions,
            resistances: p.resistances,
            vulnerabilities: p.vulnerabilities,
            immunities: p.immunities,
            tokenColor: p.tokenColor,
            tokenSize: p.tokenSize
          })),
          skipDuplicates: true
        })
      }
    }

    save().catch((err: any) => console.warn('⚔️ Battle DB persist skipped:', err?.message || err))
  }
}

export const vttBattleStore = new VttBattleStore()
