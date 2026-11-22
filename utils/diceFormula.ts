import type { DieType, IndividualDieRoll } from '../types/vtt'

export interface ParsedDiceTerm {
  count: number
  sides: number
  sign: 1 | -1
  damageType?: string
}

export interface ParsedFormula {
  diceTerms: ParsedDiceTerm[]
  flatBonus: number
  flatTermsByType: Array<{ value: number; damageType?: string }>
  raw: string
}

export interface RollFormulaOptions {
  rng?: () => number
  doubleDice?: boolean
  defaultDamageType?: string
  role?: IndividualDieRoll['role']
  label?: string
}

export interface RolledFormulaResult {
  total: number
  flatBonus: number
  dice: IndividualDieRoll[]
  totalsByType: Record<string, number>
  breakdown: string
}

const KNOWN_DAMAGE_TYPES = new Set([
  'fuego',
  'frio',
  'frío',
  'relampago',
  'relámpago',
  'acido',
  'ácido',
  'veneno',
  'trueno',
  'radiante',
  'necrotico',
  'necrótico',
  'fuerza',
  'psiquico',
  'psíquico',
  'cortante',
  'perforante',
  'contundente',
  'curacion',
  'curación',
  'verdadero',
  'fire',
  'cold',
  'lightning',
  'acid',
  'poison',
  'thunder',
  'radiant',
  'necrotic',
  'force',
  'psychic',
  'slashing',
  'piercing',
  'bludgeoning'
])

export function normalizeDamageType(raw?: string | null): string {
  if (!raw) return 'cortante'
  return raw
    .trim()
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
}

export function normalizeDieType(sides: number): DieType {
  if (sides <= 4) return 'd4'
  if (sides <= 6) return 'd6'
  if (sides <= 8) return 'd8'
  if (sides <= 10) return 'd10'
  if (sides <= 12) return 'd12'
  if (sides <= 20) return 'd20'
  return 'd100'
}

export function rollDie(sides: number, rng: () => number = Math.random): number {
  const safeSides = Math.max(1, Math.floor(sides))
  const value = Math.floor(rng() * safeSides) + 1
  return Math.max(1, Math.min(safeSides, value))
}

/**
 * Parses composite D&D dice expressions such as:
 * - "1d8+3"
 * - "2d6 + 1d4 [fuego] - 2"
 * - "8d6 Fuego"
 * - "-1d4"
 * - "7"
 */
export function parseDiceFormula(formulaInput: string | number | null | undefined): ParsedFormula {
  const raw = String(formulaInput ?? '').trim()
  if (!raw) {
    return { diceTerms: [], flatBonus: 0, flatTermsByType: [], raw: '' }
  }

  const diceTerms: ParsedDiceTerm[] = []
  const flatTermsByType: Array<{ value: number; damageType?: string }> = []
  let flatBonus = 0

  // Match signed dice terms (`+2d6 [fuego]` or `8d6 Fuego`) or signed flat integers (`+3 [fuego]` or `-2`)
  const tokenRegex = /([+-])?\s*(?:(\d+)\s*[dD]\s*(\d+)|(\d+))(?:\s*(?:\[([^\]]+)\]|([a-zA-ZáéíóúÁÉÍÓÚñÑ]+)))?/g

  let match: RegExpExecArray | null
  while ((match = tokenRegex.exec(raw)) !== null) {
    const sign: 1 | -1 = match[1] === '-' ? -1 : 1
    const diceCountStr = match[2]
    const diceSidesStr = match[3]
    const flatStr = match[4]
    const bracketTag = match[5]
    const bareWord = match[6]

    let damageType: string | undefined
    if (bracketTag) {
      damageType = normalizeDamageType(bracketTag)
    } else if (bareWord) {
      const normalized = normalizeDamageType(bareWord)
      if (KNOWN_DAMAGE_TYPES.has(bareWord.toLowerCase()) || KNOWN_DAMAGE_TYPES.has(normalized)) {
        damageType = normalized
      }
    }

    if (diceCountStr && diceSidesStr) {
      const count = Math.min(100, Math.max(1, parseInt(diceCountStr, 10)))
      const sides = Math.min(1000, Math.max(1, parseInt(diceSidesStr, 10)))
      diceTerms.push({ count, sides, sign, damageType })
    } else if (flatStr) {
      const val = sign * parseInt(flatStr, 10)
      flatBonus += val
      flatTermsByType.push({ value: val, damageType })
    }
  }

  return { diceTerms, flatBonus, flatTermsByType, raw }
}

let dieCounter = 0

export function rollDiceFormula(
  formulaInput: string | number | null | undefined,
  options: RollFormulaOptions = {}
): RolledFormulaResult {
  const {
    rng = Math.random,
    doubleDice = false,
    defaultDamageType = 'cortante',
    role = 'damage',
    label
  } = options

  const parsed = parseDiceFormula(formulaInput)
  const dice: IndividualDieRoll[] = []
  const totalsByType: Record<string, number> = {}
  const breakdownParts: string[] = []
  const fallbackType = normalizeDamageType(defaultDamageType)

  let total = 0

  for (const term of parsed.diceTerms) {
    const effectiveCount = doubleDice && term.sign > 0 ? term.count * 2 : term.count
    const dmgType = term.damageType || fallbackType
    const rolledVals: number[] = []

    for (let i = 0; i < effectiveCount; i++) {
      const rolled = rollDie(term.sides, rng)
      rolledVals.push(rolled)
      const signedVal = term.sign * rolled
      total += signedVal
      totalsByType[dmgType] = (totalsByType[dmgType] || 0) + signedVal

      dieCounter++
      dice.push({
        id: `die_${Date.now()}_${dieCounter}`,
        type: normalizeDieType(term.sides),
        sides: term.sides,
        result: rolled,
        kept: true,
        role: term.sign < 0 ? 'penalty' : role,
        damageType: dmgType,
        label
      })
    }

    const prefix = term.sign < 0 ? '-' : breakdownParts.length > 0 ? '+' : ''
    const typeTag = term.damageType ? ` ${term.damageType}` : ''
    breakdownParts.push(`${prefix}${effectiveCount}d${term.sides}[${rolledVals.join(',')}]${typeTag}`)
  }

  for (const flat of parsed.flatTermsByType) {
    const dmgType = flat.damageType || fallbackType
    total += flat.value
    totalsByType[dmgType] = (totalsByType[dmgType] || 0) + flat.value
    const prefix = flat.value >= 0 ? (breakdownParts.length > 0 ? '+' : '') : ''
    const typeTag = flat.damageType ? ` ${flat.damageType}` : ''
    breakdownParts.push(`${prefix}${flat.value}${typeTag}`)
  }

  return {
    total,
    flatBonus: parsed.flatBonus,
    dice,
    totalsByType,
    breakdown: breakdownParts.join(' ') || '0'
  }
}
