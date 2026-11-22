import {
  CHRONICLE_ENTITIES,
  CHRONICLE_PLACES,
  CHRONICLE_SESSIONS
} from '~/data/pilotesChronicle'
import type { ChronicleEntity, EntityRoleGroup } from '~/types/chronicle'

export function findChronicleEntityById(id: string): ChronicleEntity | undefined {
  return CHRONICLE_ENTITIES.find(e => e.id === id)
}

export function getPartyMembers(): ChronicleEntity[] {
  return CHRONICLE_ENTITIES.filter(e => e.isPartyMember)
}

export function getAtlasEntities(groupFilter: EntityRoleGroup | 'all' = 'all', query: string = ''): ChronicleEntity[] {
  const q = query.trim().toLowerCase()
  return CHRONICLE_ENTITIES.filter(entity => {
    if (groupFilter !== 'all' && entity.group !== groupFilter) return false
    if (!q) return true
    return (
      entity.name.toLowerCase().includes(q) ||
      (entity.alias?.toLowerCase().includes(q) ?? false) ||
      entity.title.toLowerCase().includes(q) ||
      entity.shortSummary.toLowerCase().includes(q)
    )
  })
}

export function getRelatedEntities(entity: ChronicleEntity): Array<{ label: string; target: ChronicleEntity }> {
  const resolved: Array<{ label: string; target: ChronicleEntity }> = []
  for (const rel of entity.relations) {
    const target = findChronicleEntityById(rel.targetId)
    if (target) {
      resolved.push({ label: rel.label, target })
    }
  }
  return resolved
}

export function matchPlayableCharacterId(
  entity: ChronicleEntity,
  playableCharacters: Array<{ id: string; characterName?: string; name?: string }>
): string | null {
  if (!entity.characterSheetMatch || !playableCharacters.length) return null
  const needle = entity.characterSheetMatch.toLowerCase()
  const found = playableCharacters.find(c => {
    const cname = (c.characterName || c.name || '').toLowerCase()
    return cname.includes(needle)
  })
  return found?.id || null
}

export interface HorizontalScrollCenterInput {
  currentScrollLeft: number
  containerLeft: number
  containerWidth: number
  containerScrollWidth: number
  itemLeft: number
  itemWidth: number
}

/**
 * Computes the clamped horizontal `scrollLeft` needed to center an active pill
 * inside a horizontally scrollable strip without disturbing vertical page scroll.
 * Returns `null` when the strip does not overflow horizontally.
 */
export function computeCenteredHorizontalScrollLeft(
  input: HorizontalScrollCenterInput
): number | null {
  const maxScrollLeft = input.containerScrollWidth - input.containerWidth
  if (maxScrollLeft <= 0) return null

  const itemCenterRelativeToContainer = (input.itemLeft - input.containerLeft) + (input.itemWidth / 2)
  const desired = input.currentScrollLeft + itemCenterRelativeToContainer - (input.containerWidth / 2)
  return Math.max(0, Math.min(maxScrollLeft, Math.round(desired)))
}

/**
 * Validates referential integrity across all chronicle entities, sessions, beats, and places.
 */
export function validateChronicleIntegrity(): { valid: boolean; errors: string[] } {
  const errors: string[] = []
  const entityIds = new Set(CHRONICLE_ENTITIES.map(e => e.id))

  for (const entity of CHRONICLE_ENTITIES) {
    for (const rel of entity.relations) {
      if (!entityIds.has(rel.targetId)) {
        errors.push(`Entity "${entity.id}" references missing target "${rel.targetId}"`)
      }
    }
  }

  for (const session of CHRONICLE_SESSIONS) {
    if (session.beats.length === 0) {
      errors.push(`Session "${session.id}" has no beats`)
    }
    for (const beat of session.beats) {
      for (const fid of beat.featuredEntityIds) {
        if (!entityIds.has(fid)) {
          errors.push(`Beat "${beat.id}" references missing entity "${fid}"`)
        }
      }
    }
  }

  for (const place of CHRONICLE_PLACES) {
    for (const rid of place.relatedEntityIds) {
      if (!entityIds.has(rid)) {
        errors.push(`Place "${place.id}" references missing entity "${rid}"`)
      }
    }
  }

  return { valid: errors.length === 0, errors }
}
