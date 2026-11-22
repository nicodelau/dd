import { describe, it, expect } from 'vitest'
import { parseDiceFormula, rollDiceFormula, normalizeDieType } from '../../utils/diceFormula'

describe('diceFormula utility', () => {
  it('should parse standard dice formula with positive modifier (1d8+3)', () => {
    const parsed = parseDiceFormula('1d8+3')
    expect(parsed.diceTerms).toEqual([{ count: 1, sides: 8, sign: 1, damageType: undefined }])
    expect(parsed.flatBonus).toBe(3)
  })

  it('should parse multi-dice composite formulas with damage type tags and negative modifiers', () => {
    const parsed = parseDiceFormula('2d6 + 1d4 [fuego] - 2 + 1d8 [radiante]')
    expect(parsed.diceTerms).toEqual([
      { count: 2, sides: 6, sign: 1, damageType: undefined },
      { count: 1, sides: 4, sign: 1, damageType: 'fuego' },
      { count: 1, sides: 8, sign: 1, damageType: 'radiante' }
    ])
    expect(parsed.flatBonus).toBe(-2)
  })

  it('should parse Spanish trailing damage type text like "8d6 Fuego"', () => {
    const parsed = parseDiceFormula('8d6 Fuego')
    expect(parsed.diceTerms).toEqual([{ count: 8, sides: 6, sign: 1, damageType: 'fuego' }])
    expect(parsed.flatBonus).toBe(0)
  })

  it('should parse negative dice expressions like "-1d4" for Bane debuff', () => {
    const parsed = parseDiceFormula('-1d4')
    expect(parsed.diceTerms).toEqual([{ count: 1, sides: 4, sign: -1, damageType: undefined }])
    expect(parsed.flatBonus).toBe(0)
  })

  it('should parse flat integer damage without dice', () => {
    const parsed = parseDiceFormula('7')
    expect(parsed.diceTerms).toEqual([])
    expect(parsed.flatBonus).toBe(7)
  })

  it('should roll deterministically and double dice count (not flat bonus) on critical hit', () => {
    // Fixed rng returning 0.5 -> Math.floor(0.5 * 8) + 1 = 5 on d8
    const fixedRng = () => 0.5
    const normal = rollDiceFormula('1d8+4', { rng: fixedRng, defaultDamageType: 'cortante' })
    expect(normal.dice).toHaveLength(1)
    expect(normal.dice[0].result).toBe(5)
    expect(normal.total).toBe(9)

    const crit = rollDiceFormula('1d8+4', { rng: fixedRng, doubleDice: true, defaultDamageType: 'cortante' })
    expect(crit.dice).toHaveLength(2)
    expect(crit.dice.map(d => d.result)).toEqual([5, 5])
    expect(crit.total).toBe(14) // 5 + 5 + 4 (bonus NOT doubled)
  })

  it('should normalize die sides to supported DieType', () => {
    expect(normalizeDieType(20)).toBe('d20')
    expect(normalizeDieType(6)).toBe('d6')
    expect(normalizeDieType(100)).toBe('d100')
    expect(normalizeDieType(4)).toBe('d4')
  })
})
