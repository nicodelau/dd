import { CHRONICLE_ENTITIES } from '~/data/pilotesChronicle'
import type { AtmosphereMood, ChronicleBeat, ChronicleSession } from '~/types/chronicle'

export interface ParsedMailImage {
  fileName: string
  caption: string
  isCoverHint: boolean
  /** Paragraph index after which this image appeared inline inside INFORMACION DE LA SESION */
  anchorParagraphIndex?: number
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
    patterns: [/\bceniza\b/i, /\bpuente gris\b/i, /\bvolc[aá]n\b/i, /\binstituci[oó]n\b/i, /\bserpiente\b/i, /\bpelotas\b/i, /\bllamas\b/i, /\bprender fuego\b/i, /\bincendi/i]
  },
  {
    mood: 'abyss',
    patterns: [/\bcripta\b/i, /\bzomb(?:i|ie)s?\b/i, /\bmuerte\b/i, /\bsangre\b/i, /\binvocaci[oó]n\b/i, /\balquimista\b/i, /\bsubterr[aá]ne/i, /\boscur[oa]\b/i, /\bsombr[ií][oa]\b/i, /\besquelet/i, /\bara[ñn]as?\b/i, /\btelara[ñn]as?\b/i, /\bcueva\b/i, /\bhuevos\b/i]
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
    eternicus: ['eternicus', 'quispe'],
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
    'micho-tito': ['micho', 'tito'],
    'el-coco': ['el coco', 'coco'],
    'senora-cabana': [
      'señora de la cabaña',
      'senora de la cabana',
      'señora de la cabana',
      'señora de la casa',
      'falsa señora',
      'supuesta señora',
      'araña de la cabaña',
      'arana de la cabana'
    ],
    'arana-gigante': [
      'araña gigante',
      'arana gigante',
      'araña gigantesca',
      'arana gigantesca',
      'enorme araña',
      'enorme arana',
      'nido de arañas',
      'nido de aranas'
    ],
    carlitos: ['carlitos'],
    'rey-milei': ['milei'],
    'capitan-scaloni': ['scaloni'],
    'sargento-gimenez': ['gimenez', 'giménez', 'la mona'],
    marnie: ['marnie'],
    'coscu-momo': ['coscu', 'momo'],
    'pelotas-willson': ['pelotas'],
    arlot: ['arlot'],
    grutas: ['gruta', 'grutas'],
    mirno: ['mirno'],
    'dios-de-la-muerte': ['dios de la muerte', 'odacobin'],
    'orco-maleante': ['orco de la cueva', 'gran orco', 'orco'],
    'mago-elfico': ['mago élfico', 'mago elfico', 'mago elfo'],
    'mujer-de-negro': [
      'mujer de negro',
      'mujer vestida de negro',
      'mujer en negro',
      'misteriosa mujer'
    ]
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
  const inlineImages: ParsedMailImage[] = []

  // Supports normal inline bullets ("- foto.png: desc") and broken stem-less bullets ("- .png: desc")
  const inlineImgRx = /^[-*•]\s*((?:[^\s:]+)?\.(?:png|jpe?g|webp|gif|avif))\s*:\s*(.+)$/i
  let lastLineWasInlineImage = false

  for (const rawLine of lines) {
    const trimmed = rawLine.trim()

    // Check section headers first
    if (/^INFORMACI[OÓ]N\s+DE\s+LA\s+SESI[OÓ]N\s*:/i.test(trimmed)) {
      currentSection = 'info'
      lastLineWasInlineImage = false
      const rest = trimmed.replace(/^INFORMACI[OÓ]N\s+DE\s+LA\s+SESI[OÓ]N\s*:/i, '').trim()
      if (rest) infoLines.push(rest)
      continue
    }

    if (/^CAMBIOS(?:\s*\([^)]*\))?\s*:/i.test(trimmed)) {
      currentSection = 'changes'
      lastLineWasInlineImage = false
      const rest = trimmed.replace(/^CAMBIOS(?:\s*\([^)]*\))?\s*:/i, '').trim()
      if (rest) changeLines.push(rest)
      continue
    }

    if (/^IM[AÁ]GENES\s*:/i.test(trimmed)) {
      currentSection = 'images'
      lastLineWasInlineImage = false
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
      // If user pasted subject inside body header lines, tolerate both Asunto: and Subject:
      const inlineSubject = trimmed.match(/^(?:\*\*)?(?:Asunto|Subject)\s*:(?:\*\*)?\s*\[?\s*sesi[oó]n\s*(\d+)\s*\]\s*\[\s*([^\]]+)\s*\]/i)
      if (inlineSubject) {
        if (subjectSessionNum === null) subjectSessionNum = parseInt(inlineSubject[1], 10)
        if (!subjectTitle) subjectTitle = inlineSubject[2].trim()
      }
      continue
    }

    if (currentSection === 'info') {
      const inlineMatch = trimmed.match(inlineImgRx)
      if (inlineMatch) {
        const fileName = inlineMatch[1].trim()
        const caption = inlineMatch[2].trim()
        const precedingParagraphCount = infoLines
          .join('\n')
          .trim()
          .split(/\n\s*\n+/)
          .filter(p => p.trim().length > 0 && !/^\(lo que pas[oó]/i.test(p.trim())).length
        inlineImages.push({
          fileName,
          caption: caption || fileName,
          isCoverHint: /(caratula|carátula|portada|cover)/i.test(`${fileName} ${caption}`),
          anchorParagraphIndex: Math.max(0, precedingParagraphCount - 1)
        })
        // Break paragraph cleanly around inline image bullet
        infoLines.push('')
        lastLineWasInlineImage = true
      } else if (
        lastLineWasInlineImage
        && trimmed.length > 0
        && !/^[-*•]/.test(trimmed)
        && (/^\s+/.test(rawLine) || /^[a-záéíóúñ,.;:)]/.test(trimmed))
      ) {
        // Handle Gmail-wrapped continuation lines for an inline image caption (e.g. "   de aura")
        const prevImg = inlineImages[inlineImages.length - 1]
        if (prevImg) {
          prevImg.caption = `${prevImg.caption} ${trimmed}`.trim()
          prevImg.isCoverHint = prevImg.isCoverHint || /(caratula|carátula|portada|cover)/i.test(prevImg.caption)
        }
      } else {
        lastLineWasInlineImage = false
        infoLines.push(rawLine)
      }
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

  const images: ParsedMailImage[] = [...inlineImages]
  const seenFileNames = new Set(
    inlineImages
      .filter(i => !isExtensionOnlyFileName(i.fileName))
      .map(i => i.fileName.toLowerCase())
  )

  for (const line of imageLines) {
    const cleaned = line.replace(/^[-*•]\s*/, '').trim()
    if (!cleaned) continue

    // Support Gmail attachment tags ("[image: arana-gigante.png]"), URLs, and "filename: caption"
    let fileName = cleaned
    let caption = ''
    const gmailImgMatch = cleaned.match(/^\[image:\s*([^\]]+?)\s*\](?:\s*[-:]\s*(.*))?$/i)
    const urlMatch = cleaned.match(/^(https?:\/\/\S+)(?:\s*[-:]\s*(.*))?$/i)

    if (gmailImgMatch) {
      fileName = gmailImgMatch[1].trim()
      caption = (gmailImgMatch[2] || '').trim()
    } else if (urlMatch) {
      fileName = urlMatch[1].trim()
      caption = (urlMatch[2] || '').trim()
    } else {
      const colonIdx = cleaned.indexOf(':')
      if (colonIdx !== -1) {
        fileName = cleaned.slice(0, colonIdx).trim()
        caption = cleaned.slice(colonIdx + 1).trim()
      }
    }

    if (!fileName || seenFileNames.has(fileName.toLowerCase())) continue

    // Pair attachment filenames from IMAGENES: with an earlier broken stem-less inline bullet (e.g. "- .png: ...")
    if (!isExtensionOnlyFileName(fileName)) {
      const targetExt = normalizeImageExtension(fileName)
      const brokenInline = images.find(
        img => isExtensionOnlyFileName(img.fileName) && normalizeImageExtension(img.fileName) === targetExt
      )
      if (brokenInline) {
        brokenInline.fileName = fileName
        if (caption && (!brokenInline.caption || isExtensionOnlyFileName(brokenInline.caption))) {
          brokenInline.caption = caption
        }
        brokenInline.isCoverHint = brokenInline.isCoverHint || /(caratula|carátula|portada|cover)/i.test(`${fileName} ${brokenInline.caption}`)
        seenFileNames.add(fileName.toLowerCase())
        continue
      }
    }

    seenFileNames.add(fileName.toLowerCase())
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

function isExtensionOnlyFileName(fileName: string): boolean {
  return /^\.(?:png|jpe?g|webp|gif|avif)$/i.test(fileName.trim())
}

function normalizeImageExtension(fileName: string): string {
  const m = fileName.trim().toLowerCase().match(/\.([a-z0-9]{2,5})$/)
  if (!m) return ''
  return m[1] === 'jpeg' ? 'jpg' : m[1]
}

const IMAGE_STEM_ALIAS_GROUPS: string[][] = [
  ['aranagigante', 'arananido', 'aranaenorme', 'enormearana', 'arana'],
  ['eternicusaura', 'eternicusgolpefinal', 'eternicus'],
  ['senoracabana', 'senoraarana'],
  ['luckra', 'herreroluckra'],
  ['velyraarmaduraarana', 'armaduraarana', 'velyraarmadura', 'armaduraaraña'],
  ['maleantescueva', 'tresmaleantes', 'maleantes']
]

function normalizeImageStem(fileName: string): string {
  const base = fileName.split('/').pop() || fileName
  return base
    .replace(/\.[a-z0-9]{2,5}$/i, '')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '')
}

