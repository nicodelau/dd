import { resolveRoomActor, assertDmRole } from '~/server/utils/vttActor'
import { diceRoomStore } from '~/server/utils/diceRoomStore'
import { vttBattleStore } from '~/server/utils/vttBattleStore'
import {
  broadcastBattleStateToRoom,
  broadcastRoleAwareDiceRoll,
  broadcastScenesToRoom
} from '~/server/utils/vttBroadcast'
import { createConditionFromPreset } from '~/utils/combatEngine'
import prisma from '~/server/utils/prisma'
import type { ConditionId } from '~/types/vtt'

async function loadCharacterSummaryForUser(userId: string, characterId?: string) {
  try {
    const char = characterId
      ? await prisma.character.findUnique({ where: { id: characterId } })
      : await prisma.character.findFirst({ where: { userId }, orderBy: { updatedAt: 'desc' } })

    if (!char) return null
    return {
      characterId: char.id,
      name: char.name,
      avatar: char.avatar || undefined,
      hpCurrent: char.hitPoints,
      hpMax: Math.max(1, char.maxHitPoints || 10),
      tempHp: char.tempHitPoints || 0,
      armorClass: char.armorClass || 10,
      initiative: char.initiative || Math.floor(((char.dexterity || 10) - 10) / 2),
      speed: char.speed || 30,
      stamina: { current: char.stamina ?? 100, max: char.maxStamina ?? 100 }
    }
  } catch {
    return null
  }
}

