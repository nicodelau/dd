import { resolveRoomActor, assertDmRole } from '~/server/utils/vttActor'
import { vttSceneStore } from '~/server/utils/vttSceneStore'
import { vttBattleStore } from '~/server/utils/vttBattleStore'
import {
  broadcastBattleStateToRoom,
  broadcastScenesToRoom,
  ensureRoomVttLoaded,
  syncRoomPlayersToActiveScene
} from '~/server/utils/vttBroadcast'
import { PILOTES_SCENARIOS } from '~/utils/pilotesScenarios'

export default defineEventHandler(async (event) => {
  const body = await readBody(event)
  const { roomCode, action } = body || {}
  const actor = await resolveRoomActor(event, roomCode)
  // Cargar escenas persistidas y registrar el roomId para persistir cambios,
  // aunque este request no haya pasado por la conexión Socket.IO (serverless).
  await ensureRoomVttLoaded(roomCode)

  switch (action) {
    case 'list': {
      const scenes = vttSceneStore.getScenes(roomCode)
      const activeScene = vttSceneStore.sanitizeSceneForRole(vttSceneStore.getActiveScene(roomCode), actor.role)
      return {
        success: true,
        scenes: scenes.map(s => ({
          id: s.id,
          name: s.name,
          mapImageUrl: s.mapImageUrl,
          isActive: s.isActive,
          tokenCount: s.tokens.length
        })),
        activeScene
      }
    }

    case 'create': {
      assertDmRole(actor, 'crear escena')
      const scene = vttSceneStore.createScene(roomCode, {
        name: body.name || 'Nueva Escena',
        mapImageUrl: body.mapImageUrl || null,
        mapWidth: Number(body.mapWidth) || 1920,
        mapHeight: Number(body.mapHeight) || 1280,
        grid: body.grid,
        fogEnabled: Boolean(body.fogEnabled),
        fogBaseCovered: Boolean(body.fogBaseCovered),
        activate: body.activate !== false
      })
      if (scene.isActive) {
        await syncRoomPlayersToActiveScene(roomCode)
      }
      broadcastScenesToRoom(roomCode)
      return { success: true, scene }
    }

    case 'update': {
      assertDmRole(actor, 'editar escena')
      const scene = vttSceneStore.updateScene(roomCode, body.sceneId, {
        name: body.name,
        mapImageUrl: body.mapImageUrl,
        mapWidth: body.mapWidth !== undefined ? Number(body.mapWidth) : undefined,
        mapHeight: body.mapHeight !== undefined ? Number(body.mapHeight) : undefined,
        grid: body.grid,
        fogEnabled: body.fogEnabled,
        fogBaseCovered: body.fogBaseCovered
      })
      if (!scene) {
        throw createError({ statusCode: 404, statusMessage: 'Scene not found' })
      }
      broadcastScenesToRoom(roomCode)
      return { success: true, scene }
    }

    case 'activate': {
      assertDmRole(actor, 'cambiar de escena')
      const scene = vttSceneStore.setActiveScene(roomCode, body.sceneId)
      if (!scene) {
        throw createError({ statusCode: 404, statusMessage: 'Scene not found' })
      }
      await syncRoomPlayersToActiveScene(roomCode)
      broadcastScenesToRoom(roomCode)
      return { success: true, scene }
    }

    case 'delete': {
      assertDmRole(actor, 'eliminar escena')
      vttSceneStore.deleteScene(roomCode, body.sceneId)
      broadcastScenesToRoom(roomCode)
      return { success: true }
    }

    case 'load_pilotes_pack': {
      assertDmRole(actor, 'cargar escenarios de Pilotes')
      const list = vttSceneStore.loadPilotesScenarioPack(roomCode, body.activateKey)
      await syncRoomPlayersToActiveScene(roomCode)
      broadcastScenesToRoom(roomCode)
      return { success: true, count: list.length }
    }

    case 'sync_players': {
      assertDmRole(actor, 'colocar jugadores en el mapa')
      await syncRoomPlayersToActiveScene(roomCode, {
        includeOffline: true,
        onlyUserId: body.userId || undefined
      })
      broadcastScenesToRoom(roomCode)
      return { success: true }
    }

    case 'spawn_scenario_encounter': {
      assertDmRole(actor, 'cargar encuentro de prueba')
      const active = vttSceneStore.getActiveScene(roomCode)
      const preset = PILOTES_SCENARIOS.find(
        p => p.name.toLowerCase() === active.name.toLowerCase() || p.mapImageUrl === active.mapImageUrl
      )
      if (!preset || preset.sampleEncounter.length === 0) {
        throw createError({ statusCode: 400, statusMessage: 'Esta escena no tiene un encuentro de prueba predefinido' })
      }
      const created = []
      for (const e of preset.sampleEncounter) {
        const enemy = vttBattleStore.addEnemy(roomCode, {
          name: e.name,
          hpMax: e.hpMax,
          armorClass: e.armorClass,
          initiative: e.initiative,
          tokenColor: e.tokenColor,
          tokenSize: e.tokenSize,
          isHiddenFromPlayers: Boolean(e.isHiddenFromPlayers),
          resistances: e.resistances || [],
          vulnerabilities: e.vulnerabilities || [],
          x: e.x,
          y: e.y
        })
        created.push(enemy)
      }
      broadcastBattleStateToRoom(roomCode)
      broadcastScenesToRoom(roomCode)
      return { success: true, spawned: created.length }
    }

    default:
      throw createError({ statusCode: 400, statusMessage: `Unknown scene action: ${action}` })
  }
})
