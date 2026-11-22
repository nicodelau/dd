import type { NitroApp } from 'nitropack'
import { Server as Engine } from 'engine.io'
import { Server } from 'socket.io'
import { defineEventHandler } from 'h3'
import { diceRoomStore } from '~/server/utils/diceRoomStore'
import { vttSceneStore } from '~/server/utils/vttSceneStore'
import {
  broadcastHandoutsToRoom,
  broadcastRoleAwareDiceRoll,
  broadcastRoomUsersToRoom,
  broadcastScenesToRoom,
  ensureRoomVttLoaded,
  sendInitialVttSnapshot,
  syncRoomPlayersToActiveScene
} from '~/server/utils/vttBroadcast'
import type { VttDiceRollEvent } from '~/types/vtt'

export default defineNitroPlugin((nitroApp: NitroApp) => {
  const engine = new Engine({
    transports: ['websocket', 'polling'],
    pingInterval: 10000,
    pingTimeout: 15000,
    maxHttpBufferSize: 5e6 // 5MB for rich VTT payloads
  })

  const io = new Server({
    cors: {
      origin: '*',
      methods: ['GET', 'POST']
    },
    maxHttpBufferSize: 5e6
  })

  io.bind(engine)

  // Register io instance in diceRoomStore
  diceRoomStore.setIO(io)

  io.on('connection', async (socket) => {
    const { userId, userName, role, roomCode } = socket.handshake.query as {
      userId?: string
      userName?: string
      role?: string
      roomCode?: string
    }

    if (!userId || !roomCode) {
      console.error('🔌 Socket connection rejected: missing userId or roomCode')
      socket.disconnect()
      return
    }

    const safeUserName = userName || 'Anonymous'
    const safeRole: 'DM' | 'Player' = role === 'DM' ? 'DM' : 'Player'
    const connectionId = socket.id

    console.log(`🔌 Socket connected: ${connectionId} for ${safeRole} ${safeUserName} (${userId}) in room ${roomCode}`)

    socket.join(`room:${roomCode}`)

    try {
      await diceRoomStore.addUser(userId, safeUserName, roomCode, safeRole)
    } catch (err) {
      // Auto-create in-memory room if room code was navigated directly without prior DB record
      console.warn(`🔌 Ensuring room ${roomCode} exists:`, err)
      try {
        await diceRoomStore.createRoom(roomCode, `Sala ${roomCode}`, userId)
        await diceRoomStore.addUser(userId, safeUserName, roomCode, safeRole)
      } catch (innerErr) {
        console.error('🔌 Failed to initialize room for socket:', innerErr)
        socket.disconnect()
        return
      }
    }

    diceRoomStore.addSocketConnection(connectionId, socket, userId, roomCode)

    // Ensure DB scenes/battle/music are loaded, then auto-place connected players on the active map
    await ensureRoomVttLoaded(roomCode)
    await syncRoomPlayersToActiveScene(roomCode)

    // Send full VTT arena snapshot (scenes with player tokens already placed, battle, music, handouts)
    await sendInitialVttSnapshot(socket, roomCode, userId, safeRole)

    // Broadcast updated map tokens + room roster (with online presence) to all participants
    broadcastScenesToRoom(roomCode)
    broadcastRoomUsersToRoom(roomCode)

    // ==========================================
    // Dice Rolls (with 3D/2D animation broadcast to ALL including sender)
    // ==========================================
    socket.on('dice:roll', async (data: any, ack?: (res: any) => void) => {
      try {
        const rollEvent: VttDiceRollEvent = {
          id: `roll_${Date.now()}_${Math.random().toString(36).slice(2, 9)}`,
          userName: data.userName || safeUserName,
          userId,
          timestamp: new Date().toISOString(),
          description: data.description || 'Tirada de dados',
          total: Number(data.total) || 0,
          details: data.details || [],
          diceRolled: data.diceRolled || [],
          diceResults: data.diceResults || [],
          animatedDice: data.animatedDice,
          diceSkin: data.diceSkin,
          modifier: Number(data.modifier) || 0,
          rollType: data.rollType || 'normal',
          isCritical: !!data.isCritical,
          criticalType: data.criticalType,
          isOwn: false,
          advantageSources: data.advantageSources,
          disadvantageSources: data.disadvantageSources,
          appliedConditions: data.appliedConditions,
          combatContext: data.combatContext
        }
        broadcastRoleAwareDiceRoll(roomCode, rollEvent, rollEvent)
        if (ack) ack({ success: true, roll: rollEvent })
      } catch (err: any) {
        console.error('Socket dice:roll error:', err)
        if (ack) ack({ success: false, error: err.message })
      }
    })

    socket.on('dice:clear_history', (_data: any, ack?: (res: any) => void) => {
      try {
        if (safeRole !== 'DM') {
          if (ack) ack({ success: false, error: 'Only DM can clear roll history' })
          return
        }
        diceRoomStore.clearRollHistory(roomCode)
        if (ack) ack({ success: true })
      } catch (err: any) {
        if (ack) ack({ success: false, error: err.message })
      }
    })

    socket.on('dice:request', (data: any) => {
      if (safeRole !== 'DM') return
      io.to(`room:${roomCode}`).emit('dice:request', {
        ...data,
        dmUserId: userId,
        dmName: safeUserName
      })
    })

    // ==========================================
    // Tactical Map Real-Time Events (Owlbear-Style)
    // ==========================================

    // Low-latency token drag preview (ephemeral broadcast to others)
    socket.on('vtt:token:drag', (data: { sceneId: string; tokenId: string; x: number; y: number }) => {
      if (!data?.tokenId) return
      const scene = vttSceneStore.getSceneById(roomCode, data.sceneId) || vttSceneStore.getActiveScene(roomCode)
      const tok = scene.tokens.find(t => t.id === data.tokenId)
      if (!tok) return
      if (safeRole !== 'DM' && tok.ownerUserId !== userId) return
      socket.to(`room:${roomCode}`).emit('vtt:token:drag', {
        sceneId: scene.id,
        tokenId: tok.id,
        x: Math.round(data.x),
        y: Math.round(data.y)
      })
    })

    // Authoritative token drop / move (persisted)
    socket.on('vtt:token:move', (data: { sceneId: string; tokenId: string; x: number; y: number }, ack?: (res: any) => void) => {
      try {
        const moved = vttSceneStore.moveToken(
          roomCode,
          data.sceneId,
          data.tokenId,
          data.x,
          data.y,
          userId,
          safeRole
        )
        if (!moved) {
          if (ack) ack({ success: false, error: 'Token not found' })
          return
        }
        broadcastScenesToRoom(roomCode)
        if (ack) ack({ success: true, token: moved })
      } catch (err: any) {
        if (ack) ack({ success: false, error: err.message })
      }
    })

    socket.on('vtt:token:add', (data: { sceneId: string; token: any }, ack?: (res: any) => void) => {
      try {
        if (safeRole !== 'DM') {
          if (ack) ack({ success: false, error: 'Only DM can add custom tokens' })
          return
        }
        const token = vttSceneStore.addToken(roomCode, data.sceneId, data.token)
        broadcastScenesToRoom(roomCode)
        if (ack) ack({ success: true, token })
      } catch (err: any) {
        if (ack) ack({ success: false, error: err.message })
      }
    })

    socket.on('vtt:token:update', (data: { sceneId: string; tokenId: string; patch: any }, ack?: (res: any) => void) => {
      try {
        if (safeRole !== 'DM') {
          if (ack) ack({ success: false, error: 'Only DM can update tokens' })
          return
        }
        const token = vttSceneStore.updateToken(roomCode, data.sceneId, data.tokenId, data.patch)
        broadcastScenesToRoom(roomCode)
        if (ack) ack({ success: true, token })
      } catch (err: any) {
        if (ack) ack({ success: false, error: err.message })
      }
    })

    socket.on('vtt:token:remove', (data: { sceneId: string; tokenId: string }, ack?: (res: any) => void) => {
      try {
        if (safeRole !== 'DM') {
          if (ack) ack({ success: false, error: 'Only DM can remove tokens' })
          return
        }
        vttSceneStore.removeToken(roomCode, data.sceneId, data.tokenId)
        broadcastScenesToRoom(roomCode)
        if (ack) ack({ success: true })
      } catch (err: any) {
        if (ack) ack({ success: false, error: err.message })
      }
    })

    // Fog of War (DM only)
    socket.on('vtt:fog:add', (data: { sceneId: string; shape: any }) => {
      if (safeRole !== 'DM') return
      vttSceneStore.addFogShape(roomCode, data.sceneId, data.shape)
      broadcastScenesToRoom(roomCode)
    })

    socket.on('vtt:fog:reset', (data: { sceneId: string; covered: boolean; enabled: boolean }) => {
      if (safeRole !== 'DM') return
      vttSceneStore.resetFog(roomCode, data.sceneId, Boolean(data.covered), data.enabled !== false)
      broadcastScenesToRoom(roomCode)
    })

    // Freehand drawings (all users can annotate tactics; DM can clear all)
    socket.on('vtt:drawing:add', (data: { sceneId: string; stroke: any }) => {
      vttSceneStore.addDrawing(roomCode, data.sceneId, {
        ...data.stroke,
        authorId: userId,
        authorName: safeUserName
      })
      broadcastScenesToRoom(roomCode)
    })

    socket.on('vtt:drawing:remove', (data: { sceneId: string; strokeId: string }) => {
      vttSceneStore.removeDrawing(roomCode, data.sceneId, data.strokeId)
      broadcastScenesToRoom(roomCode)
    })

    socket.on('vtt:drawing:clear', (data: { sceneId: string }) => {
      if (safeRole !== 'DM') return
      vttSceneStore.clearDrawings(roomCode, data.sceneId)
      broadcastScenesToRoom(roomCode)
    })

    // AoE Templates (Circle, Cone, Line, Square)
    socket.on('vtt:template:add', (data: { sceneId: string; template: any }) => {
      vttSceneStore.addTemplate(roomCode, data.sceneId, {
        ...data.template,
        authorId: userId
      })
      broadcastScenesToRoom(roomCode)
    })

    socket.on('vtt:template:remove', (data: { sceneId: string; templateId: string }) => {
      vttSceneStore.removeTemplate(roomCode, data.sceneId, data.templateId)
      broadcastScenesToRoom(roomCode)
    })

    socket.on('vtt:template:clear', (data: { sceneId: string }) => {
      vttSceneStore.clearTemplates(roomCode, data.sceneId)
      broadcastScenesToRoom(roomCode)
    })

    // Tactical Map Ping (everyone)
    socket.on('vtt:ping', (data: { x: number; y: number; color?: string }) => {
      io.to(`room:${roomCode}`).emit('vtt:ping', {
        id: `ping_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
        userId,
        userName: safeUserName,
        x: Math.round(data.x),
        y: Math.round(data.y),
        color: data.color || (safeRole === 'DM' ? '#f43f5e' : '#38bdf8'),
        createdAt: Date.now()
      })
    })

    // DM Handout Image Share & Hide (persisted)
    socket.on('dm:show_image', (data: { imageUrl: string; title?: string; caption?: string; handoutId?: string }) => {
      if (safeRole !== 'DM') return
      if (data.handoutId) {
        vttSceneStore.showHandout(roomCode, data.handoutId)
      } else if (data.imageUrl) {
        vttSceneStore.addHandout(roomCode, {
          title: data.title || data.caption || 'Imagen del DM',
          imageUrl: data.imageUrl,
          caption: data.caption || '',
          sharedBy: userId,
          isVisibleToAll: true
        })
      }
      broadcastHandoutsToRoom(roomCode)
    })

    socket.on('dm:hide_image', () => {
      if (safeRole !== 'DM') return
      vttSceneStore.hideActiveHandout(roomCode)
      broadcastHandoutsToRoom(roomCode)
    })

    // Player character identity sync -> keeps their tactical map token label & portrait up-to-date
    socket.on('vtt:player:set_character', async (data: { characterName?: string; avatar?: string }) => {
      if (safeRole !== 'Player') return
      const cleanName = data?.characterName?.trim()
      if (!cleanName) return
      vttSceneStore.setPlayerIdentity(roomCode, userId, {
        name: cleanName,
        avatar: data?.avatar || undefined
      })
      const activeScene = vttSceneStore.getActiveScene(roomCode)
      vttSceneStore.ensurePlayerTokensOnScene(roomCode, activeScene.id, [
        { userId, name: cleanName, avatar: data?.avatar || undefined }
      ])
      vttSceneStore.updatePlayerTokenIdentity(roomCode, userId, {
        name: cleanName,
        avatar: data?.avatar || undefined
      })
      broadcastScenesToRoom(roomCode)
      broadcastRoomUsersToRoom(roomCode)
    })

    socket.on('disconnect', (reason) => {
      console.log(`🔌 Socket disconnected: ${connectionId} (reason: ${reason})`)
      diceRoomStore.removeSocketConnection(connectionId, roomCode)
      broadcastRoomUsersToRoom(roomCode)
    })
  })

  nitroApp.router.use('/socket.io/', defineEventHandler({
    handler(event) {
      // @ts-expect-error engine.io internal type mismatch with h3 IncomingMessage
      engine.handleRequest(event.node.req, event.node.res)
      event._handled = true
    },
    websocket: {
      open(peer) {
        // @ts-expect-error private method and property
        engine.prepare(peer._internal.nodeReq)
        // @ts-expect-error private method and property
        engine.onWebSocket(peer._internal.nodeReq, peer._internal.nodeReq.socket, peer.websocket)
      }
    }
  }))

  nitroApp.hooks.hook('close', () => {
    io.close()
    console.log('🔌 Socket.IO server closed')
  })

  console.log('🔌 Socket.IO VTT plugin initialized')
})