function stemsShareAliasGroup(a: string, b: string): boolean {
  return IMAGE_STEM_ALIAS_GROUPS.some(group => group.includes(a) && group.includes(b))
}

function editDistance(a: string, b: string): number {
  const m = a.length
  const n = b.length
  const dp: number[] = Array.from({ length: n + 1 }, (_, j) => j)
  for (let i = 1; i <= m; i++) {
    let prev = dp[0]
    dp[0] = i
    for (let j = 1; j <= n; j++) {
      const temp = dp[j]
      const cost = a[i - 1] === b[j - 1] ? 0 : 1
      dp[j] = Math.min(dp[j] + 1, dp[j - 1] + 1, prev + cost)
      prev = temp
    }
  }
  return dp[n]
}

export function resolveMailImageUrl(
  fileName: string,
  imageUrlMap: Record<string, string>,
  excludedUrls?: Set<string>
): string | null {
  if (/^https?:\/\//i.test(fileName) || fileName.startsWith('/')) {
    return fileName
  }
  if (imageUrlMap[fileName]) return imageUrlMap[fileName]
  const lower = fileName.toLowerCase()
  const entries = Object.entries(imageUrlMap)

  for (const [k, v] of entries) {
    if (k.toLowerCase() === lower) return v
  }

  // Handle stem-less typo bullets such as ".png" by matching an unmatched attachment with the same extension
  if (isExtensionOnlyFileName(fileName)) {
    const ext = normalizeImageExtension(fileName)
    const candidates = entries.filter(
      ([k, v]) => normalizeImageExtension(k) === ext && (!excludedUrls || !excludedUrls.has(v))
    )
    if (candidates.length === 1) {
      return candidates[0][1]
    }
    return null
  }

  // Match ignoring file extension & diacritics (e.g., señora-cabana.jpg -> señora-cabana.png)
  const targetStem = normalizeImageStem(fileName)
  if (!targetStem) return null

  for (const [k, v] of entries) {
    if (normalizeImageStem(k) === targetStem) return v
  }

  // Match known semantic image aliases (e.g., arana-nido.png -> arana-gigante.png, eternicus.jpg -> eternicus-aura.jpeg)
  for (const [k, v] of entries) {
    const candidateStem = normalizeImageStem(k)
    if (candidateStem && stemsShareAliasGroup(targetStem, candidateStem)) {
      return v
    }
  }

  // Tolerate minor typos (distance <= 2 for stems >= 5 chars, e.g., mensajero.jpg -> menajero.jpg)
  if (targetStem.length >= 5) {
    let bestUrl: string | null = null
    let bestDist = 3
    for (const [k, v] of entries) {
      const candidateStem = normalizeImageStem(k)
      if (!candidateStem) continue
      const d = editDistance(targetStem, candidateStem)
      if (d < bestDist) {
        bestDist = d
        bestUrl = v
      }
    }
    if (bestUrl && bestDist <= 2) return bestUrl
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

  // Resolve images into cover + scene images (resolve named references first so extension-only typos match remaining attachments)
  let coverImage = existing?.coverImage
  const sceneImages: Array<{ url: string; caption: string; anchorParagraphIndex?: number }> = []
  const resolvedUrls: Array<string | null> = Array(parsed.images.length).fill(null)
  const usedUrls = new Set<string>()

  parsed.images.forEach((img, idx) => {
    if (isExtensionOnlyFileName(img.fileName)) return
    const resolved = resolveMailImageUrl(img.fileName, imageUrlMap)
    if (resolved) {
      resolvedUrls[idx] = resolved
      usedUrls.add(resolved)
    }
  })

  parsed.images.forEach((img, idx) => {
    if (!isExtensionOnlyFileName(img.fileName)) return
    const resolved = resolveMailImageUrl(img.fileName, imageUrlMap, usedUrls)
    if (resolved) {
      resolvedUrls[idx] = resolved
      usedUrls.add(resolved)
    }
  })

  parsed.images.forEach((img, idx) => {
    const resolved = resolvedUrls[idx]
    if (!resolved) return
    if (img.isCoverHint && !coverImage) {
      coverImage = resolved
    } else {
      sceneImages.push({
        url: resolved,
        caption: img.caption,
        anchorParagraphIndex: img.anchorParagraphIndex
      })
    }
  })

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
    const startIdx = i * chunkSize
    const endIdx = Math.min(sourceParagraphs.length, (i + 1) * chunkSize)
    const chunk = sourceParagraphs.slice(startIdx, endIdx)
    if (chunk.length === 0) continue

    const beatText = chunk.join(' ')
    const beatMood = inferAtmosphereMood(`${parsed.title} ${beatText}`)
    const anchoredImg = sceneImages.find(
      img => img.anchorParagraphIndex !== undefined
        && img.anchorParagraphIndex >= startIdx
        && img.anchorParagraphIndex < endIdx
    )
    const imgEntry = anchoredImg || sceneImages[i] || sceneImages[sceneImages.length - 1]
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
