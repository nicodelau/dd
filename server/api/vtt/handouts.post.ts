import { resolveRoomActor, assertDmRole } from '~/server/utils/vttActor'
import { vttSceneStore } from '~/server/utils/vttSceneStore'
import { broadcastHandoutsToRoom } from '~/server/utils/vttBroadcast'

export default defineEventHandler(async (event) => {
  const body = await readBody(event)
  const { roomCode, action } = body || {}
  const actor = await resolveRoomActor(event, roomCode)

  switch (action) {
    case 'list': {
      return {
        success: true,
        handouts: vttSceneStore.getHandouts(roomCode),
        activeHandout: vttSceneStore.getActiveHandout(roomCode)
      }
    }

    case 'add': {
      assertDmRole(actor, 'compartir imagen')
      if (!body.imageUrl) {
        throw createError({ statusCode: 400, statusMessage: 'imageUrl is required' })
      }
      const handout = vttSceneStore.addHandout(roomCode, {
        title: body.title || 'Imagen de Escena',
        imageUrl: body.imageUrl,
        caption: body.caption || '',
        sharedBy: actor.userId,
        isVisibleToAll: body.showNow !== false
      })
      broadcastHandoutsToRoom(roomCode)
      return { success: true, handout }
    }

    case 'show': {
      assertDmRole(actor, 'proyectar imagen')
      const handout = vttSceneStore.showHandout(roomCode, body.handoutId)
      if (!handout) {
        throw createError({ statusCode: 404, statusMessage: 'Handout not found' })
      }
      broadcastHandoutsToRoom(roomCode)
      return { success: true, handout }
    }

    case 'hide': {
      assertDmRole(actor, 'ocultar imagen')
      vttSceneStore.hideActiveHandout(roomCode)
      broadcastHandoutsToRoom(roomCode)
      return { success: true }
    }

    case 'delete': {
      assertDmRole(actor, 'eliminar imagen')
      vttSceneStore.deleteHandout(roomCode, body.handoutId)
      broadcastHandoutsToRoom(roomCode)
      return { success: true }
    }

    default:
      throw createError({ statusCode: 400, statusMessage: `Unknown handout action: ${action}` })
  }
})
