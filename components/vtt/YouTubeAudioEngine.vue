<template>
  <div class="flex items-center gap-2">
    <!-- Hidden real YouTube IFrame container -->
    <div class="fixed -left-[9999px] -top-[9999px] w-64 h-36 opacity-0 pointer-events-none" aria-hidden="true">
      <div :id="playerElementId" />
    </div>

    <!-- Autoplay unlock button if browser blocked unmuted playback -->
    <button
      v-if="needsAudioUnlock && musicState?.isPlaying"
      type="button"
      class="flex items-center gap-1.5 px-2.5 py-1 rounded border border-amber-500/70 bg-amber-950/70 text-amber-200 text-xs font-mono hover:bg-amber-900/80 transition-colors animate-pulse"
      @click="unlockAudio"
    >
      <UIcon name="i-heroicons-speaker-wave" class="w-3.5 h-3.5" />
      <span>Activar audio</span>
    </button>

    <!-- Compact Topbar Mini-Player -->
    <div
      v-if="musicState"
      class="flex items-center gap-2 px-2.5 py-1 rounded border border-zinc-800 bg-zinc-900/90 text-xs"
    >
      <span
        class="w-2 h-2 rounded-full shrink-0"
        :class="musicState.isPlaying ? 'bg-emerald-500 animate-pulse' : 'bg-zinc-600'"
      />

      <!-- Track Title -->
      <div class="max-w-[140px] sm:max-w-[190px] truncate font-medium text-zinc-200" :title="musicState.currentTrack?.title">
        {{ musicState.currentTrack?.title || 'Sin música' }}
      </div>

      <!-- DM Quick Transport -->
      <div v-if="isDm" class="flex items-center gap-0.5 border-l border-zinc-800 pl-1.5">
        <button
          type="button"
          class="p-1 text-zinc-400 hover:text-zinc-100 rounded hover:bg-zinc-800"
          title="Anterior"
          @click="$emit('control', { type: 'prev' })"
        >
          <UIcon name="i-heroicons-backward" class="w-3.5 h-3.5" />
        </button>
        <button
          type="button"
          class="p-1 text-zinc-200 hover:text-white rounded hover:bg-zinc-800"
          :title="musicState.isPlaying ? 'Pausar' : 'Reproducir'"
          @click="$emit('control', { type: musicState.isPlaying ? 'pause' : 'resume' })"
        >
          <UIcon :name="musicState.isPlaying ? 'i-heroicons-pause' : 'i-heroicons-play'" class="w-3.5 h-3.5" />
        </button>
        <button
          type="button"
          class="p-1 text-zinc-400 hover:text-zinc-100 rounded hover:bg-zinc-800"
          title="Siguiente"
          @click="$emit('control', { type: 'next' })"
        >
          <UIcon name="i-heroicons-forward" class="w-3.5 h-3.5" />
        </button>
      </div>

      <!-- Local personal volume / mute (every player controls their own ears!) -->
      <div class="flex items-center gap-1.5 border-l border-zinc-800 pl-1.5">
        <button
          type="button"
          class="p-1 rounded hover:bg-zinc-800 transition-colors"
          :class="localMuted ? 'text-rose-400' : 'text-zinc-400 hover:text-zinc-100'"
          :title="localMuted ? 'Desmutear audio local' : 'Mutear audio local'"
          @click="toggleLocalMute"
        >
          <UIcon :name="localMuted ? 'i-heroicons-speaker-x-mark' : 'i-heroicons-speaker-wave'" class="w-3.5 h-3.5" />
        </button>
        <input
          v-model.number="localVolume"
          type="range"
          min="0"
          max="100"
          step="5"
          class="w-14 h-1 bg-zinc-700 rounded appearance-none cursor-pointer accent-emerald-500 hidden md:block"
          title="Tu volumen local"
        />
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import type { SyncMusicState } from '~/types/vtt'
import { computeSyncedPlaybackSeconds } from '~/utils/youtubeUrl'

interface Props {
  musicState: SyncMusicState | null
  isDm: boolean
}

const props = defineProps<Props>()
const emit = defineEmits<{
  control: [payload: Record<string, any>]
}>()

const playerElementId = `yt-vtt-player-${Math.random().toString(36).slice(2, 8)}`
const localVolume = ref(80)
const localMuted = ref(false)
const needsAudioUnlock = ref(false)
const playerReady = ref(false)

let ytPlayer: any = null
let loadedMediaKey = ''
let syncInterval: ReturnType<typeof setInterval> | null = null

if (import.meta.client) {
  const savedVol = localStorage.getItem('vtt_local_music_vol')
  if (savedVol !== null) localVolume.value = Math.max(0, Math.min(100, Number(savedVol) || 80))
  localMuted.value = localStorage.getItem('vtt_local_music_muted') === '1'
}

const effectiveVolume = computed(() => {
  if (localMuted.value) return 0
  const master = props.musicState?.volume ?? 55
  return Math.round((master * localVolume.value) / 100)
})

function toggleLocalMute() {
  localMuted.value = !localMuted.value
  if (import.meta.client) {
    localStorage.setItem('vtt_local_music_muted', localMuted.value ? '1' : '0')
  }
  applyVolumeToPlayer()
}

function applyVolumeToPlayer() {
  if (!ytPlayer || !playerReady.value) return
  try {
    if (localMuted.value || effectiveVolume.value === 0) {
      ytPlayer.mute?.()
    } else {
      ytPlayer.unMute?.()
      ytPlayer.setVolume?.(effectiveVolume.value)
    }
  } catch {
    // Player still initializing
  }
}

