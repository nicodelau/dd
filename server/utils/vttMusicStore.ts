import prisma from '~/server/utils/prisma'
import { extractYouTubeIds, parsePlaylistTracksFromHtml, computeSyncedPlaybackSeconds } from '~/utils/youtubeUrl'
import type { SyncMusicState, SyncMusicTrack } from '~/types/vtt'

const DEFAULT_PRESET_TRACKS: SyncMusicTrack[] = [
  {
    id: 'preset_lobby',
    videoId: 'ddMSMwKQkKI',
    title: 'D&D Taberna / Lobby Ambience',
    artist: 'Ambient Preset',
    url: 'https://www.youtube.com/watch?v=ddMSMwKQkKI',
    thumbnail: 'https://img.youtube.com/vi/ddMSMwKQkKI/hqdefault.jpg',
    category: 'lobby'
  },
  {
    id: 'preset_tense',
    videoId: 'fv_7EurNAss',
    title: 'D&D Tensión / Dungeon',
    artist: 'Ambient Preset',
    url: 'https://www.youtube.com/watch?v=fv_7EurNAss',
    thumbnail: 'https://img.youtube.com/vi/fv_7EurNAss/hqdefault.jpg',
    category: 'tense'
  },
  {
    id: 'preset_battle',
    videoId: 't3B802PIuB0',
    title: 'D&D Combate Épico',
    artist: 'Ambient Preset',
    url: 'https://www.youtube.com/watch?v=t3B802PIuB0',
    thumbnail: 'https://img.youtube.com/vi/t3B802PIuB0/hqdefault.jpg',
    category: 'battle'
  }
]

export class VttMusicStore {
  private statesByRoom: Map<string, SyncMusicState> = new Map()
  private roomDbIds: Map<string, string> = new Map()
  private loadedRooms: Set<string> = new Set()

  registerRoomDbId(roomCode: string, dbRoomId: string): void {
    this.roomDbIds.set(roomCode, dbRoomId)
  }

  async ensureLoadedFromDb(roomCode: string, dbRoomId?: string): Promise<SyncMusicState> {
    if (dbRoomId) this.roomDbIds.set(roomCode, dbRoomId)
    if (this.loadedRooms.has(roomCode)) {
      return this.getState(roomCode)
    }
    this.loadedRooms.add(roomCode)

    const resolvedId = dbRoomId || this.roomDbIds.get(roomCode)
    if (!resolvedId) return this.getState(roomCode)

    try {
      const dbRoom = await (prisma as any).diceRoom?.findUnique({
        where: { id: resolvedId },
        include: { music_tracks: { orderBy: { addedAt: 'asc' } } }
      })

      if (dbRoom) {
        const ms = (dbRoom.musicState || {}) as any
        const tracks: SyncMusicTrack[] = (dbRoom.music_tracks || []).map((t: any) => ({
          id: t.id,
          videoId: t.videoId || extractYouTubeIds(t.url).videoId || undefined,
          playlistId: t.playlistId || extractYouTubeIds(t.url).playlistId || undefined,
          title: t.title,
          artist: t.artist || undefined,
          url: t.url,
          thumbnail: t.thumbnail || undefined,
          duration: t.duration || undefined,
          category: (t.category || 'custom') as SyncMusicTrack['category'],
          isSoundEffect: Boolean(t.isSoundEffect),
          addedBy: t.addedBy
        }))

        const playlist = tracks.length > 0 ? tracks : [...DEFAULT_PRESET_TRACKS]
        const currentTrackIndex = Math.max(0, Math.min(ms.currentTrackIndex || 0, playlist.length - 1))

        this.statesByRoom.set(roomCode, {
          isPlaying: Boolean(ms.isPlaying),
          currentTrackIndex,
          currentTrack: playlist[currentTrackIndex] || null,
          activePlaylistId: ms.activePlaylistId || null,
          volume: typeof ms.volume === 'number' ? ms.volume : 55,
          basePosition: Number(ms.basePosition) || 0,
          startedAt: ms.startedAt || null,
          loop: ms.loop !== false,
          shuffle: Boolean(ms.shuffle),
          playlist,
          lastUpdated: new Date().toISOString()
        })
      }
    } catch (err) {
      console.warn(`🎵 Could not load music state from DB for room ${roomCode}:`, err)
    }

    return this.getState(roomCode)
  }

