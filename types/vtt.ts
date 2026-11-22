import type { AttackCategoryId, AttackFormId, DamageTypeId, ModifierEdge } from './modifiers'

export type RollMode = 'normal' | 'advantage' | 'disadvantage'

export type ConditionId =
  | 'poisoned'
  | 'prone'
  | 'blinded'
  | 'frightened'
  | 'restrained'
  | 'stunned'
  | 'paralyzed'
  | 'incapacitated'
  | 'invisible'
  | 'charmed'
  | 'deafened'
  | 'petrified'
  | 'unconscious'
  | 'blessed'
  | 'baned'
  | 'concentrating'
  | 'hasted'
  | 'marked'
  | 'dodging'
  | 'raging'
  | 'custom'

export interface ActiveCondition {
  id: string
  conditionId: ConditionId
  name: string
  kind: 'buff' | 'debuff' | 'neutral'
  durationRounds?: number | null
  sourceName?: string
  notes?: string
  /** Flat bonus/penalty to attack rolls (e.g. -2, +2) */
  attackRollMod?: number
  /** Extra dice added/subtracted on attack rolls (e.g. '+1d4' for Bless, '-1d4' for Bane) */
  attackRollDice?: string
  /** Flat bonus/penalty to damage rolls (e.g. +2 for Rage) */
  damageBonus?: number
  /** Extra damage dice (e.g. '1d6') */
  damageDice?: string
  damageType?: DamageTypeId | string
  /** Restrict damage bonus to specific attack form (e.g. 'melee' for Rage) */
  onlyAttackForm?: AttackFormId
  /** Effect on attacker's own roll mode */
  rollModeEffect?: 'advantage' | 'disadvantage'
  /** Effect on incoming attacks targeting this creature */
  grantsIncomingMode?: 'advantage' | 'disadvantage'
  /** Special D&D 5e Prone rule: melee incoming advantage, ranged incoming disadvantage */
  proneIncomingRule?: boolean
  /** AC bonus/penalty (e.g. +2 for Haste, -2 for vulnerability) */
  acBonus?: number
  /** Auto-crit on melee hit (Paralyzed / Unconscious) */
  autoCritMelee?: boolean
}

export interface ConditionPreset {
  conditionId: ConditionId
  name: string
  shortLabel: string
  kind: 'buff' | 'debuff' | 'neutral'
  description: string
  defaults: Omit<ActiveCondition, 'id' | 'conditionId' | 'name' | 'kind'>
}

export type DieType = 'd4' | 'd6' | 'd8' | 'd10' | 'd12' | 'd20' | 'd100'

export interface IndividualDieRoll {
  id: string
  type: DieType
  sides: number
  result: number
  kept: boolean
  role: 'attack' | 'damage' | 'bonus' | 'penalty' | 'generic'
  isCritSuccess?: boolean
  isCritFailure?: boolean
  damageType?: string
  label?: string
}

export type HitOutcome = 'hit' | 'miss' | 'crit_hit' | 'crit_miss' | 'auto'

export interface DamageTypeAmount {
  damageType: string
  rawAmount: number
  finalAmount: number
  modifierApplied?: 'resistance' | 'vulnerability' | 'immunity'
}

export interface CombatRollContext {
  actionName: string
  attackerId?: string
  attackerName: string
  targetId?: string
  targetName?: string
  hitOutcome: HitOutcome
  attackTotal?: number
  targetAc?: number | null
  targetAcHidden?: boolean
  effectiveRollMode: RollMode
  advantageSources: string[]
  disadvantageSources: string[]
  appliedConditions: string[]
  damageTotal: number
  damageApplied: number
  damageByType: DamageTypeAmount[]
  breakdown: string[]
  logEntryId?: string
}

export type DiceSkinId =
  | 'cosmic_blood_milk'
  | 'fire_ice'
  | 'bone'
  | 'beer_liquid'
  | 'crystal_sky'
  | 'white_fur'

export interface DiceSkinDefinition {
  id: DiceSkinId
  name: string
  shortName: string
  description: string
  swatchCss: string
  accentHex: string
}

