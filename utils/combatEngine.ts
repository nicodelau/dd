import { evaluateAttack } from './modifierGraph'
import { normalizeDamageType, rollDiceFormula, rollDie } from './diceFormula'
import type {
  ActiveCondition,
  AttackExecutionInput,
  AttackResolutionResult,
  ConditionId,
  ConditionPreset,
  DamageTypeAmount,
  GridConfig,
  HitOutcome,
  IndividualDieRoll,
  RollMode,
  VttBattleParticipant
} from '../types/vtt'

export const CONDITION_PRESETS: ConditionPreset[] = [
  {
    conditionId: 'poisoned',
    name: 'Envenenado',
    shortLabel: 'Veneno',
    kind: 'debuff',
    description: 'Desventaja en tiradas de ataque y pruebas de característica.',
    defaults: { rollModeEffect: 'disadvantage' }
  },
  {
    conditionId: 'prone',
    name: 'Derribado',
    shortLabel: 'Derribado',
    kind: 'debuff',
    description: 'Desventaja al atacar. Ataques cuerpo a cuerpo contra él con ventaja; distancia con desventaja.',
    defaults: { rollModeEffect: 'disadvantage', proneIncomingRule: true }
  },
  {
    conditionId: 'blinded',
    name: 'Cegado',
    shortLabel: 'Cegado',
    kind: 'debuff',
    description: 'Desventaja al atacar; ataques contra esta criatura tienen ventaja.',
    defaults: { rollModeEffect: 'disadvantage', grantsIncomingMode: 'advantage' }
  },
  {
    conditionId: 'restrained',
    name: 'Apresado / Restringido',
    shortLabel: 'Restringido',
    kind: 'debuff',
    description: 'Velocidad 0, desventaja al atacar y ataques contra él con ventaja.',
    defaults: { rollModeEffect: 'disadvantage', grantsIncomingMode: 'advantage' }
  },
  {
    conditionId: 'frightened',
    name: 'Asustado',
    shortLabel: 'Asustado',
    kind: 'debuff',
    description: 'Desventaja en tiradas de ataque y pruebas mientras vea la fuente.',
    defaults: { rollModeEffect: 'disadvantage' }
  },
  {
    conditionId: 'stunned',
    name: 'Aturdido',
    shortLabel: 'Aturdido',
    kind: 'debuff',
    description: 'Incapacitado. Ataques contra esta criatura tienen ventaja.',
    defaults: { grantsIncomingMode: 'advantage' }
  },
  {
    conditionId: 'paralyzed',
    name: 'Paralizado',
    shortLabel: 'Paralizado',
    kind: 'debuff',
    description: 'Ataques contra él tienen ventaja. Impactos cuerpo a cuerpo son crítico automático.',
    defaults: { grantsIncomingMode: 'advantage', autoCritMelee: true }
  },
  {
    conditionId: 'unconscious',
    name: 'Inconsciente',
    shortLabel: 'Inconsc.',
    kind: 'debuff',
    description: 'Derribado e incapacitado. Ventaja al atacar y crítico automático cuerpo a cuerpo.',
    defaults: { grantsIncomingMode: 'advantage', autoCritMelee: true }
  },
  {
    conditionId: 'baned',
    name: 'Maldito (Bane)',
    shortLabel: 'Bane -1d4',
    kind: 'debuff',
    description: 'Resta 1d4 a las tiradas de ataque y salvaciones.',
    defaults: { attackRollDice: '-1d4' }
  },
  {
    conditionId: 'blessed',
    name: 'Bendecido',
    shortLabel: 'Bless +1d4',
    kind: 'buff',
    description: 'Suma 1d4 a las tiradas de ataque y salvaciones.',
    defaults: { attackRollDice: '+1d4' }
  },
  {
    conditionId: 'invisible',
    name: 'Invisible',
    shortLabel: 'Invisible',
    kind: 'buff',
    description: 'Ventaja al atacar; ataques contra esta criatura tienen desventaja.',
    defaults: { rollModeEffect: 'advantage', grantsIncomingMode: 'disadvantage' }
  },
  {
    conditionId: 'dodging',
    name: 'Esquivando',
    shortLabel: 'Esquiva',
    kind: 'buff',
    description: 'Ataques contra esta criatura tienen desventaja hasta su próximo turno.',
    defaults: { grantsIncomingMode: 'disadvantage' }
  },
  {
    conditionId: 'raging',
    name: 'Furia (Rage)',
    shortLabel: 'Furia +2',
    kind: 'buff',
    description: '+2 al daño en ataques cuerpo a cuerpo.',
    defaults: { damageBonus: 2, onlyAttackForm: 'melee' }
  },
  {
    conditionId: 'hasted',
    name: 'Acelerado (Haste)',
    shortLabel: 'Haste +2 CA',
    kind: 'buff',
    description: '+2 a la Clase de Armadura y velocidad duplicada.',
    defaults: { acBonus: 2 }
  },
  {
    conditionId: 'marked',
    name: 'Marcado',
    shortLabel: 'Marcado',
    kind: 'debuff',
    description: 'Objetivo marcado por habilidad o conjuro (+1d6 daño extra).',
    defaults: {}
  },
  {
    conditionId: 'concentrating',
    name: 'Concentración',
    shortLabel: 'Conc.',
    kind: 'neutral',
    description: 'Manteniendo concentración en un conjuro activo.',
    defaults: {}
  }
]

