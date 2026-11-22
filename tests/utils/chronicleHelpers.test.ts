import { describe, it, expect } from 'vitest'
import {
  findChronicleEntityById,
  getAtlasEntities,
  getPartyMembers,
  getRelatedEntities,
  matchPlayableCharacterId,
  validateChronicleIntegrity
} from '~/utils/chronicleHelpers'
import { CHRONICLE_SESSIONS } from '~/data/pilotesChronicle'

describe('chronicleHelpers & Pilotes Chronicle dataset', () => {
  it('passes complete referential integrity across all entities, sessions, beats, and places', () => {
    const result = validateChronicleIntegrity()
    expect(result.errors).toEqual([])
    expect(result.valid).toBe(true)
  })

  it('includes all 9 members/companions of El Equipo Creativo in the character showcase', () => {
    const party = getPartyMembers()
    expect(party.length).toBeGreaterThanOrEqual(9)
    expect(party.map(p => p.id)).toContain('velyra')
    expect(party.map(p => p.id)).toContain('sieghart')
    expect(party.map(p => p.id)).toContain('pyra')
    expect(party.map(p => p.id)).toContain('borin')
  })

  it('contains the full Session 1 narrative ("Las Desapariciones de Lafe") with all 7 beats and Mirno', () => {
    const s1 = CHRONICLE_SESSIONS.find(s => s.id === 'sesion-01')
    expect(s1).toBeDefined()
    expect(s1?.status).toBe('complete')
    expect(s1?.title).toBe('Las Desapariciones de Lafe')
    expect(s1?.beats).toHaveLength(7)
    expect(findChronicleEntityById('mirno')).toBeDefined()
  })

  it('filters atlas entities by group and text query cleanly', () => {
    const dwarves = getAtlasEntities('dwarf_kingdom')
    expect(dwarves.some(e => e.id === 'rey-milei')).toBe(true)
    expect(dwarves.some(e => e.id === 'marnie')).toBe(true)

    const search = getAtlasEntities('all', 'malaspulgas')
    expect(search.map(e => e.id)).toEqual(['chiflo'])
  })

  it('resolves entity relations and playable character sheet links', () => {
    const velyra = findChronicleEntityById('velyra')!
    const rels = getRelatedEntities(velyra)
    expect(rels.some(r => r.target.id === 'marnie')).toBe(true)

    const matchedId = matchPlayableCharacterId(velyra, [
      { id: 'char_99', characterName: 'Velyra Willson' }
    ])
    expect(matchedId).toBe('char_99')
  })
})