  getState(roomCode: string): SyncMusicState {
    let state = this.statesByRoom.get(roomCode)
    if (!state) {
      state = {
        isPlaying: false,
        currentTrackIndex: 0,
        currentTrack: DEFAULT_PRESET_TRACKS[0],
        activePlaylistId: null,
        volume: 55,
        basePosition: 0,
        startedAt: null,
        loop: true,
        shuffle: false,
        playlist: [...DEFAULT_PRESET_TRACKS],
        lastUpdated: new Date().toISOString()
      }
      this.statesByRoom.set(roomCode, state)
    }
    return state
  }

  /**
   * Imports a YouTube playlist URL OR single video URL without needing a YouTube Data API key:
   * - For playlists: fetches public YouTube playlist page & extracts all videos via `ytInitialData`,
   *   falling back to a native YouTube IFrame `playlistId` track if scraping is unavailable.
   * - For single videos: fetches title/author/thumbnail via YouTube oEmbed API.
   */
  async importYouTubeUrl(
    roomCode: string,
    rawUrl: string,
    addedBy: string,
    options: { replaceQueue?: boolean; playImmediately?: boolean; customTitle?: string } = {}
  ): Promise<{ addedTracks: SyncMusicTrack[]; state: SyncMusicState; importedMode: 'playlist_tracks' | 'native_playlist' | 'single_video' }> {
    const { videoId, playlistId } = extractYouTubeIds(rawUrl)
    if (!videoId && !playlistId) {
      throw new Error('URL de YouTube no válida. Pegá un link de video o de playlist de YouTube.')
    }

    const state = this.getState(roomCode)
    let addedTracks: SyncMusicTrack[] = []
    let importedMode: 'playlist_tracks' | 'native_playlist' | 'single_video' = 'single_video'

    if (playlistId) {
      // Try fetching playlist HTML to import full individual track list
      try {
        const controller = new AbortController()
        const timer = setTimeout(() => controller.abort(), 7000)
        const res = await fetch(`https://www.youtube.com/playlist?list=${playlistId}`, {
          signal: controller.signal,
          headers: {
            'User-Agent': 'Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/126.0.0.0 Safari/537.36',
            'Accept-Language': 'es-ES,es;q=0.9,en;q=0.8'
          }
        })
        clearTimeout(timer)
        if (res.ok) {
          const html = await res.text()
          const parsed = parsePlaylistTracksFromHtml(html, playlistId, 80)
          if (parsed.length > 0) {
            addedTracks = parsed.map((t, idx) => ({
              ...t,
              id: `trk_${Date.now()}_${idx}_${Math.random().toString(36).slice(2, 6)}`,
              addedBy
            }))
            importedMode = 'playlist_tracks'
          }
        }
      } catch (err) {
        console.warn('🎵 Playlist HTML fetch failed, using native YouTube IFrame playlist fallback:', err)
      }

      // Fallback: native YT IFrame playlist entry (always works directly in browser!)
      if (addedTracks.length === 0) {
        const oembedMeta = await this.fetchOEmbed(rawUrl)
        addedTracks = [{
          id: `pl_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`,
          videoId: videoId || undefined,
          playlistId,
          title: options.customTitle || oembedMeta?.title || `Playlist de YouTube`,
          artist: oembedMeta?.author_name || 'YouTube Playlist',
          url: `https://www.youtube.com/playlist?list=${playlistId}`,
          thumbnail: oembedMeta?.thumbnail_url || (videoId ? `https://img.youtube.com/vi/${videoId}/hqdefault.jpg` : undefined),
          category: 'custom',
          addedBy
        }]
        importedMode = 'native_playlist'
      }
    } else if (videoId) {
      const oembedMeta = await this.fetchOEmbed(`https://www.youtube.com/watch?v=${videoId}`)
      addedTracks = [{
        id: `vid_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`,
        videoId,
        title: options.customTitle || oembedMeta?.title || `Track de YouTube (${videoId})`,
        artist: oembedMeta?.author_name || 'YouTube',
        url: `https://www.youtube.com/watch?v=${videoId}`,
        thumbnail: oembedMeta?.thumbnail_url || `https://img.youtube.com/vi/${videoId}/hqdefault.jpg`,
        category: 'custom',
        addedBy
      }]
      importedMode = 'single_video'
    }

    const startIndex = options.replaceQueue ? 0 : state.playlist.length
    if (options.replaceQueue) {
      state.playlist = [...addedTracks]
    } else {
      state.playlist.push(...addedTracks)
    }

    if (options.playImmediately && addedTracks.length > 0) {
      state.currentTrackIndex = startIndex
      state.currentTrack = state.playlist[startIndex] || addedTracks[0]
      state.activePlaylistId = state.currentTrack?.playlistId || null
      state.isPlaying = true
      state.basePosition = 0
      state.startedAt = Date.now()
    } else if (!state.currentTrack && state.playlist.length > 0) {
      state.currentTrackIndex = 0
      state.currentTrack = state.playlist[0]
    }

    state.lastUpdated = new Date().toISOString()
    this.persistState(roomCode, state, addedTracks, Boolean(options.replaceQueue))
    return { addedTracks, state, importedMode }
  }

