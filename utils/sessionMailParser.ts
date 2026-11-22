import { CHRONICLE_ENTITIES } from '~/data/pilotesChronicle'
import type { AtmosphereMood, ChronicleBeat, ChronicleSession } from '~/types/chronicle'

export interface ParsedMailImage {
  fileName: string
  caption: string
  isCoverHint: boolean
}

export interface ParsedSessionMail {
  sessionNumber: number
  title: string
  action: 'nueva' | 'modificar'
  infoText: string
  paragraphs: string[]
  changes: string[]
  images: ParsedMailImage[]
}

export interface BuildSessionFromMailOptions {
  /** Maps image fileName (case-insensitive or exact) -> uploaded/public URL */
  imageUrlMap?: Record<string, string>
  /** Existing session when ACCION is 'modificar' */
  existingSession?: ChronicleSession | null
}

const MOOD_KEYWORDS: Array<{ mood: AtmosphereMood; patterns: RegExp[] }> = [
  {
    mood: 'frost',
    patterns: [/\bnieve\b/i, /\bhelad[oa]s?\b/i, /\bventisca\b/i, /\benan[oa]s?\b/i, /\b冬|winterflame\b/i, /\bgrutas?\b/i, /\bmilei\b/i, /\barlot\b/i, /\bhielo\b/i]
  },
  {
    mood: 'ash',
    patterns: [/\bceniza\b/i, /\bpuente gris\b/i, /\bvolc[aá]n\b/i, /\binstituci[oó]n\b/i, /\bserpiente\b/i, /\bpelotas\b/i]
  },
  {
    mood: 'abyss',
    patterns: [/\bcripta\b/i, /\bzomb(?:i|ie)s?\b/i, /\bmuerte\b/i, /\bsangre\b/i, /\binvocaci[oó]n\b/i, /\balquimista\b/i, /\bsubterr[aá]ne/i, /\boscur[oa]\b/i, /\bsombr[ií][oa]\b/i, /\besquelet/i]
  },
  {
    mood: 'tavern',
    patterns: [/\btaberna\b/i, /\bgigante dormido\b/i, /\btravesti rabioso\b/i, /\bpilotes\b/i, /\blafe\b/i, /\bpuerto\b/i, /\bduende\b/i, /\bpacheco\b/i]
  }
]

const MOOD_FALLBACK_IMAGES: Record<AtmosphereMood, string> = {
  prologue: '/assets/maps/pilotes_world_map.jpg',
  tavern: '/assets/lore/sessions/s01/cover_lafe.jpg',
  abyss: '/assets/lore/sessions/s01/cueva_lafe.jpg',
  frost: '/assets/lore/18_reino_enano.webp',
  ash: '/assets/lore/30_puente_gris.webp'
}

export function inferAtmosphereMood(text: string): AtmosphereMood {
  let bestMood: AtmosphereMood = 'tavern'
  let bestScore = 0
  for (const entry of MOOD_KEYWORDS) {
    let score = 0
    for (const rx of entry.patterns) {
      if (rx.test(text)) score++
    }
    if (score > bestScore) {
      bestScore = score
      bestMood = entry.mood
    }
  }
  return bestMood
}

export function detectMentionedEntityIds(text: string): string[] {
  const lower = text.toLowerCase()
  const matched = new Set<string>()

  // Handle common phonetic/spelling variants from session notes
  const aliasesById: Record<string, string[]> = {
    velyra: ['velyra', 'velira'],
    sieghart: ['sieghart', 'siegert'],
    olivar: ['olivar', 'oliver'],
    chiflo: ['chiflo', 'malaspulgas'],
    timor: ['timor'],
    tommy: ['tommy'],
    eternicus: ['eternicus'],
    pyra: ['pyra'],
    borin: ['borin', 'mago enano'],
    pablo: ['pablo'],
    erika: ['erika'],
    'rey-bennardi': ['bennardi', 'benardi'],
    'princesa-bennardi': ['princesa'],
    archimago: ['archimago'],
    'lazuli-grenval': ['lazuli', 'lasuli', 'grenval', 'grembal'],
    ulga: ['ulga', 'ugula'],
    luckra: ['luckra'],
    leo: ['leo', 'paredes'],
    'rey-pacheco': ['pacheco'],
    'rey-milei': ['milei'],
    'capitan-scaloni': ['scaloni'],
    'sargento-gimenez': ['gimenez', 'giménez', 'la mona'],
    marnie: ['marnie'],
    'coscu-momo': ['coscu', 'momo'],
    'pelotas-willson': ['pelotas'],
    arlot: ['arlot'],
    grutas: ['gruta', 'grutas'],
    mirno: ['mirno'],
    'dios-de-la-muerte': ['dios de la muerte', 'odacobin']
  }

  for (const entity of CHRONICLE_ENTITIES) {
    const terms = aliasesById[entity.id] || [entity.name.toLowerCase()]
    for (const term of terms) {
      const escaped = term.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
      const rx = new RegExp(`(?:^|[^a-záéíóúñ])${escaped}(?:$|[^a-záéíóúñ])`, 'i')
      if (rx.test(lower)) {
        matched.add(entity.id)
        break
      }
    }
  }

  return Array.from(matched)
}

