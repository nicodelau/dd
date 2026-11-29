import { describe, it, expect } from 'vitest'
import {
  buildChronicleSessionFromMail,
  detectMentionedEntityIds,
  inferAtmosphereMood,
  parseSessionMail,
  resolveMailImageUrl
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

  it('parses Session 3 email quirks: stem-less "- .png", wrapped captions, Gmail [image: ...] tags, and spider entities', () => {
    const parsed = parseSessionMail({
      subject: '[Sesion 3][La cueva de las arañas]',
      body: `From: Ezequiel Leone <ezeleone3312@gmail.com>
Subject: [Sesion 3][La cueva de las arañas]
SESION: 3
TITULO: La cueva de las arañas
ACCION: nueva

INFORMACION DE LA SESION:

En la cabaña del bosque, *Velyra* enfrentó a la supuesta señora de la casa mientras *Chiflo* hallaba telarañas en la cocina.

El pasaje los condujo a una gran cueva subterránea con cientos de huevos y una *araña gigantesca*.

   - .png: la enorme araña del nido subterráne

El golpe final lo dio *Eternicus*, cargado de presencia y aura.

   - eternicus-aura.jpeg: Eternicus en el momento del golpe final, rodeado
   de aura

Con la cueva en llamas y el nido de arañas destruido, decidieron prender fuego todo.

IMAGENES:

   - [image: arana-gigante.png]
   - [image: eternicus-aura.jpeg]`
    })

    expect(parsed.sessionNumber).toBe(3)
    expect(parsed.title).toBe('La cueva de las arañas')
    expect(parsed.paragraphs).toHaveLength(4)
    expect(parsed.paragraphs.some(p => p.includes('.png'))).toBe(false)
    expect(parsed.paragraphs.some(p => p === 'de aura')).toBe(false)

    expect(parsed.images).toHaveLength(2)
    expect(parsed.images[0].fileName).toBe('arana-gigante.png')
    expect(parsed.images[0].caption).toBe('la enorme araña del nido subterráne')
    expect(parsed.images[1].fileName).toBe('eternicus-aura.jpeg')
    expect(parsed.images[1].caption).toBe('Eternicus en el momento del golpe final, rodeado de aura')

    const session = buildChronicleSessionFromMail(parsed, {
      imageUrlMap: {
        'arana-gigante.png': '/assets/lore/sessions/s03/arana-gigante.png',
        'eternicus-aura.jpeg': '/assets/lore/sessions/s03/eternicus-aura.jpeg'
      }
    })

    expect(session.id).toBe('sesion-03')
    expect(session.mood).toBe('abyss')
    const beatImages = session.beats.map(b => b.image)
    expect(beatImages).toContain('/assets/lore/sessions/s03/arana-gigante.png')
    expect(beatImages).toContain('/assets/lore/sessions/s03/eternicus-aura.jpeg')

    const allMentioned = new Set(session.beats.flatMap(b => b.featuredEntityIds))
    expect(Array.from(allMentioned)).toEqual(
      expect.arrayContaining(['velyra', 'chiflo', 'eternicus', 'senora-cabana', 'arana-gigante'])
    )
  })

  it('resolves Session 3 image aliases and unmatched extension-only typos when IMAGENES section is omitted', () => {
    const urlMap = {
      'arana-gigante.png': '/assets/lore/sessions/s03/arana-gigante.png',
      'eternicus-aura.jpeg': '/assets/lore/sessions/s03/eternicus-aura.jpeg'
    }

    expect(resolveMailImageUrl('arana-nido.png', urlMap)).toBe('/assets/lore/sessions/s03/arana-gigante.png')
    expect(resolveMailImageUrl('araña-gigante.jpg', urlMap)).toBe('/assets/lore/sessions/s03/arana-gigante.png')
    expect(resolveMailImageUrl('eternicus.jpg', urlMap)).toBe('/assets/lore/sessions/s03/eternicus-aura.jpeg')
    expect(resolveMailImageUrl('.png', urlMap)).toBe('/assets/lore/sessions/s03/arana-gigante.png')

    const parsedWithoutImagesBlock = parseSessionMail({
      subject: '[Sesion 3][La cueva de las arañas]',
      body: `SESION: 3
TITULO: La cueva de las arañas
ACCION: nueva

INFORMACION DE LA SESION:
Encontraron una araña gigantesca en la cueva.

   - .png: la enorme araña del nido subterráne

Eternicus dio el golpe final.

   - eternicus-aura.jpeg: Eternicus rodeado de aura`
    })

    const session = buildChronicleSessionFromMail(parsedWithoutImagesBlock, { imageUrlMap: urlMap })
    const beatImages = session.beats.map(b => b.image)
    expect(beatImages).toContain('/assets/lore/sessions/s03/arana-gigante.png')
    expect(beatImages).toContain('/assets/lore/sessions/s03/eternicus-aura.jpeg')
  })

  it('parses Session 4 email quirks: wrapped captions, Gmail [image: ...] tags, and new thief entities', () => {
    const parsed = parseSessionMail({
      subject: '[Sesion 4][El acero del cielo]',
      body: `SESION: 4
TITULO: El acero del cielo
ACCION: nueva

INFORMACION DE LA SESION:

El grupo informó a *Pablo* y al rey *Benardi*. *Eternicus* no estaba con ellos. Conocieron a *Luckra* y *Velyra* recibió una armadura de araña.

   - luckra.png: LuckRa, el herrero enano de cabello castaño rojizo y barba
   frondosa

   - velyra-armadura-arana.jpg: Velyra vistiendo su armadura hecha con
   partes de araña

En las cuevas enfrentaron a un gran orco, un mago élfico y una mujer vestida de negro.

   - maleantes-cueva.jpg: los tres maleantes de la cueva: el orco, el mago
   élfico y la mujer de negro

IMAGENES:

   - [image: luckra.png]
   - [image: velyra-armadura-arana.jpg]
   - [image: maleantes-cueva.jpg]`
    })

    expect(parsed.sessionNumber).toBe(4)
    expect(parsed.title).toBe('El acero del cielo')
    expect(parsed.images).toHaveLength(3)
    expect(parsed.images[0].fileName).toBe('luckra.png')
    expect(parsed.images[0].caption).toBe('LuckRa, el herrero enano de cabello castaño rojizo y barba frondosa')
    expect(parsed.images[1].fileName).toBe('velyra-armadura-arana.jpg')
    expect(parsed.images[2].fileName).toBe('maleantes-cueva.jpg')

    const session = buildChronicleSessionFromMail(parsed, {
      imageUrlMap: {
        'luckra.png': '/assets/lore/sessions/s04/luckra.png',
        'velyra-armadura-arana.jpg': '/assets/lore/sessions/s04/velyra-armadura-arana.jpg',
        'maleantes-cueva.jpg': '/assets/lore/sessions/s04/maleantes-cueva.jpg'
      }
    })

    expect(session.id).toBe('sesion-04')
    const beatImages = session.beats.map(b => b.image)
    expect(beatImages).toContain('/assets/lore/sessions/s04/luckra.png')
    expect(beatImages).toContain('/assets/lore/sessions/s04/maleantes-cueva.jpg')

    const allMentioned = new Set(session.beats.flatMap(b => b.featuredEntityIds))
    expect(Array.from(allMentioned)).toEqual(
      expect.arrayContaining(['pablo', 'rey-bennardi', 'eternicus', 'luckra', 'velyra', 'orco-maleante', 'mago-elfico', 'mujer-de-negro'])
    )
  })

  it('resolves Session 4 image aliases when filenames do not match the uploaded keys exactly', () => {
    const urlMap = {
      'luckra.png': '/assets/lore/sessions/s04/luckra.png',
      'velyra-armadura-arana.jpg': '/assets/lore/sessions/s04/velyra-armadura-arana.jpg',
      'maleantes-cueva.jpg': '/assets/lore/sessions/s04/maleantes-cueva.jpg'
    }

    expect(resolveMailImageUrl('herrero-luckra.png', urlMap)).toBe('/assets/lore/sessions/s04/luckra.png')
    expect(resolveMailImageUrl('armadura-arana.png', urlMap)).toBe('/assets/lore/sessions/s04/velyra-armadura-arana.jpg')
    expect(resolveMailImageUrl('tres-maleantes.png', urlMap)).toBe('/assets/lore/sessions/s04/maleantes-cueva.jpg')
    expect(resolveMailImageUrl('velyra-armadura-arana.jpeg', urlMap)).toBe('/assets/lore/sessions/s04/velyra-armadura-arana.jpg')
  })

})
