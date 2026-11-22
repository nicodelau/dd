import { resolveRoomActor, assertDmRole } from '~/server/utils/vttActor'
import { vttMusicStore } from '~/server/utils/vttMusicStore'
import { broadcastMusicStateToRoom } from '~/server/utils/vttBroadcast'

export default defineEventHandler(async (event) => {
  const body = await readBody(event)
  const { roomCode, type } = body || {}

  const actor = await resolveRoomActor(event, roomCode)
  assertDmRole(actor, 'controlar la música de la sala')

  const state = vttMusicStore.control(roomCode, body)
  broadcastMusicStateToRoom(roomCode)

  return {
    success: true,
    type,
    musicState: state
  }
})