export interface VttDiceRollEvent {
  id: string
  userName: string
  userId: string
  timestamp: string | Date
  description: string
  total: number
  details: (string | number)[]
  diceRolled: { type: string; count: number; results: number[] }[]
  diceResults: {
    type: string
    result: number
    isAdvantageDisadvantage?: boolean
    discardedRoll?: number
    selectedRoll?: number
    isSelectedDie?: boolean
  }[]
  /** Rich per-die telemetry for 3D animations */
  animatedDice?: IndividualDieRoll[]
  /** Selected 3D dice skin of the player who rolled */
  diceSkin?: DiceSkinId
  modifier: number
  rollType: RollMode | string
  isCritical: boolean
  criticalType?: 'success' | 'failure'
  isOwn: boolean
  advantageSources?: string[]
  disadvantageSources?: string[]
  appliedConditions?: string[]
  combatContext?: CombatRollContext
}

export interface AttackExecutionInput {
  attackerId: string
  attackerName: string
  attackName: string
  attackBonus?: number | null
  damageFormula?: string | null
  damageType?: string | null
  attackCategory?: AttackCategoryId | string | null
  attackForm?: AttackFormId | string | null
  attackType?: string | null
  /** If true, skips d20 to-hit roll and resolves damage directly (e.g. Magic Missile / Save-based spell) */
  autoHit?: boolean
  /** Character modifierGraph edges & equipped items */
  characterModifiers?: ModifierEdge[]
  equippedItemIds?: string[]
  attackerConditions?: ActiveCondition[]
  manualRollMode?: RollMode
  extraAttackMod?: number
  extraDamageMod?: number
  target?: {
    id: string
    name: string
    armorClass: number
    conditions?: ActiveCondition[]
    resistances?: string[]
    vulnerabilities?: string[]
    immunities?: string[]
  } | null
}

export interface AttackResolutionResult {
  actionName: string
  effectiveRollMode: RollMode
  advantageSources: string[]
  disadvantageSources: string[]
  appliedConditions: string[]
  attackDice: IndividualDieRoll[]
  attackModifierTotal: number
  attackTotal: number | null
  effectiveTargetAc: number | null
  hitOutcome: HitOutcome
  isCriticalSuccess: boolean
  isCriticalFailure: boolean
  damageDice: IndividualDieRoll[]
  damageByType: DamageTypeAmount[]
  totalDamage: number
  allDice: IndividualDieRoll[]
  breakdown: string[]
}

export interface VttBattleParticipant {
  id: string
  name: string
  type: 'player' | 'enemy'
  userId?: string
  characterId?: string
  avatar?: string
  initiative: number
  initiativeRoll: number
  hasRolledInitiative: boolean
  hitPoints: {
    current: number
    max: number
    temp: number
  }
  armorClass: number
  isDefeated: boolean
  isHiddenFromPlayers: boolean
  conditions: ActiveCondition[]
  resistances: string[]
  vulnerabilities: string[]
  immunities: string[]
  speed: number
  stamina?: { current: number; max: number }
  tokenColor: string
  tokenSize: number
}

export interface CombatLogEntry {
  id: string
  timestamp: string
  round: number
  actorId?: string
  actorName: string
  targetId?: string
  targetName?: string
  actionName: string
  kind: 'attack' | 'damage' | 'heal' | 'condition' | 'initiative' | 'turn' | 'roll'
  hitOutcome?: HitOutcome
  attackTotal?: number
  damageApplied?: number
  previousHp?: number
  previousTempHp?: number
  undone?: boolean
  summary: string
  breakdown: string[]
}

export interface VttBattleState {
  isActive: boolean
  round: number
  currentTurnIndex: number
  phase: 'setup' | 'rolling_initiative' | 'combat' | 'ended'
  participants: VttBattleParticipant[]
  initiativeOrder: VttBattleParticipant[]
  enemies: Record<string, VttBattleParticipant>
  selectedPlayerIds: string[]
  hideEnemyAc: boolean
  hideEnemyHpNumbers: boolean
  combatLog: CombatLogEntry[]
}

