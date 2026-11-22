import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs'
import { dirname, resolve } from 'node:path'
import { CHRONICLE_SESSIONS } from '~/data/pilotesChronicle'
import {
  buildChronicleSessionFromMail,
  parseSessionMail,
  type ParsedSessionMail
} from '~/utils/sessionMailParser'
import type { ChronicleSession } from '~/types/chronicle'

const OVERRIDES_FILE = resolve(process.cwd(), 'data', 'chronicle-sessions-overrides.json')

class ChronicleSessionStore {
  private overrides: Map<string, ChronicleSession> = new Map()
  private initialized = false

  private ensureLoaded(): void {
    if (this.initialized) return
    this.initialized = true
    try {
      if (existsSync(OVERRIDES_FILE)) {
        const raw = readFileSync(OVERRIDES_FILE, 'utf-8')
        const parsed = JSON.parse(raw)
        if (Array.isArray(parsed)) {
          for (const s of parsed) {
            if (s && typeof s.id === 'string') {
              this.overrides.set(s.id, s)
            }
          }
        }
      }
    } catch (err) {
      console.warn('📖 Could not load chronicle session overrides file, starting with base sessions:', err)
    }
  }

  private persist(): void {
    try {
      const dir = dirname(OVERRIDES_FILE)
      if (!existsSync(dir)) mkdirSync(dir, { recursive: true })
      const arr = Array.from(this.overrides.values())
      writeFileSync(OVERRIDES_FILE, JSON.stringify(arr, null, 2), 'utf-8')
    } catch (err) {
      console.warn('📖 Chronicle session overrides persist skipped (read-only fs?):', err)
    }
  }

  getAllSessions(): ChronicleSession[] {
    this.ensureLoaded()
    const merged = new Map<string, ChronicleSession>()

    for (const base of CHRONICLE_SESSIONS) {
      merged.set(base.id, base)
    }
    for (const [id, override] of this.overrides.entries()) {
      merged.set(id, override)
    }

    return Array.from(merged.values()).sort((a, b) => {
      const na = a.number ?? 9999
      const nb = b.number ?? 9999
      return na - nb
    })
  }

  findBySessionNumber(sessionNumber: number): ChronicleSession | null {
    return this.getAllSessions().find(s => s.number === sessionNumber) || null
  }

  applySessionMail(payload: {
    subject?: string
    body: string
    imageUrlMap?: Record<string, string>
  }): { parsed: ParsedSessionMail; session: ChronicleSession; sessions: ChronicleSession[] } {
    this.ensureLoaded()
    const parsed = parseSessionMail({ subject: payload.subject, body: payload.body })
    const existing = this.findBySessionNumber(parsed.sessionNumber)

    const session = buildChronicleSessionFromMail(parsed, {
      imageUrlMap: payload.imageUrlMap || {},
      existingSession: parsed.action === 'modificar' ? existing : null
    })

    this.overrides.set(session.id, session)
    this.persist()

    return {
      parsed,
      session,
      sessions: this.getAllSessions()
    }
  }
}

export const chronicleSessionStore = new ChronicleSessionStore()