  control(
    roomCode: string,
    action:
      | { type: 'playTrack'; trackId?: string; index?: number }
      | { type: 'pause' }
      | { type: 'resume' }
      | { type: 'stop' }
      | { type: 'next' }
      | { type: 'prev' }
      | { type: 'seek'; position: number }
      | { type: 'volume'; volume: number }
      | { type: 'toggleLoop' }
      | { type: 'toggleShuffle' }
      | { type: 'removeTrack'; trackId: string }
      | { type: 'clear' }
      | { type: 'playCategory'; category: 'lobby' | 'battle' | 'tense' }
  ): SyncMusicState {
    const state = this.getState(roomCode)
    const now = Date.now()

    switch (action.type) {
      case 'playTrack': {
        let idx = action.index ?? -1
        if (action.trackId) {
          idx = state.playlist.findIndex(t => t.id === action.trackId)
        }
        if (idx < 0 || idx >= state.playlist.length) {
          throw new Error('Track not found in playlist')
        }
        state.currentTrackIndex = idx
        state.currentTrack = state.playlist[idx]
        state.activePlaylistId = state.currentTrack.playlistId || null
        state.isPlaying = true
        state.basePosition = 0
        state.startedAt = now
        break
      }

      case 'pause': {
        if (state.isPlaying) {
          state.basePosition = computeSyncedPlaybackSeconds(true, state.basePosition, state.startedAt, now)
        }
        state.isPlaying = false
        state.startedAt = null
        break
      }

      case 'resume': {
        if (!state.currentTrack && state.playlist.length > 0) {
          state.currentTrackIndex = 0
          state.currentTrack = state.playlist[0]
        }
        if (state.currentTrack) {
          state.isPlaying = true
          state.startedAt = now
        }
        break
      }

      case 'stop': {
        state.isPlaying = false
        state.basePosition = 0
        state.startedAt = null
        break
      }

      case 'next': {
        if (state.playlist.length === 0) break
        let nextIdx: number
        if (state.shuffle && state.playlist.length > 1) {
          do {
            nextIdx = Math.floor(Math.random() * state.playlist.length)
          } while (nextIdx === state.currentTrackIndex)
        } else {
          nextIdx = (state.currentTrackIndex + 1) % state.playlist.length
        }
        state.currentTrackIndex = nextIdx
        state.currentTrack = state.playlist[nextIdx]
        state.activePlaylistId = state.currentTrack.playlistId || null
        state.isPlaying = true
        state.basePosition = 0
        state.startedAt = now
        break
      }

      case 'prev': {
        if (state.playlist.length === 0) break
        const prevIdx = (state.currentTrackIndex - 1 + state.playlist.length) % state.playlist.length
        state.currentTrackIndex = prevIdx
        state.currentTrack = state.playlist[prevIdx]
        state.activePlaylistId = state.currentTrack.playlistId || null
        state.isPlaying = true
        state.basePosition = 0
        state.startedAt = now
        break
      }

      case 'seek': {
        state.basePosition = Math.max(0, Number(action.position) || 0)
        state.startedAt = state.isPlaying ? now : null
        break
      }

      case 'volume': {
        state.volume = Math.max(0, Math.min(100, Math.round(action.volume)))
        break
      }

      case 'toggleLoop': {
        state.loop = !state.loop
        break
      }

      case 'toggleShuffle': {
        state.shuffle = !state.shuffle
        break
      }

      case 'removeTrack': {
        const idx = state.playlist.findIndex(t => t.id === action.trackId)
        if (idx !== -1) {
          const removingCurrent = state.currentTrack?.id === action.trackId
          state.playlist.splice(idx, 1)
          if (removingCurrent) {
            state.currentTrack = state.playlist[idx] || state.playlist[0] || null
            state.currentTrackIndex = state.currentTrack ? Math.min(idx, state.playlist.length - 1) : 0
            if (!state.currentTrack) {
              state.isPlaying = false
              state.startedAt = null
              state.basePosition = 0
            } else if (state.isPlaying) {
              state.basePosition = 0
              state.startedAt = now
            }
          } else if (idx < state.currentTrackIndex) {
            state.currentTrackIndex = Math.max(0, state.currentTrackIndex - 1)
          }
          ;(prisma as any).music_tracks?.delete({ where: { id: action.trackId } }).catch(() => {})
        }
        break
      }

      case 'clear': {
        state.playlist = []
        state.currentTrack = null
        state.currentTrackIndex = 0
        state.activePlaylistId = null
        state.isPlaying = false
        state.basePosition = 0
        state.startedAt = null
        const dbRoomId = this.roomDbIds.get(roomCode)
        if (dbRoomId) {
          ;(prisma as any).music_tracks?.deleteMany({ where: { roomId: dbRoomId } }).catch(() => {})
        }
        break
      }

      case 'playCategory': {
        const idx = state.playlist.findIndex(
          t => t.category === action.category || t.title.toLowerCase().includes(action.category)
        )
        if (idx !== -1) {
          state.currentTrackIndex = idx
          state.currentTrack = state.playlist[idx]
          state.activePlaylistId = state.currentTrack.playlistId || null
          state.isPlaying = true
          state.basePosition = 0
          state.startedAt = now
        }
        break
      }
    }

    state.lastUpdated = new Date().toISOString()
    this.persistState(roomCode, state, [], false)
    return state
  }