let conditionCounter = 0

export function createConditionFromPreset(
  conditionId: ConditionId,
  overrides: Partial<ActiveCondition> = {}
): ActiveCondition {
  const preset = CONDITION_PRESETS.find(c => c.conditionId === conditionId)
  conditionCounter++
  if (!preset) {
    return {
      id: `cond_${Date.now()}_${conditionCounter}`,
      conditionId,
      name: overrides.name || 'Efecto personalizado',
      kind: overrides.kind || 'debuff',
      ...overrides
    }
  }

  return {
    id: `cond_${Date.now()}_${conditionCounter}`,
    conditionId: preset.conditionId,
    name: overrides.name || preset.name,
    kind: overrides.kind || preset.kind,
    ...preset.defaults,
    ...overrides
  }
}

export interface EffectiveRollModeResolution {
  effectiveMode: RollMode
  advantageSources: string[]
  disadvantageSources: string[]
}

/**
 * Resolves effective D&D 5e roll mode combining manual choice, attacker conditions,
 * and target conditions. If both advantage and disadvantage apply, they cancel to 'normal'.
 */
export function resolveEffectiveRollMode(
  manualMode: RollMode = 'normal',
  attackerConditions: ActiveCondition[] = [],
  targetConditions: ActiveCondition[] = [],
  attackForm?: string | null
): EffectiveRollModeResolution {
  const advantageSources: string[] = []
  const disadvantageSources: string[] = []

  if (manualMode === 'advantage') {
    advantageSources.push('Selección manual')
  } else if (manualMode === 'disadvantage') {
    disadvantageSources.push('Selección manual')
  }

  for (const cond of attackerConditions) {
    if (cond.rollModeEffect === 'advantage') {
      advantageSources.push(`${cond.name} (atacante)`)
    } else if (cond.rollModeEffect === 'disadvantage') {
      disadvantageSources.push(`${cond.name} (atacante)`)
    }
  }

  const normalizedForm = (attackForm || 'melee').toLowerCase()
  const isRanged = normalizedForm === 'distancia' || normalizedForm === 'ranged'

  for (const cond of targetConditions) {
    if (cond.proneIncomingRule) {
      if (isRanged) {
        disadvantageSources.push(`${cond.name} (objetivo a distancia)`)
      } else {
        advantageSources.push(`${cond.name} (objetivo cuerpo a cuerpo)`)
      }
    } else if (cond.grantsIncomingMode === 'advantage') {
      advantageSources.push(`${cond.name} (objetivo)`)
    } else if (cond.grantsIncomingMode === 'disadvantage') {
      disadvantageSources.push(`${cond.name} (objetivo)`)
    }
  }

  let effectiveMode: RollMode = 'normal'
  if (advantageSources.length > 0 && disadvantageSources.length > 0) {
    effectiveMode = 'normal'
  } else if (advantageSources.length > 0) {
    effectiveMode = 'advantage'
  } else if (disadvantageSources.length > 0) {
    effectiveMode = 'disadvantage'
  }

  return { effectiveMode, advantageSources, disadvantageSources }
}

