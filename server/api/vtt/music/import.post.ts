import { resolveRoomActor, assertDmRole } from '~/server/utils/vttActor'
import { vttMusicStore } from '~/server/utils/vttMusicStore'
import { broadcastMusicStateToRoom } from '~/server/utils/vttBroadcast'

export default defineEventHandler(async (event) => {
  const body = await readBody(event)
  const { roomCode, url, replaceQueue, playImmediately, customTitle } = body || {}

  const actor = await resolveRoomActor(event, roomCode)
  assertDmRole(actor, 'importar música de YouTube')

  if (!url || typeof url !== 'string') {
    throw createError({ statusCode: 400, statusMessage: 'YouTube URL is required' })
  }

  try {
    const res = await vttMusicStore.importYouTubeUrl(roomCode, url, actor.userId, {
      replaceQueue: Boolean(replaceQueue),
      playImmediately: playImmediately !== false,
      customTitle: typeof customTitle === 'string' ? customTitle : undefined
    })

    broadcastMusicStateToRoom(roomCode)
    return {
      success: true,
      addedCount: res.addedTracks.length,
      importedMode: res.importedMode,
      musicState: res.state
    }
  } catch (err: any) {
    throw createError({
      statusCode: 400,
      statusMessage: err?.message || 'Error importando URL de YouTube'
    })
  }
})