/**
 * Parses a structured session request email:
 * Subject: [Sesion 12][La cripta del Rey Sombrío]
 * Body:
 *   SESION: 12
 *   TITULO: La cripta del Rey Sombrío
 *   ACCION: nueva | modificar
 *   INFORMACION DE LA SESION: ...
 *   CAMBIOS (solo si ACCION es modificar): ...
 *   IMAGENES: ...
 */
export function parseSessionMail(input: { subject?: string; body: string }): ParsedSessionMail {
  const subject = (input.subject || '').trim()
  const rawBody = (input.body || '').replace(/\r\n/g, '\n').trim()

  if (!subject && !rawBody) {
    throw new Error('El mail de sesión está vacío.')
  }

  let subjectSessionNum: number | null = null
  let subjectTitle = ''

  // Parse subject: [Sesion 12][La cripta del Rey Sombrío]
  const subjectMatch = subject.match(/\[\s*sesi[oó]n\s*(\d+)\s*\]\s*\[\s*([^\]]+)\s*\]/i)
  if (subjectMatch) {
    subjectSessionNum = parseInt(subjectMatch[1], 10)
    subjectTitle = subjectMatch[2].trim()
  }

  const lines = rawBody.split('\n')

  let bodySessionNum: number | null = null
  let bodyTitle = ''
  let action: 'nueva' | 'modificar' = 'nueva'

  type Section = 'header' | 'info' | 'changes' | 'images'
  let currentSection: Section = 'header'

  const infoLines: string[] = []
  const changeLines: string[] = []
  const imageLines: string[] = []

  for (const rawLine of lines) {
    const trimmed = rawLine.trim()

    // Check section headers first
    if (/^INFORMACI[OÓ]N\s+DE\s+LA\s+SESI[OÓ]N\s*:/i.test(trimmed)) {
      currentSection = 'info'
      const rest = trimmed.replace(/^INFORMACI[OÓ]N\s+DE\s+LA\s+SESI[OÓ]N\s*:/i, '').trim()
      if (rest) infoLines.push(rest)
      continue
    }

    if (/^CAMBIOS(?:\s*\([^)]*\))?\s*:/i.test(trimmed)) {
      currentSection = 'changes'
      const rest = trimmed.replace(/^CAMBIOS(?:\s*\([^)]*\))?\s*:/i, '').trim()
      if (rest) changeLines.push(rest)
      continue
    }

    if (/^IM[AÁ]GENES\s*:/i.test(trimmed)) {
      currentSection = 'images'
      const rest = trimmed.replace(/^IM[AÁ]GENES\s*:/i, '').trim()
      if (rest) imageLines.push(rest)
      continue
    }

    if (currentSection === 'header') {
      const sesionMatch = trimmed.match(/^SESI[OÓ]N\s*:\s*(\d+)/i)
      if (sesionMatch) {
        bodySessionNum = parseInt(sesionMatch[1], 10)
        continue
      }
      const tituloMatch = trimmed.match(/^T[IÍ]TULO\s*:\s*(.+)$/i)
      if (tituloMatch) {
        bodyTitle = tituloMatch[1].trim()
        continue
      }
      const accionMatch = trimmed.match(/^ACCI[OÓ]N\s*:\s*(.+)$/i)
      if (accionMatch) {
        const val = accionMatch[1].trim().toLowerCase()
        if (val.startsWith('modif')) action = 'modificar'
        else if (val.startsWith('nuev')) action = 'nueva'
        continue
      }
      // If user pasted subject inside body first line, tolerate it
      const inlineSubject = trimmed.match(/^(?:\*\*)?Asunto\s*:(?:\*\*)?\s*\[?\s*sesi[oó]n\s*(\d+)\s*\]\s*\[\s*([^\]]+)\s*\]/i)
      if (inlineSubject) {
        if (subjectSessionNum === null) subjectSessionNum = parseInt(inlineSubject[1], 10)
        if (!subjectTitle) subjectTitle = inlineSubject[2].trim()
      }
      continue
    }

    if (currentSection === 'info') {
      infoLines.push(rawLine)
    } else if (currentSection === 'changes') {
      if (trimmed) changeLines.push(trimmed)
    } else if (currentSection === 'images') {
      if (trimmed) imageLines.push(trimmed)
    }
  }

  const sessionNumber = bodySessionNum ?? subjectSessionNum
  const title = bodyTitle || subjectTitle

  if (!sessionNumber || Number.isNaN(sessionNumber) || sessionNumber < 1) {
    throw new Error('No se encontró el número de sesión (usá "SESION: 12" o "[Sesion 12][Título]").')
  }
  if (!title) {
    throw new Error('No se encontró el título de la sesión (usá "TITULO: ..." o "[Sesion 12][Título]").')
  }

  // Split free text into clean paragraphs
  const infoText = infoLines.join('\n').trim()
  const paragraphs = infoText
    .split(/\n\s*\n+/)
    .map(p => p.replace(/\n+/g, ' ').trim())
    .filter(p => p.length > 0 && !/^\(lo que pas[oó]/i.test(p))

  const changes = changeLines
    .map(l => l.replace(/^[-*•]\s*/, '').trim())
    .filter(l => l.length > 0 && !/^\(qu[eé] cambiar\)$/i.test(l))

  const images: ParsedMailImage[] = []
  for (const line of imageLines) {
    const cleaned = line.replace(/^[-*•]\s*/, '').trim()
    if (!cleaned) continue

    // Support URLs (https://...: caption) as well as filenames (mapa-cripta.png: mapa de la cripta)
    let fileName = cleaned
    let caption = ''
    const urlMatch = cleaned.match(/^(https?:\/\/\S+)(?:\s*[-:]\s*(.*))?$/i)
    if (urlMatch) {
      fileName = urlMatch[1].trim()
      caption = (urlMatch[2] || '').trim()
    } else {
      const colonIdx = cleaned.indexOf(':')
      if (colonIdx !== -1) {
        fileName = cleaned.slice(0, colonIdx).trim()
        caption = cleaned.slice(colonIdx + 1).trim()
      }
    }

    if (!fileName) continue
    const isCoverHint = /(caratula|carátula|portada|cover)/i.test(`${fileName} ${caption}`)
    images.push({
      fileName,
      caption: caption || fileName,
      isCoverHint
    })
  }

  if (action === 'nueva' && paragraphs.length === 0) {
    throw new Error('Para ACCION: nueva necesitás completar INFORMACION DE LA SESION.')
  }

  return {
    sessionNumber,
    title,
    action,
    infoText,
    paragraphs,
    changes,
    images
  }
}