/**
 * Computes effective AC for a target including active condition AC bonuses/penalties.
 */
export function getEffectiveArmorClass(baseAc: number, conditions: ActiveCondition[] = []): number {
  const delta = conditions.reduce((sum, c) => sum + (c.acBonus || 0), 0)
  return Math.max(1, baseAc + delta)
}

/**
 * Full deterministic D&D 5e attack + automatic damage calculation engine.
 * Combines:
 * - Character `modifierGraph` (items, runes, features)
 * - Active attacker & target Buffs/Debuffs (Bless, Bane, Poisoned, Prone, Paralyzed, Rage, custom)
 * - Advantage / Disadvantage with D&D 5e cancellation
 * - Hit / Miss / Critical Hit / Critical Miss evaluation vs effective target AC
 * - Automatic critical dice doubling (Nat 20 or melee vs Paralyzed/Unconscious)
 * - Target resistances (half), vulnerabilities (x2), and immunities (0)
 */
export function resolveAttackAction(
  input: AttackExecutionInput,
  rng: () => number = Math.random
): AttackResolutionResult {
  const attackerConditions = input.attackerConditions || []
  const targetConditions = input.target?.conditions || []
  const attackForm = (input.attackForm || 'melee').toLowerCase()
  const baseDamageType = normalizeDamageType(input.damageType || 'cortante')

  const evaluated = evaluateAttack(
    {
      name: input.attackName,
      attackBonus: input.attackBonus ?? 0,
      damage: input.damageFormula || '',
      damageType: baseDamageType,
      attackCategory: input.attackCategory,
      attackForm: input.attackForm,
      type: input.attackType
    },
    input.characterModifiers || [],
    input.equippedItemIds || []
  )

  const modeRes = resolveEffectiveRollMode(
    input.manualRollMode || 'normal',
    attackerConditions,
    targetConditions,
    attackForm
  )

  const breakdown: string[] = []
  const appliedConditionsSet = new Set<string>()
  const attackDice: IndividualDieRoll[] = []
  const damageDice: IndividualDieRoll[] = []

  const effectiveTargetAc = input.target
    ? getEffectiveArmorClass(input.target.armorClass, targetConditions)
    : null

  let attackTotal: number | null = null
  let hitOutcome: HitOutcome = 'auto'
  let isCriticalSuccess = false
  let isCriticalFailure = false
  let chosenD20: number | null = null
  let firstD20: number | null = null
  let secondD20: number | null = null

  // 1. Roll primary d20(s) first (canonical roll order)
  if (!input.autoHit) {
    firstD20 = rollDie(20, rng)
    chosenD20 = firstD20
    const ts = Date.now()

    if (modeRes.effectiveMode === 'advantage' || modeRes.effectiveMode === 'disadvantage') {
      secondD20 = rollDie(20, rng)
      const firstKept =
        modeRes.effectiveMode === 'advantage' ? firstD20 >= secondD20 : firstD20 <= secondD20
      chosenD20 = firstKept ? firstD20 : secondD20

      attackDice.push(
        {
          id: `atk_d20_a_${ts}`,
          type: 'd20',
          sides: 20,
          result: firstD20,
          kept: firstKept,
          role: 'attack',
          isCritSuccess: firstKept && firstD20 === 20,
          isCritFailure: firstKept && firstD20 === 1,
          label: 'Impacto'
        },
        {
          id: `atk_d20_b_${ts}`,
          type: 'd20',
          sides: 20,
          result: secondD20,
          kept: !firstKept,
          role: 'attack',
          isCritSuccess: !firstKept && secondD20 === 20,
          isCritFailure: !firstKept && secondD20 === 1,
          label: 'Impacto'
        }
      )
    } else {
      attackDice.push({
        id: `atk_d20_${ts}`,
        type: 'd20',
        sides: 20,
        result: firstD20,
        kept: true,
        role: 'attack',
        isCritSuccess: firstD20 === 20,
        isCritFailure: firstD20 === 1,
        label: 'Impacto'
      })
    }
  }

  // 2. Roll attack-roll condition bonuses/penalties (e.g. Bless +1d4, Bane -1d4)
  let condAttackFlat = 0
  let condAttackDiceTotal = 0
  for (const cond of attackerConditions) {
    if (cond.rollModeEffect) appliedConditionsSet.add(cond.name)
    if (cond.attackRollMod) {
      condAttackFlat += cond.attackRollMod
      appliedConditionsSet.add(cond.name)
      breakdown.push(`${cond.name}: ${cond.attackRollMod >= 0 ? '+' : ''}${cond.attackRollMod} al ataque`)
    }
    if (cond.attackRollDice && !input.autoHit) {
      const rolledCond = rollDiceFormula(cond.attackRollDice, {
        rng,
        role: cond.attackRollDice.trim().startsWith('-') ? 'penalty' : 'bonus',
        label: cond.name
      })
      condAttackDiceTotal += rolledCond.total
      attackDice.push(...rolledCond.dice)
      appliedConditionsSet.add(cond.name)
      breakdown.push(`${cond.name} (${cond.attackRollDice}): ${rolledCond.total >= 0 ? '+' : ''}${rolledCond.total}`)
    }
  }

  for (const cond of targetConditions) {
    if (cond.grantsIncomingMode || cond.proneIncomingRule || cond.acBonus || cond.autoCritMelee) {
      appliedConditionsSet.add(`${cond.name} (${input.target?.name || 'Objetivo'})`)
    }
  }

  const attackModifierTotal =
    evaluated.totalAttackBonus + condAttackFlat + condAttackDiceTotal + (input.extraAttackMod || 0)

  if (!input.autoHit && chosenD20 !== null && firstD20 !== null) {
    attackTotal = chosenD20 + attackModifierTotal

    if (secondD20 !== null) {
      breakdown.unshift(
        `Ataque (${modeRes.effectiveMode === 'advantage' ? 'Ventaja' : 'Desventaja'}): [${firstD20}, ${secondD20}] → ${chosenD20} ${attackModifierTotal >= 0 ? '+' : ''}${attackModifierTotal} = ${attackTotal}`
      )
    } else {
      breakdown.unshift(
        `Ataque: 1d20[${firstD20}] ${attackModifierTotal >= 0 ? '+' : ''}${attackModifierTotal} = ${attackTotal}`
      )
    }

    if (chosenD20 === 20) {
      hitOutcome = 'crit_hit'
      isCriticalSuccess = true
    } else if (chosenD20 === 1) {
      hitOutcome = 'crit_miss'
      isCriticalFailure = true
    } else if (effectiveTargetAc !== null) {
      if (attackTotal >= effectiveTargetAc) {
        const isMelee = attackForm === 'melee' || attackForm === 'toque'
        const hasAutoCrit = isMelee && targetConditions.some(c => c.autoCritMelee)
        if (hasAutoCrit) {
          hitOutcome = 'crit_hit'
          isCriticalSuccess = true
          breakdown.push('Crítico automático cuerpo a cuerpo (objetivo incapacitado/paralizado)')
        } else {
          hitOutcome = 'hit'
        }
      } else {
        hitOutcome = 'miss'
      }
    } else {
      hitOutcome = 'hit'
    }
  } else {
    breakdown.push(`${input.attackName}: impacto automático / sin tirada de ataque`)
  }

  // Resolve damage ONLY if hit, crit_hit, or auto
  const rawTotalsByType: Record<string, number> = {}
  const shouldRollDamage =
    (hitOutcome === 'hit' || hitOutcome === 'crit_hit' || hitOutcome === 'auto') &&
    Boolean(input.damageFormula && String(input.damageFormula).trim().length > 0)

  if (shouldRollDamage) {
    const doubleDice = hitOutcome === 'crit_hit'

    // 1. Base damage formula from attack
    const baseRolled = rollDiceFormula(input.damageFormula, {
      rng,
      doubleDice,
      defaultDamageType: baseDamageType,
      role: 'damage',
      label: input.attackName
    })
    damageDice.push(...baseRolled.dice)
    for (const [dtype, val] of Object.entries(baseRolled.totalsByType)) {
      rawTotalsByType[dtype] = (rawTotalsByType[dtype] || 0) + val
    }
    breakdown.push(`Daño base${doubleDice ? ' (CRÍTICO x2 dados)' : ''}: ${baseRolled.breakdown}`)

    // 2. Flat damage bonuses from modifierGraph
    for (const dmgBonus of evaluated.damageBonuses) {
      rawTotalsByType[baseDamageType] = (rawTotalsByType[baseDamageType] || 0) + dmgBonus.value
      breakdown.push(`${dmgBonus.sourceName}: ${dmgBonus.value >= 0 ? '+' : ''}${dmgBonus.value} ${baseDamageType}`)
    }

    // 3. Extra damage dice from modifierGraph (doubled on crit!)
    for (const extraDice of evaluated.extraDiceBonuses) {
      const dtype = normalizeDamageType(extraDice.damageType || baseDamageType)
      const rolledExtra = rollDiceFormula(extraDice.dice, {
        rng,
        doubleDice,
        defaultDamageType: dtype,
        role: 'damage',
        label: extraDice.sourceName
      })
      damageDice.push(...rolledExtra.dice)
      for (const [t, val] of Object.entries(rolledExtra.totalsByType)) {
        rawTotalsByType[t] = (rawTotalsByType[t] || 0) + val
      }
      breakdown.push(`${extraDice.sourceName}: +${rolledExtra.breakdown} (${dtype})`)
    }

    // 4. Flat extra elemental from modifierGraph
    for (const extraEle of evaluated.extraElementalBonuses) {
      const dtype = normalizeDamageType(extraEle.damageType)
      rawTotalsByType[dtype] = (rawTotalsByType[dtype] || 0) + extraEle.value
      breakdown.push(`${extraEle.sourceName}: +${extraEle.value} ${dtype}`)
    }

    // 5. Attacker conditions (Rage +2 melee, debuff -2 damage, bonus damage dice)
    for (const cond of attackerConditions) {
      if (cond.onlyAttackForm && cond.onlyAttackForm.toLowerCase() !== attackForm) {
        continue
      }
      if (cond.damageBonus) {
        const dtype = normalizeDamageType(cond.damageType || baseDamageType)
        rawTotalsByType[dtype] = (rawTotalsByType[dtype] || 0) + cond.damageBonus
        appliedConditionsSet.add(cond.name)
        breakdown.push(`${cond.name}: ${cond.damageBonus >= 0 ? '+' : ''}${cond.damageBonus} daño (${dtype})`)
      }
      if (cond.damageDice) {
        const dtype = normalizeDamageType(cond.damageType || baseDamageType)
        const rolledCondDmg = rollDiceFormula(cond.damageDice, {
          rng,
          doubleDice,
          defaultDamageType: dtype,
          role: cond.damageDice.trim().startsWith('-') ? 'penalty' : 'damage',
          label: cond.name
        })
        damageDice.push(...rolledCondDmg.dice)
        for (const [t, val] of Object.entries(rolledCondDmg.totalsByType)) {
          rawTotalsByType[t] = (rawTotalsByType[t] || 0) + val
        }
        appliedConditionsSet.add(cond.name)
        breakdown.push(`${cond.name}: ${rolledCondDmg.breakdown} (${dtype})`)
      }
    }

    // 6. Extra situational damage modifier
    if (input.extraDamageMod) {
      rawTotalsByType[baseDamageType] = (rawTotalsByType[baseDamageType] || 0) + input.extraDamageMod
      breakdown.push(`Modificador situacional: ${input.extraDamageMod >= 0 ? '+' : ''}${input.extraDamageMod}`)
    }
  }

  // Apply target resistances, vulnerabilities, and immunities
  const targetResistances = new Set((input.target?.resistances || []).map(normalizeDamageType))
  const targetVulnerabilities = new Set((input.target?.vulnerabilities || []).map(normalizeDamageType))
  const targetImmunities = new Set((input.target?.immunities || []).map(normalizeDamageType))

  const damageByType: DamageTypeAmount[] = []
  let totalDamage = 0

  for (const [dtype, rawVal] of Object.entries(rawTotalsByType)) {
    const clampedRaw = Math.max(0, rawVal)
    let finalAmount = clampedRaw
    let modifierApplied: DamageTypeAmount['modifierApplied']

    if (targetImmunities.has(dtype)) {
      finalAmount = 0
      modifierApplied = 'immunity'
      breakdown.push(`Inmunidad a ${dtype}: ${clampedRaw} → 0`)
    } else if (targetResistances.has(dtype) && !targetVulnerabilities.has(dtype)) {
      finalAmount = Math.floor(clampedRaw / 2)
      modifierApplied = 'resistance'
      breakdown.push(`Resistencia a ${dtype}: ${clampedRaw} → ${finalAmount}`)
    } else if (targetVulnerabilities.has(dtype) && !targetResistances.has(dtype)) {
      finalAmount = clampedRaw * 2
      modifierApplied = 'vulnerability'
      breakdown.push(`Vulnerabilidad a ${dtype}: ${clampedRaw} → ${finalAmount}`)
    }

    damageByType.push({
      damageType: dtype,
      rawAmount: clampedRaw,
      finalAmount,
      modifierApplied
    })
    totalDamage += finalAmount
  }

  return {
    actionName: input.attackName,
    effectiveRollMode: modeRes.effectiveMode,
    advantageSources: modeRes.advantageSources,
    disadvantageSources: modeRes.disadvantageSources,
    appliedConditions: Array.from(appliedConditionsSet),
    attackDice,
    attackModifierTotal,
    attackTotal,
    effectiveTargetAc,
    hitOutcome,
    isCriticalSuccess,
    isCriticalFailure,
    damageDice,
    damageByType,
    totalDamage,
    allDice: [...attackDice, ...damageDice],
    breakdown
  }
}

