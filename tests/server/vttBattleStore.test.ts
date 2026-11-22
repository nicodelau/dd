import { describe, it, expect, vi, beforeEach } from 'vitest'

vi.mock('~/server/utils/prisma', () => ({
  default: {
    battle_sessions: {
      findUnique: vi.fn().mockResolvedValue(null),
      upsert: vi.fn().mockResolvedValue({ id: 'battle_1' })
    },
    battle_participants: {
      deleteMany: vi.fn().mockResolvedValue({}),
      createMany: vi.fn().mockResolvedValue({})
    },
    vttScene: {
      findMany: vi.fn().mockResolvedValue([]),
      upsert: vi.fn().mockResolvedValue({}),
      updateMany: vi.fn().mockResolvedValue({}),
      delete: vi.fn().mockResolvedValue({})
    },
    roomHandout: {
      findMany: vi.fn().mockResolvedValue([]),
      create: vi.fn().mockResolvedValue({}),
      update: vi.fn().mockResolvedValue({}),
      updateMany: vi.fn().mockResolvedValue({}),
      delete: vi.fn().mockResolvedValue({})
    }
  }
}))

import { VttBattleStore } from '../../server/utils/vttBattleStore'
import { createConditionFromPreset } from '../../utils/combatEngine'

const rollVal = (n: number, sides: number) => (n - 0.5) / sides

describe('VttBattleStore — autonomous combat, AC hiding, undo & conditions', () => {
  let store: VttBattleStore

  beforeEach(() => {
    store = new VttBattleStore()
  })

  it('should allow player to roll own initiative, execute attack with auto-damage, hide enemy AC from player, and let DM undo', () => {
    store.startBattleSetup('R1', [
      {
        userId: 'p1',
        name: 'Olivar',
        hpCurrent: 35,
        hpMax: 35,
        armorClass: 17,
        initiative: 3
      }
    ])

    const goblin = store.addEnemy('R1', {
      name: 'Goblin Jefe',
      hpMax: 24,
      armorClass: 15,
      initiative: 2,
      isHiddenFromPlayers: false
    })

    store.startInitiativePhase('R1')

    // Player rolls OWN initiative
    const initRes = store.rollParticipantInitiative('R1', 'p1', 'Player', 'p1', () => rollVal(14, 20))
    expect(initRes.total).toBe(17)
    expect(initRes.allRolled).toBe(false)

    // Player CANNOT roll enemy initiative
    expect(() => store.rollParticipantInitiative('R1', 'p1', 'Player', goblin.id)).toThrow()

    // DM rolls enemy initiative -> auto transitions to combat phase!
    const dmInit = store.rollParticipantInitiative('R1', 'dm1', 'DM', goblin.id, () => rollVal(8, 20))
    expect(dmInit.allRolled).toBe(true)
    expect(store.getBattleState('R1')?.phase).toBe('combat')

    // Apply poisoned debuff on player -> disadvantage on attack!
    store.addCondition('R1', 'dm1', 'DM', 'p1', createConditionFromPreset('poisoned', { durationRounds: 1 }))

    // Player attacks goblin: 2d20 -> [19, 13] -> keeps 13 + 5 = 18 >= AC 15 (hit!) -> 1d8=6 + 3 = 9 damage
    let step = 0
    const seq = [rollVal(19, 20), rollVal(13, 20), rollVal(6, 8)]
    const atk = store.executeAttack(
      'R1',
      'p1',
      'Player',
      {
        attackerId: 'p1',
        attackerName: 'Olivar',
        attackName: 'Espada Larga',
        attackBonus: 5,
        damageFormula: '1d8+3',
        damageType: 'cortante',
        attackForm: 'melee',
        targetId: goblin.id
      },
      () => seq[step++]
    )

    expect(atk.resolution.effectiveRollMode).toBe('disadvantage')
    expect(atk.resolution.hitOutcome).toBe('hit')
    expect(atk.resolution.totalDamage).toBe(9)
    expect(goblin.hitPoints.current).toBe(15) // 24 - 9

    // Enemy AC is hidden in player broadcast but visible in DM broadcast
    expect(atk.diceRollEventForPlayers.combatContext?.targetAc).toBeNull()
    expect(atk.diceRollEventForPlayers.combatContext?.targetAcHidden).toBe(true)
    expect(atk.diceRollEventForDm.combatContext?.targetAc).toBe(15)

    // DM undoes the attack damage -> goblin HP restored to 24
    store.undoCombatLogEntry('R1', atk.logEntry.id)
    expect(goblin.hitPoints.current).toBe(24)

    // Player ends their own turn -> advances to Goblin
    const turn = store.advanceTurn('R1', 'p1', 'Player', 'next')
    expect(turn.currentParticipant.id).toBe(goblin.id)
  })

  it('should sanitize hidden enemies out of Player view while preserving them for DM', () => {
    store.startBattleSetup('R2', [
      { userId: 'p1', name: 'Velyra', hpCurrent: 28, hpMax: 28, armorClass: 14, initiative: 2 }
    ])
    store.addEnemy('R2', { name: 'Asesino Oculto', hpMax: 30, armorClass: 16, isHiddenFromPlayers: true })
    store.addEnemy('R2', { name: 'Guardia', hpMax: 20, armorClass: 15, isHiddenFromPlayers: false })

    const raw = store.getBattleState('R2')!
    const playerView = store.sanitizeBattleForRole(raw, 'Player')!
    const dmView = store.sanitizeBattleForRole(raw, 'DM')!

    expect(dmView.participants).toHaveLength(3)
    expect(playerView.participants).toHaveLength(2)
    expect(playerView.participants.some(p => p.name === 'Asesino Oculto')).toBe(false)
    // Enemy AC hidden for player
    const guardiaForPlayer = playerView.participants.find(p => p.name === 'Guardia')
    expect(guardiaForPlayer?.armorClass).toBe(0)
  })
})