function resolveImageUrl(fileName: string, imageUrlMap: Record<string, string>): string | null {
  if (/^https?:\/\//i.test(fileName) || fileName.startsWith('/')) {
    return fileName
  }
  if (imageUrlMap[fileName]) return imageUrlMap[fileName]
  const lower = fileName.toLowerCase()
  for (const [k, v] of Object.entries(imageUrlMap)) {
    if (k.toLowerCase() === lower) return v
  }
  return null
}

function buildBeatTitle(paragraph: string, fallbackIndex: number, imageCaption?: string): string {
  if (imageCaption && imageCaption.length >= 4 && imageCaption.length <= 72) {
    return imageCaption.charAt(0).toUpperCase() + imageCaption.slice(1)
  }
  const firstSentence = paragraph.split(/[.!?]/)[0]?.trim() || ''
  if (firstSentence.length >= 8 && firstSentence.length <= 68) {
    return firstSentence
  }
  return `Escena ${fallbackIndex + 1}`
}

/**
 * Converts a parsed session email into a complete ChronicleSession ready for /cronicas.
 */
export function buildChronicleSessionFromMail(
  parsed: ParsedSessionMail,
  options: BuildSessionFromMailOptions = {}
): ChronicleSession {
  const imageUrlMap = options.imageUrlMap || {}
  const existing = options.existingSession || null
  const numPad = String(parsed.sessionNumber).padStart(2, '0')
  const sessionId = existing?.id || `sesion-${numPad}`

  const fullText = `${parsed.title}\n${parsed.infoText}\n${parsed.changes.join('\n')}`
  const sessionMood = inferAtmosphereMood(fullText)

  // Resolve images into cover + scene images
  let coverImage = existing?.coverImage
  const sceneImages: Array<{ url: string; caption: string }> = []

  for (const img of parsed.images) {
    const resolved = resolveImageUrl(img.fileName, imageUrlMap)
    if (!resolved) continue
    if (img.isCoverHint && !coverImage) {
      coverImage = resolved
    } else {
      sceneImages.push({ url: resolved, caption: img.caption })
    }
  }

  if (!coverImage) {
    coverImage = sceneImages[0]?.url || MOOD_FALLBACK_IMAGES[sessionMood]
  }

  // If modifying and no new paragraphs provided, keep existing beats & patch images/changes cleanly
  if (parsed.action === 'modificar' && existing && parsed.paragraphs.length === 0) {
    const updatedBeats = existing.beats.map((b, idx) => {
      const replacementImg = sceneImages[idx]
      return replacementImg
        ? { ...b, image: replacementImg.url, imageCaption: replacementImg.caption }
        : { ...b }
    })

    if (parsed.changes.length > 0) {
      const last = updatedBeats[updatedBeats.length - 1]
      if (last) {
        last.narrative = [...last.narrative, ...parsed.changes]
      }
    }

    return {
      ...existing,
      title: parsed.title || existing.title,
      coverImage,
      mood: existing.mood || sessionMood,
      beats: updatedBeats
    }
  }

  // Build fresh narrative beats from paragraphs (grouping up to 2 paragraphs per beat when few images)
  const sourceParagraphs = parsed.paragraphs.length > 0
    ? parsed.paragraphs
    : (parsed.changes.length > 0 ? parsed.changes : [parsed.title])

  const targetBeatCount = Math.max(
    1,
    sceneImages.length > 0
      ? Math.min(sourceParagraphs.length, Math.max(sceneImages.length, Math.ceil(sourceParagraphs.length / 2)))
      : Math.ceil(sourceParagraphs.length / 2)
  )

  const chunkSize = Math.ceil(sourceParagraphs.length / targetBeatCount)
  const beats: ChronicleBeat[] = []

  for (let i = 0; i < targetBeatCount; i++) {
    const chunk = sourceParagraphs.slice(i * chunkSize, (i + 1) * chunkSize)
    if (chunk.length === 0) continue

    const beatText = chunk.join(' ')
    const beatMood = inferAtmosphereMood(`${parsed.title} ${beatText}`)
    const imgEntry = sceneImages[i] || sceneImages[sceneImages.length - 1]
    const fallbackUrl = MOOD_FALLBACK_IMAGES[beatMood]

    beats.push({
      id: `s${parsed.sessionNumber}-b${i + 1}`,
      eyebrow: `Sesión ${numPad} · Escena ${i + 1}`,
      title: buildBeatTitle(chunk[0], i, imgEntry?.caption),
      narrative: chunk,
      image: imgEntry?.url || fallbackUrl,
      imageCaption: imgEntry?.caption || `${parsed.title} — Escena ${i + 1}`,
      mood: beatMood,
      featuredEntityIds: detectMentionedEntityIds(beatText),
      locationName: parsed.title
    })
  }

  const firstParagraph = sourceParagraphs[0] || parsed.title
  const subtitle = firstParagraph.length > 155
    ? `${firstParagraph.slice(0, 152).trim()}...`
    : firstParagraph

  return {
    id: sessionId,
    number: parsed.sessionNumber,
    actNumber: existing?.actNumber || Math.max(1, Math.ceil(parsed.sessionNumber / 4)),
    actTitle: existing?.actTitle || `Crónica de Campaña · Sesión ${numPad}`,
    dateLabel: `Sesión ${numPad} · ${parsed.action === 'modificar' ? 'Actualizada' : 'Nueva entrega'}`,
    title: parsed.title,
    subtitle,
    coverImage,
    status: 'complete',
    mood: sessionMood,
    summary: subtitle,
    beats
  }
}