export function applyDamageToParticipant(
  participant: VttBattleParticipant,
  rawDamage: number
): { previousHp: number; previousTempHp: number; appliedDamage: number } {
  const previousHp = participant.hitPoints.current
  const previousTempHp = participant.hitPoints.temp || 0
  const dmg = Math.max(0, Math.floor(rawDamage))

  let remaining = dmg
  if (participant.hitPoints.temp > 0) {
    const absorbed = Math.min(participant.hitPoints.temp, remaining)
    participant.hitPoints.temp -= absorbed
    remaining -= absorbed
  }

  participant.hitPoints.current = Math.max(0, participant.hitPoints.current - remaining)
  participant.isDefeated = participant.hitPoints.current <= 0

  return { previousHp, previousTempHp, appliedDamage: dmg }
}

export function applyHealingToParticipant(
  participant: VttBattleParticipant,
  rawHealing: number
): { previousHp: number; previousTempHp: number; appliedHealing: number } {
  const previousHp = participant.hitPoints.current
  const previousTempHp = participant.hitPoints.temp || 0
  const heal = Math.max(0, Math.floor(rawHealing))

  participant.hitPoints.current = Math.min(participant.hitPoints.max, participant.hitPoints.current + heal)
  if (participant.hitPoints.current > 0) {
    participant.isDefeated = false
  }

  return { previousHp, previousTempHp, appliedHealing: heal }
}