export default defineEventHandler(async (event) => {
  const body = await readBody(event)
  const { roomCode, action } = body || {}

  const actor = await resolveRoomActor(event, roomCode)
  const room = diceRoomStore.getRoom(roomCode)!

  switch (action) {
    case 'start_setup': {
      assertDmRole(actor, 'iniciar combate')
      const players: any[] = []
      for (const [uid, u] of room.users.entries()) {
        if (u.role === 'Player') {
          const charSummary = await loadCharacterSummaryForUser(uid)
          players.push({
            userId: uid,
            name: charSummary?.name || u.name,
            characterId: charSummary?.characterId,
            avatar: charSummary?.avatar,
            hpCurrent: charSummary?.hpCurrent ?? u.stats?.hitPoints?.current ?? 20,
            hpMax: charSummary?.hpMax ?? u.stats?.hitPoints?.max ?? 20,
            tempHp: charSummary?.tempHp ?? 0,
            armorClass: charSummary?.armorClass ?? u.stats?.armorClass ?? 12,
            initiative: charSummary?.initiative ?? u.stats?.initiative ?? 0,
            speed: charSummary?.speed ?? u.stats?.speed ?? 30,
            stamina: charSummary?.stamina
          })
        }
      }

      const state = vttBattleStore.startBattleSetup(roomCode, players)
      broadcastBattleStateToRoom(roomCode)
      broadcastScenesToRoom(roomCode)
      return { success: true, battleState: state }
    }

    case 'add_player': {
      const targetUserId = body.userId || actor.userId
      if (actor.role !== 'DM' && targetUserId !== actor.userId) {
        throw createError({ statusCode: 403, statusMessage: 'No podés agregar otro jugador al combate' })
      }
      const roomUser = room.users.get(targetUserId)
      const charSummary = await loadCharacterSummaryForUser(targetUserId, body.characterId)

      const participant = vttBattleStore.addPlayerParticipant(roomCode, {
        userId: targetUserId,
        name: body.name || charSummary?.name || roomUser?.name || actor.userName,
        characterId: body.characterId || charSummary?.characterId,
        avatar: body.avatar || charSummary?.avatar,
        hpCurrent: body.hpCurrent ?? charSummary?.hpCurrent ?? roomUser?.stats?.hitPoints?.current ?? 20,
        hpMax: body.hpMax ?? charSummary?.hpMax ?? roomUser?.stats?.hitPoints?.max ?? 20,
        tempHp: body.tempHp ?? charSummary?.tempHp ?? 0,
        armorClass: body.armorClass ?? charSummary?.armorClass ?? roomUser?.stats?.armorClass ?? 12,
        initiative: body.initiative ?? charSummary?.initiative ?? roomUser?.stats?.initiative ?? 0,
        speed: body.speed ?? charSummary?.speed ?? 30,
        stamina: charSummary?.stamina
      })
      broadcastBattleStateToRoom(roomCode)
      broadcastScenesToRoom(roomCode)
      return { success: true, participant }
    }

    case 'add_enemy': {
      assertDmRole(actor, 'agregar enemigo')
      const count = Math.max(1, Math.min(10, Number(body.count) || 1))
      const created = []
      for (let i = 0; i < count; i++) {
        const suffix = count > 1 ? ` #${i + 1}` : ''
        const enemy = vttBattleStore.addEnemy(roomCode, {
          name: `${body.name || 'Enemigo'}${suffix}`,
          hpMax: Number(body.hpMax) || 15,
          armorClass: Number(body.armorClass) || 12,
          initiative: Number(body.initiative) || 0,
          avatar: body.avatar,
          tokenColor: body.tokenColor,
          tokenSize: Number(body.tokenSize) || 1,
          isHiddenFromPlayers: Boolean(body.isHiddenFromPlayers),
          resistances: Array.isArray(body.resistances) ? body.resistances : [],
          vulnerabilities: Array.isArray(body.vulnerabilities) ? body.vulnerabilities : [],
          immunities: Array.isArray(body.immunities) ? body.immunities : []
        })
        created.push(enemy)
      }
      broadcastBattleStateToRoom(roomCode)
      broadcastScenesToRoom(roomCode)
      return { success: true, enemies: created }
    }

    case 'remove_participant': {
      assertDmRole(actor, 'eliminar participante')
      vttBattleStore.removeParticipant(roomCode, body.participantId)
      broadcastBattleStateToRoom(roomCode)
      broadcastScenesToRoom(roomCode)
      return { success: true }
    }

    case 'toggle_hidden': {
      assertDmRole(actor, 'ocultar/revelar enemigo')
      const participant = vttBattleStore.toggleEnemyHidden(roomCode, body.participantId, Boolean(body.hidden))
      broadcastBattleStateToRoom(roomCode)
      broadcastScenesToRoom(roomCode)
      return { success: true, participant }
    }

    case 'start_initiative': {
      assertDmRole(actor, 'iniciar fase de iniciativa')
      const state = vttBattleStore.startInitiativePhase(roomCode)
      broadcastBattleStateToRoom(roomCode)
      return { success: true, battleState: state }
    }

    case 'roll_initiative': {
      // Autonomous! Players can roll their own initiative; DM can roll for anyone.
      const res = vttBattleStore.rollParticipantInitiative(
        roomCode,
        actor.userId,
        actor.role,
        body.participantId || actor.userId
      )
      broadcastRoleAwareDiceRoll(roomCode, res.diceRollEvent, res.diceRollEvent)
      broadcastBattleStateToRoom(roomCode)
      return { success: true, total: res.total, d20: res.d20, allRolled: res.allRolled }
    }

    case 'roll_all_initiative': {
      assertDmRole(actor, 'tirar iniciativa para todos')
      const state = vttBattleStore.rollAllRemainingInitiative(roomCode, actor.userId)
      broadcastBattleStateToRoom(roomCode)
      return { success: true, battleState: state }
    }

    case 'start_combat': {
      assertDmRole(actor, 'iniciar combate')
      const state = vttBattleStore.startCombatPhase(roomCode)
      broadcastBattleStateToRoom(roomCode)
      return { success: true, battleState: state }
    }

    case 'next_turn':
    case 'prev_turn': {
      const dir = action === 'prev_turn' ? 'prev' : 'next'
      const res = vttBattleStore.advanceTurn(roomCode, actor.userId, actor.role, dir)
      broadcastBattleStateToRoom(roomCode)
      return {
        success: true,
        currentParticipant: res.currentParticipant,
        round: res.state.round,
        expiredConditions: res.expiredConditions
      }
    }

    case 'adjust_hp': {
      const res = vttBattleStore.adjustParticipantHp(
        roomCode,
        actor.userId,
        actor.role,
        body.targetId,
        {
          damage: body.damage !== undefined ? Number(body.damage) : undefined,
          healing: body.healing !== undefined ? Number(body.healing) : undefined,
          tempHp: body.tempHp !== undefined ? Number(body.tempHp) : undefined,
          reason: body.reason
        }
      )

      // Persist HP change back to Character sheet in DB if player character
      if (res.participant.characterId) {
        prisma.character.update({
          where: { id: res.participant.characterId },
          data: {
            hitPoints: res.participant.hitPoints.current,
            tempHitPoints: res.participant.hitPoints.temp || 0
          }
        }).catch(() => {})
      }

      broadcastBattleStateToRoom(roomCode)
      return { success: true, participant: res.participant, logEntry: res.logEntry }
    }

    case 'add_condition': {
      const condition = body.condition?.id
        ? body.condition
        : createConditionFromPreset((body.conditionId || 'custom') as ConditionId, {
            name: body.name,
            kind: body.kind,
            durationRounds: body.durationRounds ? Number(body.durationRounds) : null,
            notes: body.notes,
            attackRollMod: body.attackRollMod ? Number(body.attackRollMod) : undefined,
            attackRollDice: body.attackRollDice || undefined,
            damageBonus: body.damageBonus ? Number(body.damageBonus) : undefined,
            damageDice: body.damageDice || undefined,
            damageType: body.damageType || undefined,
            rollModeEffect: body.rollModeEffect || undefined,
            grantsIncomingMode: body.grantsIncomingMode || undefined,
            acBonus: body.acBonus ? Number(body.acBonus) : undefined
          })

      const participant = vttBattleStore.addCondition(
        roomCode,
        actor.userId,
        actor.role,
        body.targetId,
        condition
      )
      broadcastBattleStateToRoom(roomCode)
      return { success: true, participant }
    }

    case 'remove_condition': {
      const participant = vttBattleStore.removeCondition(
        roomCode,
        actor.userId,
        actor.role,
        body.targetId,
        body.conditionId
      )
      broadcastBattleStateToRoom(roomCode)
      return { success: true, participant }
    }

    case 'undo': {
      assertDmRole(actor, 'deshacer daño')
      const res = vttBattleStore.undoCombatLogEntry(roomCode, body.entryId)
      if (res.target.characterId) {
        prisma.character.update({
          where: { id: res.target.characterId },
          data: {
            hitPoints: res.target.hitPoints.current,
            tempHitPoints: res.target.hitPoints.temp || 0
          }
        }).catch(() => {})
      }
      broadcastBattleStateToRoom(roomCode)
      return { success: true, target: res.target, entry: res.entry }
    }

    case 'settings': {
      assertDmRole(actor, 'configurar visibilidad de combate')
      const state = vttBattleStore.updateSettings(roomCode, {
        hideEnemyAc: body.hideEnemyAc,
        hideEnemyHpNumbers: body.hideEnemyHpNumbers
      })
      broadcastBattleStateToRoom(roomCode)
      return { success: true, battleState: state }
    }

    case 'end_battle': {
      assertDmRole(actor, 'finalizar combate')
      const state = vttBattleStore.endBattle(roomCode)
      broadcastBattleStateToRoom(roomCode)
      return { success: true, battleState: state }
    }

    default:
      throw createError({ statusCode: 400, statusMessage: `Unknown battle action: ${action}` })
  }
})