function unlockAudio() {
  needsAudioUnlock.value = false
  if (!ytPlayer || !playerReady.value) return
  try {
    if (!localMuted.value) {
      ytPlayer.unMute?.()
      ytPlayer.setVolume?.(effectiveVolume.value)
    }
    syncPlayerToState(true)
    ytPlayer.playVideo?.()
  } catch {
    // Ignore
  }
}

function loadYouTubeIframeApi(): Promise<void> {
  return new Promise((resolve) => {
    const win = window as any
    if (win.YT && win.YT.Player) {
      resolve()
      return
    }
    const existingPrev = win.onYouTubeIframeAPIReady
    win.onYouTubeIframeAPIReady = () => {
      if (typeof existingPrev === 'function') existingPrev()
      resolve()
    }

    if (!document.querySelector('script[src="https://www.youtube.com/iframe_api"]')) {
      const tag = document.createElement('script')
      tag.src = 'https://www.youtube.com/iframe_api'
      tag.async = true
      document.head.appendChild(tag)
    }
  })
}

function syncPlayerToState(forceSeek: boolean = false) {
  const state = props.musicState
  if (!ytPlayer || !playerReady.value || !state) return

  const track = state.currentTrack
  if (!track) {
    try {
      ytPlayer.stopVideo?.()
    } catch {}
    loadedMediaKey = ''
    return
  }

  const targetSec = computeSyncedPlaybackSeconds(state.isPlaying, state.basePosition, state.startedAt)
  const mediaKey = track.videoId ? `v:${track.videoId}` : track.playlistId ? `p:${track.playlistId}` : ''

  try {
    applyVolumeToPlayer()

    if (mediaKey && mediaKey !== loadedMediaKey) {
      loadedMediaKey = mediaKey
      if (track.videoId) {
        if (state.isPlaying) {
          ytPlayer.loadVideoById({ videoId: track.videoId, startSeconds: Math.floor(targetSec) })
        } else {
          ytPlayer.cueVideoById({ videoId: track.videoId, startSeconds: Math.floor(targetSec) })
        }
      } else if (track.playlistId) {
        if (state.isPlaying) {
          ytPlayer.loadPlaylist({ list: track.playlistId, listType: 'playlist', index: 0, startSeconds: Math.floor(targetSec) })
        } else {
          ytPlayer.cuePlaylist({ list: track.playlistId, listType: 'playlist', index: 0, startSeconds: Math.floor(targetSec) })
        }
      }
      return
    }

    const ytState = ytPlayer.getPlayerState?.()
    if (state.isPlaying) {
      const curTime = Number(ytPlayer.getCurrentTime?.() || 0)
      if (forceSeek || Math.abs(curTime - targetSec) > 3.2) {
        ytPlayer.seekTo?.(targetSec, true)
      }
      if (ytState !== 1 && ytState !== 3) {
        ytPlayer.playVideo?.()
      }
    } else {
      if (ytState === 1) {
        ytPlayer.pauseVideo?.()
      }
    }
  } catch (err) {
    console.warn('🎵 YouTube player sync warning:', err)
  }
}

onMounted(async () => {
  if (!import.meta.client) return
  await loadYouTubeIframeApi()

  const YT = (window as any).YT
  if (!YT?.Player) return

  ytPlayer = new YT.Player(playerElementId, {
    width: '256',
    height: '144',
    playerVars: {
      autoplay: 0,
      controls: 0,
      disablekb: 1,
      modestbranding: 1,
      playsinline: 1,
      rel: 0
    },
    events: {
      onReady: () => {
        playerReady.value = true
        applyVolumeToPlayer()
        syncPlayerToState(true)
      },
      onStateChange: (ev: any) => {
        // 1 = PLAYING, 0 = ENDED, 5 = CUED, -1 = UNSTARTED
        if (ev.data === 1) {
          needsAudioUnlock.value = false
          applyVolumeToPlayer()
        } else if (ev.data === 0 && props.isDm && props.musicState?.isPlaying) {
          // Track ended — DM advances synchronized playlist or loops
          if ((props.musicState.playlist?.length || 0) > 1) {
            emit('control', { type: 'next' })
          } else if (props.musicState.loop && props.musicState.currentTrack) {
            emit('control', { type: 'seek', position: 0 })
          }
        }
      },
      onAutoplayBlocked: () => {
        needsAudioUnlock.value = true
      }
    }
  })

  // Periodic drift check + autoplay-blocked detector
  syncInterval = setInterval(() => {
    if (!ytPlayer || !playerReady.value || !props.musicState?.isPlaying) return
    const st = ytPlayer.getPlayerState?.()
    if (st === -1 || st === 5 || st === 2) {
      needsAudioUnlock.value = true
    } else if (st === 1) {
      needsAudioUnlock.value = false
    }
  }, 2500)
})

watch(
  () => [
    props.musicState?.currentTrack?.id,
    props.musicState?.isPlaying,
    props.musicState?.startedAt,
    props.musicState?.basePosition
  ],
  () => {
    syncPlayerToState(false)
  }
)

watch([localVolume, () => props.musicState?.volume], () => {
  if (import.meta.client) {
    localStorage.setItem('vtt_local_music_vol', String(localVolume.value))
  }
  applyVolumeToPlayer()
})

onBeforeUnmount(() => {
  if (syncInterval) clearInterval(syncInterval)
  try {
    ytPlayer?.destroy?.()
  } catch {}
})
</script>