/**
 * Decrements condition durations at the start of a participant's turn and removes expired ones.
 */
export function tickParticipantConditions(participant: VttBattleParticipant): ActiveCondition[] {
  const expired: ActiveCondition[] = []
  const remaining: ActiveCondition[] = []

  for (const cond of participant.conditions) {
    if (typeof cond.durationRounds === 'number') {
      const nextRounds = cond.durationRounds - 1
      if (nextRounds <= 0) {
        expired.push(cond)
      } else {
        remaining.push({ ...cond, durationRounds: nextRounds })
      }
    } else {
      remaining.push(cond)
    }
  }

  participant.conditions = remaining
  return expired
}

/**
 * Converts D&D 5e feet values (e.g. 30 ft) to metric meters (1.5 m per 5 ft -> 9 m).
 */
export function feetToMeters(feet?: number | null): number {
  const f = Number(feet) || 30
  return Math.round(((f / 5) * 1.5) * 10) / 10
}

/**
 * Formats a metric distance cleanly (e.g. 6 -> "6 m", 7.5 -> "7.5 m").
 */
export function formatMeters(meters: number): string {
  const rounded = Math.round(meters * 10) / 10
  return Number.isInteger(rounded) ? `${rounded} m` : `${rounded.toFixed(1)} m`
}