// ==========================================
// Tactical Map / Owlbear-Style VTT Types
// ==========================================

export type GridType = 'square' | 'hex' | 'none'

export interface GridConfig {
  type: GridType
  cellSize: number
  /** Metric scale per grid cell (D&D 5e standard: 1.5 m) */
  metersPerCell?: number
  /** Legacy field kept for backwards compatibility */
  feetPerCell: number
  visible: boolean
  snap: boolean
  color: string
  opacity: number
  offsetX: number
  offsetY: number
  /** How background map fits board width/height ('fill' stretches to adjusted size, 'contain' keeps aspect ratio) */
  mapFit?: 'fill' | 'contain'
}

export interface MapToken {
  id: string
  participantId?: string
  label: string
  imageUrl?: string
  color: string
  x: number
  y: number
  sizeCells: number
  type: 'player' | 'enemy' | 'npc' | 'prop'
  ownerUserId?: string
  hidden: boolean
  elevation?: number
  rotation?: number
  locked?: boolean
}

export interface FogPoint {
  x: number
  y: number
}

export interface FogShape {
  id: string
  mode: 'hide' | 'reveal'
  shape: 'rect' | 'circle' | 'polygon'
  x?: number
  y?: number
  width?: number
  height?: number
  radius?: number
  points?: FogPoint[]
}

export interface DrawingStroke {
  id: string
  authorId: string
  authorName?: string
  color: string
  width: number
  points: FogPoint[]
}

export type AoETemplateKind = 'circle' | 'cone' | 'line' | 'square'

export interface AoETemplate {
  id: string
  authorId: string
  kind: AoETemplateKind
  originX: number
  originY: number
  targetX: number
  targetY: number
  radiusMeters?: number
  radiusFeet: number
  widthFeet?: number
  color: string
  label?: string
  persistent: boolean
}

export interface MapPing {
  id: string
  userId: string
  userName: string
  x: number
  y: number
  color: string
  createdAt: number
}

export interface VttScene {
  id: string
  roomCode: string
  name: string
  mapImageUrl?: string | null
  mapWidth: number
  mapHeight: number
  grid: GridConfig
  fogEnabled: boolean
  fogBaseCovered: boolean
  fogShapes: FogShape[]
  tokens: MapToken[]
  drawings: DrawingStroke[]
  templates: AoETemplate[]
  isActive: boolean
  createdAt: string
  updatedAt: string
}

export interface DmHandout {
  id: string
  roomCode: string
  title: string
  imageUrl: string
  caption?: string
  sharedBy: string
  isVisibleToAll: boolean
  /** Timestamp updated each time DM explicitly projects this handout */
  shownAt?: number
  createdAt: string
}

// ==========================================
// Synchronized YouTube Music Types
// ==========================================

export interface SyncMusicTrack {
  id: string
  videoId?: string
  playlistId?: string
  title: string
  artist?: string
  url: string
  thumbnail?: string
  duration?: number
  category?: 'lobby' | 'battle' | 'tense' | 'ambient' | 'custom'
  isSoundEffect?: boolean
  addedBy?: string
}

export interface SyncMusicState {
  isPlaying: boolean
  currentTrackIndex: number
  currentTrack?: SyncMusicTrack | null
  activePlaylistId?: string | null
  volume: number
  basePosition: number
  startedAt: number | null
  loop: boolean
  shuffle: boolean
  playlist: SyncMusicTrack[]
  lastUpdated: string
}

export type MapTool =
  | 'select'
  | 'pan'
  | 'ruler'
  | 'ping'
  | 'draw'
  | 'erase'
  | 'aoe_circle'
  | 'aoe_cone'
  | 'aoe_line'
  | 'aoe_square'
  | 'fog_reveal_rect'
  | 'fog_hide_rect'
  | 'fog_reveal_circle'
  | 'fog_hide_circle'

export type DiceAnimationStyle = '3d' | '2d'