  private async fetchOEmbed(url: string): Promise<{ title?: string; author_name?: string; thumbnail_url?: string } | null> {
    try {
      const controller = new AbortController()
      const timer = setTimeout(() => controller.abort(), 3500)
      const res = await fetch(`https://www.youtube.com/oembed?url=${encodeURIComponent(url)}&format=json`, {
        signal: controller.signal
      })
      clearTimeout(timer)
      if (!res.ok) return null
      return await res.json()
    } catch {
      return null
    }
  }

  private persistState(
    roomCode: string,
    state: SyncMusicState,
    newlyAdded: SyncMusicTrack[],
    replaced: boolean
  ): void {
    const dbRoomId = this.roomDbIds.get(roomCode)
    if (!dbRoomId) return

    const save = async () => {
      await (prisma as any).diceRoom?.update({
        where: { id: dbRoomId },
        data: {
          musicState: {
            isPlaying: state.isPlaying,
            currentTrackIndex: state.currentTrackIndex,
            currentTrackId: state.currentTrack?.id || null,
            activePlaylistId: state.activePlaylistId || null,
            volume: state.volume,
            basePosition: state.basePosition,
            startedAt: state.startedAt,
            loop: state.loop,
            shuffle: state.shuffle
          }
        }
      })

      if (replaced) {
        await (prisma as any).music_tracks?.deleteMany({ where: { roomId: dbRoomId } })
      }

      const validTracks = newlyAdded.filter(t => t.addedBy && !t.addedBy.startsWith('guest_') && !t.addedBy.startsWith('user_'))
      if (validTracks.length > 0) {
        await (prisma as any).music_tracks?.createMany({
          data: validTracks.map(t => ({
            id: t.id,
            roomId: dbRoomId,
            addedBy: t.addedBy!,
            url: t.url,
            videoId: t.videoId || null,
            playlistId: t.playlistId || null,
            category: t.category || 'custom',
            title: t.title,
            artist: t.artist || null,
            thumbnail: t.thumbnail || null,
            duration: t.duration || null,
            isSoundEffect: Boolean(t.isSoundEffect)
          })),
          skipDuplicates: true
        })
      }
    }

    save().catch((err: any) => console.warn('🎵 Music DB persist skipped:', err?.message || err))
  }
}

export const vttMusicStore = new VttMusicStore()
