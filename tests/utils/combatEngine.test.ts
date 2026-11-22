import { describe, it, expect } from 'vitest'
import {
  CONDITION_PRESETS,
  createConditionFromPreset,
  resolveEffectiveRollMode,
  resolveAttackAction,
  applyDamageToParticipant,
  applyHealingToParticipant,
  measureGridDistance,
  feetToMeters,
  isPointCoveredByFog
} from '../../utils/combatEngine'
import { DICE_SKINS } from '../../utils/diceSkins'
import type { ActiveCondition, VttBattleParticipant, GridConfig } from '../../types/vtt'
import type { ModifierEdge } from '../../types/modifiers'

function createRngSequence(values: number[]): () => number {
  let idx = 0
  return () => {
    const val = values[idx % values.length]
    idx++
    return val
  }
}

// Helper to pick exact roll value `n` out of `sides`
const rollValue = (n: number, sides: number) => (n - 0.5) / sides

describe('combatEngine — D&D 5e rules, debuffs, advantage/disadvantage & auto-damage', () => {
  it('should apply disadvantage when attacker is poisoned', () => {
    const poisoned = createConditionFromPreset('poisoned')
    const mode = resolveEffectiveRollMode('normal', [poisoned], [], 'melee')
    expect(mode.effectiveMode).toBe('disadvantage')
    expect(mode.disadvantageSources.length).toBeGreaterThan(0)
    expect(mode.advantageSources).toHaveLength(0)
  })

  it('should handle Prone target correctly: advantage in melee, disadvantage at range', () => {
    const prone = createConditionFromPreset('prone')
    const melee = resolveEffectiveRollMode('normal', [], [prone], 'melee')
    expect(melee.effectiveMode).toBe('advantage')

    const ranged = resolveEffectiveRollMode('normal', [], [prone], 'distancia')
    expect(ranged.effectiveMode).toBe('disadvantage')
  })

  it('should cancel out advantage and disadvantage to normal per D&D 5e rules', () => {
    const poisoned = createConditionFromPreset('poisoned')
    const stunned = createConditionFromPreset('stunned')
    const result = resolveEffectiveRollMode('normal', [poisoned], [stunned], 'melee')
    expect(result.effectiveMode).toBe('normal')
    expect(result.advantageSources.length).toBeGreaterThan(0)
    expect(result.disadvantageSources.length).toBeGreaterThan(0)
  })

  it('should roll 2d20 for advantage keeping highest and marking lowest as discarded', () => {
    // d20 rolls: 4 and 17 -> keeps 17; damage 1d8 rolls 6
    const rng = createRngSequence([rollValue(4, 20), rollValue(17, 20), rollValue(6, 8)])
    const result = resolveAttackAction(
      {
        attackerId: 'p1',
        attackerName: 'Olivar',
        attackName: 'Espada Larga',
        attackBonus: 5,
        damageFormula: '1d8+3',
        damageType: 'cortante',
        attackForm: 'melee',
        manualRollMode: 'advantage',
        target: { id: 'e1', name: 'Goblin', armorClass: 15 }
      },
      rng
    )

    expect(result.effectiveRollMode).toBe('advantage')
    expect(result.attackDice).toHaveLength(2)
    expect(result.attackDice.find(d => d.kept)?.result).toBe(17)
    expect(result.attackDice.find(d => !d.kept)?.result).toBe(4)
    expect(result.attackTotal).toBe(22)
    expect(result.hitOutcome).toBe('hit')
    expect(result.totalDamage).toBe(9) // 6 + 3
  })

  it('should roll 2d20 for disadvantage keeping lowest and miss if below AC', () => {
    // d20 rolls: 18 and 5 -> keeps 5; +4 = 9 < AC 15 -> miss -> 0 damage
    const rng = createRngSequence([rollValue(18, 20), rollValue(5, 20)])
    const result = resolveAttackAction(
      {
        attackerId: 'p1',
        attackerName: 'Velyra',
        attackName: 'Daga',
        attackBonus: 4,
        damageFormula: '1d4+2',
        damageType: 'perforante',
        manualRollMode: 'disadvantage',
        target: { id: 'e1', name: 'Orco', armorClass: 15 }
      },
      rng
    )

    expect(result.hitOutcome).toBe('miss')
    expect(result.attackTotal).toBe(9)
    expect(result.damageDice).toHaveLength(0)
    expect(result.totalDamage).toBe(0)
  })

  it('should auto-double damage dice on Natural 20 critical hit regardless of high AC', () => {
    // d20 = 20, damage 1d8 -> doubled to 2d8 (rolls 7 and 5) + 3 = 15
    const rng = createRngSequence([rollValue(20, 20), rollValue(7, 8), rollValue(5, 8)])
    const result = resolveAttackAction(
      {
        attackerId: 'p1',
        attackerName: 'Timor',
        attackName: 'Maza de Guerra',
        attackBonus: 2,
        damageFormula: '1d8+3',
        damageType: 'contundente',
        target: { id: 'e1', name: 'Dragón', armorClass: 30 }
      },
      rng
    )

    expect(result.hitOutcome).toBe('crit_hit')
    expect(result.isCriticalSuccess).toBe(true)
    expect(result.damageDice).toHaveLength(2)
    expect(result.totalDamage).toBe(15)
  })

  it('should auto-crit melee hits against paralyzed targets', () => {
    const paralyzed = createConditionFromPreset('paralyzed')
    // advantage from paralyzed -> 2d20 (10, 14 => 14 + 5 = 19 >= 14), crit doubles 1d8 -> 2d8 (4, 6) + 3 = 13
    const rng = createRngSequence([
      rollValue(10, 20),
      rollValue(14, 20),
      rollValue(4, 8),
      rollValue(6, 8)
    ])
    const result = resolveAttackAction(
      {
        attackerId: 'p1',
        attackerName: 'Olivar',
        attackName: 'Espada',
        attackBonus: 5,
        damageFormula: '1d8+3',
        damageType: 'cortante',
        attackForm: 'melee',
        target: { id: 'e1', name: 'Cultista', armorClass: 14, conditions: [paralyzed] }
      },
      rng
    )

    expect(result.hitOutcome).toBe('crit_hit')
    expect(result.damageDice).toHaveLength(2)
    expect(result.totalDamage).toBe(13)
  })

  it('should integrate Bless (+1d4 to-hit), Bane (-1d4 to-hit), custom debuffs, modifierGraph, and target resistances/vulnerabilities', () => {
    const blessed = createConditionFromPreset('blessed')
    const customDebuff: ActiveCondition = {
      id: 'debuff-weak',
      conditionId: 'custom',
      name: 'Debilitado (-2 daño)',
      kind: 'debuff',
      damageBonus: -2
    }
    const fireRing: ModifierEdge = {
      id: 'mod-1',
      sourceId: 'anillo-igneo',
      sourceName: 'Anillo Ígneo',
      sourceType: 'item',
      criteria: { targetCategory: 'attack', matchAttackForm: 'melee' },
      modifierType: 'extra_damage_dice',
      value: 0,
      diceFormula: '1d6',
      damageType: 'fuego',
      enabled: true
    }

    // Sequence: d20=11, Bless d4=3 -> 11 + 5 + 3 = 19 >= 15 (hit!)
    // Damage: base 1d8=6 (+3 base - 2 debuff = +1 => 7 cortante, target resistant -> floor(7/2)=3)
    // Extra fire: 1d6=5 fuego (target vulnerable to fuego -> 5*2=10)
    // Total = 3 + 10 = 13
    const rng = createRngSequence([
      rollValue(11, 20),
      rollValue(3, 4),
      rollValue(6, 8),
      rollValue(5, 6)
    ])

    const result = resolveAttackAction(
      {
        attackerId: 'p1',
        attackerName: 'Olivar',
        attackName: 'Espada Larga',
        attackBonus: 5,
        damageFormula: '1d8+3',
        damageType: 'cortante',
        attackForm: 'melee',
        attackerConditions: [blessed, customDebuff],
        characterModifiers: [fireRing],
        equippedItemIds: ['anillo-igneo'],
        target: {
          id: 'e1',
          name: 'Ent Ancestral',
          armorClass: 15,
          resistances: ['cortante'],
          vulnerabilities: ['fuego']
        }
      },
      rng
    )

    expect(result.attackTotal).toBe(19)
    expect(result.hitOutcome).toBe('hit')
    expect(result.totalDamage).toBe(13)
    expect(result.appliedConditions).toContain('Bendecido')
    expect(result.appliedConditions).toContain('Debilitado (-2 daño)')
  })

  it('should absorb damage with Temp HP first and support healing cleanly', () => {
    const participant: VttBattleParticipant = {
      id: 'p1',
      name: 'Timor',
      type: 'player',
      initiative: 1,
      initiativeRoll: 12,
      hasRolledInitiative: true,
      hitPoints: { current: 30, max: 40, temp: 8 },
      armorClass: 18,
      isDefeated: false,
      isHiddenFromPlayers: false,
      conditions: [],
      resistances: [],
      vulnerabilities: [],
      immunities: [],
      speed: 30,
      tokenColor: '#38bdf8',
      tokenSize: 1
    }

    const dmgSnap = applyDamageToParticipant(participant, 13)
    expect(dmgSnap.previousHp).toBe(30)
    expect(dmgSnap.previousTempHp).toBe(8)
    expect(participant.hitPoints.temp).toBe(0)
    expect(participant.hitPoints.current).toBe(25)
    expect(participant.isDefeated).toBe(false)

    applyHealingToParticipant(participant, 50)
    expect(participant.hitPoints.current).toBe(40)
  })

  it('should measure tactical grid distances accurately in cells, meters (1.5m/cell) and feet', () => {
    const squareGrid: GridConfig = {
      type: 'square',
      cellSize: 64,
      metersPerCell: 1.5,
      feetPerCell: 5,
      visible: true,
      snap: true,
      color: '#ffffff',
      opacity: 0.2,
      offsetX: 0,
      offsetY: 0
    }
    // Moving 3 cells right and 4 cells down in 5e Chebyshev grid = 4 cells = 6 m = 20 ft
    const dist = measureGridDistance(0, 0, 192, 256, squareGrid)
    expect(dist.cells).toBe(4)
    expect(dist.meters).toBe(6)
    expect(dist.feet).toBe(20)
    expect(feetToMeters(30)).toBe(9)
    expect(CONDITION_PRESETS.length).toBeGreaterThanOrEqual(12)
  })

  it('should accurately detect whether an enemy token point is hidden by Fog of War', () => {
    const fogScene = {
      fogEnabled: true,
      fogBaseCovered: true,
      fogShapes: [
        { id: 'f1', mode: 'reveal' as const, shape: 'rect' as const, x: 100, y: 100, width: 200, height: 200 },
        { id: 'f2', mode: 'hide' as const, shape: 'circle' as const, x: 200, y: 200, radius: 40 }
      ]
    }
    // Outside revealed area -> covered by fog
    expect(isPointCoveredByFog(50, 50, fogScene)).toBe(true)
    // Inside revealed rect, outside re-hidden circle -> visible!
    expect(isPointCoveredByFog(120, 120, fogScene)).toBe(false)
    // Inside re-hidden circle -> covered again!
    expect(isPointCoveredByFog(200, 200, fogScene)).toBe(true)
    // Fog disabled -> never covered
    expect(isPointCoveredByFog(50, 50, { ...fogScene, fogEnabled: false })).toBe(false)
  })

  it('should expose all 6 custom 3D dice skins requested', () => {
    const ids = DICE_SKINS.map(s => s.id)
    expect(ids).toEqual([
      'cosmic_blood_milk',
      'fire_ice',
      'bone',
      'beer_liquid',
      'crystal_sky',
      'white_fur'
    ])
  })
})
