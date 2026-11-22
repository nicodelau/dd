import { describe, it, expect } from 'vitest'
import {
  buildChronicleSessionFromMail,
  detectMentionedEntityIds,
  inferAtmosphereMood,
  parseSessionMail
} from '~/utils/sessionMailParser'
import { CHRONICLE_SESSIONS } from '~/data/pilotesChronicle'

describe('sessionMailParser — email session request format', () => {
  const sampleMail = {
    subject: '[Sesion 12][La cripta del Rey Sombrío]',
    body: `SESION: 12
TITULO: La cripta del Rey Sombrío
ACCION: nueva

INFORMACION DE LA SESION:
El Equipo Creativo descendió a la cripta bajo Puente Gris junto a Velyra, Sieghart y Pyra buscando pistas sobre la Espada Arcoíris.

En la cámara principal se enfrentaron a esqueletos invocados por un nigromante y descubrieron un sello del Dios de la Muerte.

CAMBIOS (solo si ACCION es modificar):
- (qué cambiar)

IMAGENES:
- mapa-cripta.png: mapa de la cripta
- rey-sombrio.jpg: retrato del villano`
  }

  it('parses subject, metadata, free text, and images list cleanly', () => {
    const parsed = parseSessionMail(sampleMail)
    expect(parsed.sessionNumber).toBe(12)
    expect(parsed.title).toBe('La cripta del Rey Sombrío')
    expect(parsed.action).toBe('nueva')
    expect(parsed.paragraphs).toHaveLength(2)
    expect(parsed.changes).toEqual([])
    expect(parsed.images).toHaveLength(2)
    expect(parsed.images[0]).toEqual({
      fileName: 'mapa-cripta.png',
      caption: 'mapa de la cripta',
      isCoverHint: false
    })
  })

  it('builds a full ChronicleSession with detected entities, mood, and mapped uploaded images', () => {
    const parsed = parseSessionMail(sampleMail)
    const session = buildChronicleSessionFromMail(parsed, {
      imageUrlMap: {
        'mapa-cripta.png': '/uploads/mapa-cripta.png',
        'rey-sombrio.jpg': '/uploads/rey-sombrio.jpg'
      }
    })

    expect(session.id).toBe('sesion-12')
    expect(session.number).toBe(12)
    expect(session.title).toBe('La cripta del Rey Sombrío')
    expect(session.status).toBe('complete')
    expect(session.beats).toHaveLength(2)
    expect(session.beats[0].image).toBe('/uploads/mapa-cripta.png')
    expect(session.beats[1].image).toBe('/uploads/rey-sombrio.jpg')
    expect(session.beats[0].featuredEntityIds).toContain('velyra')
    expect(session.beats[0].featuredEntityIds).toContain('sieghart')
    expect(session.beats[0].featuredEntityIds).toContain('pyra')
    expect(session.beats[1].featuredEntityIds).toContain('dios-de-la-muerte')
  })

  it('supports ACCION: modificar preserving existing session ID and appending changes', () => {
    const existing = CHRONICLE_SESSIONS[0]
    const parsed = parseSessionMail({
      subject: '[Sesión 1][Las Desapariciones de Lafe — Revisada]',
      body: `SESION: 1
TITULO: Las Desapariciones de Lafe — Revisada
ACCION: modificar

INFORMACION DE LA SESION:

CAMBIOS (solo si ACCION es modificar):
- Se confirmó que Carlitos siguió vendiendo medias en la entrada de Lafe.

IMAGENES:
`
    })

    expect(parsed.action).toBe('modificar')
    expect(parsed.changes).toHaveLength(1)

    const updated = buildChronicleSessionFromMail(parsed, { existingSession: existing })
    expect(updated.id).toBe(existing.id)
    expect(updated.title).toBe('Las Desapariciones de Lafe — Revisada')
    expect(updated.beats).toHaveLength(existing.beats.length)
    expect(updated.beats[updated.beats.length - 1].narrative.at(-1)).toContain('Carlitos')
  })

  it('infers mood and mentioned entities accurately and rejects empty requests', () => {
    expect(inferAtmosphereMood('Ventisca y nieve en el castillo enano contra los grutas')).toBe('frost')
    expect(inferAtmosphereMood('Ceniza volcánica en Puente Gris y La Institución')).toBe('ash')
    expect(detectMentionedEntityIds('Oliver y Siegert hablaron con Pablo, Marnie, Carlitos, Micho, Tito y el Coco')).toEqual(
      expect.arrayContaining(['olivar', 'sieghart', 'pablo', 'marnie', 'carlitos', 'micho-tito', 'el-coco'])
    )

    expect(() => parseSessionMail({ subject: '', body: '' })).toThrow()
  })

  it('extracts inline image bullets inside INFORMACION DE LA SESION and resolves mismatched extensions / typos', () => {
    const parsed = parseSessionMail({
      subject: '[Sesion 2][Sangre, traición y rebelión]',
      body: `SESION: 2
TITULO: Sangre, traición y rebelión
ACCION: nueva

INFORMACION DE LA SESION:
Un mensajero se acercó a Timor con una carta de la Iglesia de Maro.

   - mensajero.jpg: mensajero que entrega la carta a Timor

En el claro del bosque encontraron a la señora de la cabaña junto a Velira y Chiflo.

   - señora-cabana.jpg: señora de la cabaña en el claro del bosque

Apareció el Coco frente al fuerte del rey Pacheco.

   - coco.png: el Coco, gran bestia del bosque`
    })

    expect(parsed.images).toHaveLength(3)
    expect(parsed.paragraphs.some(p => p.includes('mensajero.jpg'))).toBe(false)
    expect(parsed.paragraphs.some(p => p.includes('señora-cabana.jpg'))).toBe(false)

    const session = buildChronicleSessionFromMail(parsed, {
      imageUrlMap: {
        'menajero.jpg': '/assets/lore/sessions/s02/menajero.jpg',
        'señora-cabana.png': '/assets/lore/sessions/s02/señora-cabana.png',
        'coco.png': '/assets/lore/sessions/s02/coco.png'
      }
    })

    const beatImages = session.beats.map(b => b.image)
    expect(beatImages).toContain('/assets/lore/sessions/s02/menajero.jpg')
    expect(beatImages).toContain('/assets/lore/sessions/s02/señora-cabana.png')
    expect(beatImages).toContain('/assets/lore/sessions/s02/coco.png')
  })
})