/**
 * Evaluates whether a world coordinate (x, y) is currently hidden inside Fog of War.
 * Replays `fogBaseCovered` followed by each FogShape (`reveal` / `hide`) in order.
 */
export function isPointCoveredByFog(
  x: number,
  y: number,
  scene?: { fogEnabled?: boolean; fogBaseCovered?: boolean; fogShapes?: Array<{ mode: 'hide' | 'reveal'; shape: 'rect' | 'circle' | 'polygon'; x?: number; y?: number; width?: number; height?: number; radius?: number }> } | null
): boolean {
  if (!scene || !scene.fogEnabled) return false

  let covered = Boolean(scene.fogBaseCovered)
  const shapes = scene.fogShapes || []

  for (const s of shapes) {
    let inside = false
    if (s.shape === 'rect') {
      const rx = s.x || 0
      const ry = s.y || 0
      const rw = s.width || 0
      const rh = s.height || 0
      inside = x >= rx && x <= rx + rw && y >= ry && y <= ry + rh
    } else if (s.shape === 'circle') {
      const cx = s.x || 0
      const cy = s.y || 0
      const r = s.radius || 0
      inside = Math.hypot(x - cx, y - cy) <= r
    }

    if (inside) {
      covered = s.mode === 'hide'
    }
  }

  return covered
}

