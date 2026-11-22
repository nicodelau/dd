import { describe, it, expect } from 'vitest'
import {
  computeCenteredHorizontalScrollLeft,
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

  it('includes only the 8 playable PJs of El Equipo Creativo in getPartyMembers and keeps Borin as an NPC', () => {
    const party = getPartyMembers()
    const partyIds = party.map(p => p.id)

    expect(party).toHaveLength(8)
    expect(partyIds).toEqual(
      expect.arrayContaining(['velyra', 'sieghart', 'timor', 'olivar', 'chiflo', 'pyra', 'eternicus', 'tommy'])
    )
    expect(partyIds).not.toContain('borin')

    const borin = findChronicleEntityById('borin')
    expect(borin).toBeDefined()
    expect(borin?.isPartyMember).toBeFalsy()
    expect(borin?.group).toBe('ally')
    expect(borin?.characterSheetMatch).toBeUndefined()
    expect(getAtlasEntities('ally').some(e => e.id === 'borin')).toBe(true)
  })

  it('computes centered horizontal scroll target for mobile character strip cleanly', () => {
    // Non-overflowing strip returns null (no horizontal scroll needed)
    expect(computeCenteredHorizontalScrollLeft({
      currentScrollLeft: 0,
      containerLeft: 0,
      containerWidth: 600,
      containerScrollWidth: 500,
      itemLeft: 100,
      itemWidth: 90
    })).toBeNull()

    // Middle item gets centered accurately inside viewport
    expect(computeCenteredHorizontalScrollLeft({
      currentScrollLeft: 0,
      containerLeft: 16,
      containerWidth: 360,
      containerScrollWidth: 900,
      itemLeft: 416, // item starts 400px from container left, width 100 -> center at 450
      itemWidth: 100
    })).toBe(270) // 450 - 360/2 = 270

    // Far-left item clamps at 0
    expect(computeCenteredHorizontalScrollLeft({
      currentScrollLeft: 120,
      containerLeft: 0,
      containerWidth: 360,
      containerScrollWidth: 900,
      itemLeft: -100,
      itemWidth: 80
    })).toBe(0)

    // Far-right item clamps at scrollWidth - clientWidth (540)
    expect(computeCenteredHorizontalScrollLeft({
      currentScrollLeft: 200,
      containerLeft: 0,
      containerWidth: 360,
      containerScrollWidth: 900,
      itemLeft: 620,
      itemWidth: 100
    })).toBe(540)
  })

  it('contains the full Session 1 narrative ("Las Desapariciones de Lafe") with all 7 beats and Mirno', () => {
    const s1 = CHRONICLE_SESSIONS.find(s => s.id === 'sesion-01')
    expect(s1).toBeDefined()
    expect(s1?.status).toBe('complete')
    expect(s1?.title).toBe('Las Desapariciones de Lafe')
    expect(s1?.beats).toHaveLength(7)
    expect(findChronicleEntityById('mirno')).toBeDefined()
  })

  it('contains the full Session 2 narrative ("Sangre, traición y rebelión") with all 8 beats and new entities', () => {
    const s2 = CHRONICLE_SESSIONS.find(s => s.id === 'sesion-02')
    expect(s2).toBeDefined()
    expect(s2?.number).toBe(2)
    expect(s2?.status).toBe('complete')
    expect(s2?.title).toBe('Sangre, traición y rebelión')
    expect(s2?.beats).toHaveLength(8)
    expect(s2?.coverImage).toBe('/assets/lore/sessions/s02/cover_castillo_bennardi.jpg')

    const cocoBeat = s2?.beats.find(b => b.image.includes('coco.png'))
    expect(cocoBeat?.imageFit).toBe('contain')

    expect(findChronicleEntityById('el-coco')).toBeDefined()
    expect(findChronicleEntityById('micho-tito')).toBeDefined()
    expect(findChronicleEntityById('senora-cabana')).toBeDefined()
    expect(findChronicleEntityById('carlitos')).toBeDefined()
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
