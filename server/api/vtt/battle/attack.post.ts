import { resolveRoomActor } from '~/server/utils/vttActor'
import { vttBattleStore } from '~/server/utils/vttBattleStore'
import {
  broadcastBattleStateToRoom,
  broadcastRoleAwareDiceRoll
} from '~/server/utils/vttBroadcast'
import prisma from '~/server/utils/prisma'
import type { ModifierEdge } from '~/types/modifiers'

export default defineEventHandler(async (event) => {
  const body = await readBody(event)
  const { roomCode } = body || {}

  const actor = await resolveRoomActor(event, roomCode)

  // Load real character modifierGraph & equipped inventory from DB if characterId is provided
  let characterModifiers: ModifierEdge[] = Array.isArray(body.characterModifiers) ? body.characterModifiers : []
  let equippedItemIds: string[] = Array.isArray(body.equippedItemIds) ? body.equippedItemIds : []

  if (body.characterId && characterModifiers.length === 0) {
    try {
      const char = await prisma.character.findUnique({
        where: { id: body.characterId },
        include: { inventory: true }
      })
      if (char) {
        if (char.notes) {
          try {
            const parsedNotes = typeof char.notes === 'string' ? JSON.parse(char.notes) : char.notes
            if (Array.isArray(parsedNotes?.modifierGraph?.modifiers)) {
              characterModifiers = parsedNotes.modifierGraph.modifiers
            }
          } catch {
            // Non-JSON character notes
          }
        }
        equippedItemIds = (char.inventory || [])
          .filter(item => item.equipped)
          .flatMap(item => [item.id, item.name])
      }
    } catch {
      // Fallback to client-supplied modifiers if DB unreachable
    }
  }

  const result = vttBattleStore.executeAttack(roomCode, actor.userId, actor.role, {
    attackerId: body.attackerId || actor.userId,
    attackerName: body.attackerName || actor.userName,
    attackName: body.attackName || 'Ataque',
    attackBonus: body.attackBonus !== undefined ? Number(body.attackBonus) : 0,
    damageFormula: body.damageFormula || '',
    damageType: body.damageType || 'cortante',
    attackCategory: body.attackCategory || 'arma',
    attackForm: body.attackForm || 'melee',
    attackType: body.attackType || 'attack',
    autoHit: Boolean(body.autoHit),
    characterModifiers,
    equippedItemIds,
    manualRollMode: body.manualRollMode || 'normal',
    extraAttackMod: Number(body.extraAttackMod) || 0,
    extraDamageMod: Number(body.extraDamageMod) || 0,
    targetId: body.targetId || null,
    applyDamageAutomatically: body.applyDamageAutomatically !== false
  })

  // Persist HP change back to DB if a player character took damage
  if (result.targetParticipant?.characterId) {
    prisma.character.update({
      where: { id: result.targetParticipant.characterId },
      data: {
        hitPoints: result.targetParticipant.hitPoints.current,
        tempHitPoints: result.targetParticipant.hitPoints.temp || 0
      }
    }).catch(() => {})
  }

  if (body.diceSkin) {
    result.diceRollEventForDm.diceSkin = body.diceSkin
    result.diceRollEventForPlayers.diceSkin = body.diceSkin
  }

  // Broadcast dice animation & role-sanitized combat result to ALL users in room
  broadcastRoleAwareDiceRoll(roomCode, result.diceRollEventForDm, result.diceRollEventForPlayers)
  broadcastBattleStateToRoom(roomCode)

  return {
    success: true,
    roll: actor.role === 'DM' ? result.diceRollEventForDm : result.diceRollEventForPlayers,
    logEntry: result.logEntry
  }
})