/**
 * Measures distance on the tactical map using D&D 5e grid rules (Chebyshev for square grid,
 * Euclidean for hex / gridless) in cells, meters (default 1.5 m/cell), and feet.
 */
export function measureGridDistance(
  x1: number,
  y1: number,
  x2: number,
  y2: number,
  grid: GridConfig
): { cells: number; meters: number; feet: number; pixels: number } {
  const dx = Math.abs(x2 - x1)
  const dy = Math.abs(y2 - y1)
  const pixels = Math.hypot(dx, dy)
  const cellSize = Math.max(8, grid.cellSize || 64)
  const feetPerCell = Math.max(1, grid.feetPerCell || 5)
  const metersPerCell = Math.max(0.5, grid.metersPerCell || 1.5)

  if (grid.type === 'square') {
    const cellDx = dx / cellSize
    const cellDy = dy / cellSize
    const rawCells = Math.max(cellDx, cellDy)
    const cells = Math.round(rawCells * 10) / 10
    const meters = Math.round(rawCells * metersPerCell * 10) / 10
    const feet = Math.round(rawCells * feetPerCell)
    return { cells, meters, feet, pixels }
  }

  const rawCells = pixels / cellSize
  const cells = Math.round(rawCells * 10) / 10
  const meters = Math.round(rawCells * metersPerCell * 10) / 10
  const feet = Math.round(rawCells * feetPerCell)
  return { cells, meters, feet, pixels }
}

export function snapPointToGrid(
  x: number,
  y: number,
  grid: GridConfig,
  sizeCells: number = 1
): { x: number; y: number } {
  if (!grid.snap || grid.type === 'none') {
    return { x, y }
  }
  const cell = Math.max(8, grid.cellSize || 64)
  const ox = grid.offsetX || 0
  const oy = grid.offsetY || 0

  if (grid.type === 'square') {
    const snappedX = Math.round((x - ox) / cell) * cell + ox
    const snappedY = Math.round((y - oy) / cell) * cell + oy
    return { x: snappedX, y: snappedY }
  }

  // Pointy-top hex snap approximation
  const hexH = cell * 0.8660254
  const row = Math.round((y - oy) / hexH)
  const rowOffset = (Math.abs(row) % 2) * (cell / 2)
  const col = Math.round((x - ox - rowOffset) / cell)
  return {
    x: col * cell + rowOffset + ox,
    y: row * hexH + oy
  }
}
