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
import { CHRONICLE_PLACES, CHRONICLE_SESSIONS } from '~/data/pilotesChronicle'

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

  it('contains the full Session 3 narrative ("La cueva de las arañas") with all 6 beats, spider antagonists, and lair place', () => {
    const s3 = CHRONICLE_SESSIONS.find(s => s.id === 'sesion-03')
    expect(s3).toBeDefined()
    expect(s3?.number).toBe(3)
    expect(s3?.status).toBe('complete')
    expect(s3?.title).toBe('La cueva de las arañas')
    expect(s3?.beats).toHaveLength(6)
    expect(s3?.coverImage).toBe('/assets/lore/sessions/s03/cover_cueva_aranas.jpg')

    const beatImages = s3?.beats.map(b => b.image) || []
    expect(beatImages).toContain('/assets/lore/sessions/s03/arana-gigante.png')
    expect(beatImages).toContain('/assets/lore/sessions/s03/eternicus-aura.jpeg')

    const senora = findChronicleEntityById('senora-cabana')
    expect(senora).toBeDefined()
    expect(senora?.group).toBe('antagonist')
    expect(senora?.status).toBe('defeated')

    const aranaGigante = findChronicleEntityById('arana-gigante')
    expect(aranaGigante).toBeDefined()
    expect(aranaGigante?.group).toBe('antagonist')
    expect(aranaGigante?.status).toBe('defeated')

    expect(CHRONICLE_PLACES.some(p => p.id === 'cueva-aranas')).toBe(true)
  })

  it('contains the full Session 4 narrative ("El acero del cielo") with all 8 beats, thieves, and lake caves place', () => {
    const s4 = CHRONICLE_SESSIONS.find(s => s.id === 'sesion-04')
    expect(s4).toBeDefined()
    expect(s4?.number).toBe(4)
    expect(s4?.status).toBe('complete')
    expect(s4?.title).toBe('El acero del cielo')
    expect(s4?.beats).toHaveLength(8)
    expect(s4?.coverImage).toBe('/assets/lore/sessions/s04/cover_acero_cielo.jpg')

    const beatImages = s4?.beats.map(b => b.image) || []
    expect(beatImages).toContain('/assets/lore/sessions/s04/luckra.png')
    expect(beatImages).toContain('/assets/lore/sessions/s04/velyra-armadura-arana.jpg')
    expect(beatImages).toContain('/assets/lore/sessions/s04/maleantes-cueva.jpg')
    expect(beatImages).toContain('/assets/lore/sessions/s04/lingote_acero_cielo.jpg')

    const epilogue = s4?.beats.find(b => b.id === 's4-b8')
    expect(epilogue?.narrative.join(' ')).toMatch(/permanece en poder del grupo/)
    expect(epilogue?.narrative.join(' ')).not.toMatch(/devolvi|se lo entregaron a LuckRa|regresaron a la herrer/i)

    expect(findChronicleEntityById('orco-maleante')?.status).toBe('defeated')
    expect(findChronicleEntityById('mago-elfico')?.status).toBe('defeated')
    const mujer = findChronicleEntityById('mujer-de-negro')
    expect(mujer?.group).toBe('antagonist')
    expect(mujer?.status).toBe('active')
    expect(mujer?.statusLabel).toMatch(/Huyó maltrecha/)

    expect(CHRONICLE_PLACES.some(p => p.id === 'cuevas-del-lago')).toBe(true)
  })

  it('keeps character canon aligned to Session 4 without leaking later events or inventing Eternicus\' departure', () => {
    const eternicus = findChronicleEntityById('eternicus')!
    expect(eternicus.status).toBe('missing')
    expect(eternicus.statusLabel).toBe('Apartado del grupo · Sesión 4')
    const eternicusText = [
      eternicus.title,
      eternicus.shortSummary,
      ...eternicus.fullStory,
      ...eternicus.highlights
    ].join(' ').toLowerCase()
    expect(eternicusText).toMatch(/cartel/)
    expect(eternicusText).toMatch(/sin dar explicaciones/)
    expect(eternicusText).not.toMatch(/preso|rejas|deudas|coliseo|fuga/)

    const luckra = findChronicleEntityById('luckra')!
    expect(luckra.image).toBe('/assets/lore/sessions/s04/luckra.png')
    const luckraText = [luckra.shortSummary, ...luckra.fullStory, ...luckra.highlights].join(' ')
    expect(luckraText).toMatch(/acero del cielo/)
    expect(luckraText).toMatch(/armadura de araña/)
    expect(luckraText).toMatch(/sin habérselo devuelto/)
    expect(luckraText.toLowerCase()).not.toMatch(/espada arcoir/)

    expect(findChronicleEntityById('velyra')?.signaturePowers).toContain('Armadura de Araña')
    expect(findChronicleEntityById('sieghart')?.signaturePowers).toContain('Bastón mágico del mago élfico')
    expect(findChronicleEntityById('tommy')?.status).toBe('fallen')
    expect(findChronicleEntityById('pablo')?.status).toBe('active')
    expect(findChronicleEntityById('arlot')?.status).toBe('active')
    expect(findChronicleEntityById('grutas')?.status).toBe('active')
    expect(findChronicleEntityById('coscu-momo')?.status).toBe('active')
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
    expect(rels.some(r => r.target.id === 'chiflo')).toBe(true)
    expect(rels.some(r => r.target.id === 'senora-cabana')).toBe(true)

    const matchedId = matchPlayableCharacterId(velyra, [
      { id: 'char_99', characterName: 'Velyra Willson' }
    ])
    expect(matchedId).toBe('char_99')
  })
})
