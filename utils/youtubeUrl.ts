import type { SyncMusicTrack } from '../types/vtt'

export interface ExtractedYouTubeIds {
  videoId: string | null
  playlistId: string | null
}

/**
 * Extracts YouTube videoId and/or playlistId from standard, mobile, music, shorts, embed, and youtu.be URLs.
 */
export function extractYouTubeIds(rawUrl: string): ExtractedYouTubeIds {
  const input = (rawUrl || '').trim()
  if (!input) {
    return { videoId: null, playlistId: null }
  }

  let videoId: string | null = null
  let playlistId: string | null = null

  try {
    const normalized = /^https?:\/\//i.test(input) ? input : `https://${input}`
    const parsed = new URL(normalized)
    const host = parsed.hostname.replace(/^www\./, '').toLowerCase()

    const listParam = parsed.searchParams.get('list')
    if (listParam && /^[a-zA-Z0-9_-]{8,}$/.test(listParam)) {
      playlistId = listParam
    }

    if (host === 'youtu.be') {
      const seg = parsed.pathname.split('/').filter(Boolean)[0]
      if (seg && /^[a-zA-Z0-9_-]{11}$/.test(seg)) {
        videoId = seg
      }
    } else if (host.endsWith('youtube.com')) {
      const vParam = parsed.searchParams.get('v')
      if (vParam && /^[a-zA-Z0-9_-]{11}$/.test(vParam)) {
        videoId = vParam
      } else {
        const pathParts = parsed.pathname.split('/').filter(Boolean)
        if ((pathParts[0] === 'embed' || pathParts[0] === 'shorts' || pathParts[0] === 'live') && pathParts[1]) {
          if (/^[a-zA-Z0-9_-]{11}$/.test(pathParts[1])) {
            videoId = pathParts[1]
          }
        }
      }
    }
  } catch {
    // Fallback regex parsing
    const vMatch = input.match(/(?:v=|youtu\.be\/|embed\/|shorts\/)([a-zA-Z0-9_-]{11})/)
    if (vMatch) videoId = vMatch[1]
    const listMatch = input.match(/[?&]list=([a-zA-Z0-9_-]{8,})/)
    if (listMatch) playlistId = listMatch[1]
  }

  return { videoId, playlistId }
}

/**
 * Extracts playlist video items from YouTube's public HTML page (`ytInitialData`)
 * without requiring a YouTube Data API key.
 */
export function parsePlaylistTracksFromHtml(
  html: string,
  playlistId: string,
  maxTracks: number = 100
): SyncMusicTrack[] {
  if (!html) return []

  const tracks: SyncMusicTrack[] = []
  const seen = new Set<string>()

  // Try structured JSON extraction from ytInitialData
  const dataMatch = html.match(/var\s+ytInitialData\s*=\s*(\{[\s\S]*?\});\s*<\/script>/)
    || html.match(/window\["ytInitialData"\]\s*=\s*(\{[\s\S]*?\});/)

  if (dataMatch && dataMatch[1]) {
    try {
      const json = JSON.parse(dataMatch[1])
      collectPlaylistRenderers(json, playlistId, tracks, seen, maxTracks)
    } catch {
      // Fallback to regex scan below
    }
  }

  // Fallback regex scan if JSON parsing failed due to escaping
  if (tracks.length === 0) {
    const rendererRegex = /"playlistVideoRenderer"\s*:\s*\{\s*"videoId"\s*:\s*"([a-zA-Z0-9_-]{11})"[\s\S]{0,600}?"title"\s*:\s*\{\s*"runs"\s*:\s*\[\s*\{\s*"text"\s*:\s*"([^"]+)"/g
    let match: RegExpExecArray | null
    while ((match = rendererRegex.exec(html)) !== null && tracks.length < maxTracks) {
      const videoId = match[1]
      const title = match[2].replace(/\\"/g, '"')
      if (!seen.has(videoId)) {
        seen.add(videoId)
        tracks.push({
          id: `yt_${videoId}_${tracks.length}`,
          videoId,
          playlistId,
          title,
          artist: 'YouTube Playlist',
          url: `https://www.youtube.com/watch?v=${videoId}&list=${playlistId}`,
          thumbnail: `https://img.youtube.com/vi/${videoId}/hqdefault.jpg`,
          category: 'custom'
        })
      }
    }
  }

  return tracks
}

function collectPlaylistRenderers(
  node: any,
  playlistId: string,
  out: SyncMusicTrack[],
  seen: Set<string>,
  maxTracks: number
): void {
  if (!node || typeof node !== 'object' || out.length >= maxTracks) return

  if (node.playlistVideoRenderer && typeof node.playlistVideoRenderer === 'object') {
    const r = node.playlistVideoRenderer
    const videoId: string | undefined = r.videoId
    if (videoId && !seen.has(videoId)) {
      seen.add(videoId)
      const title =
        r.title?.runs?.map((x: any) => x.text).join('') ||
        r.title?.simpleText ||
        `YouTube Track (${videoId})`
      const artist =
        r.shortBylineText?.runs?.map((x: any) => x.text).join('') ||
        r.shortBylineText?.simpleText ||
        'YouTube'
      const duration = r.lengthSeconds ? parseInt(String(r.lengthSeconds), 10) : undefined

      out.push({
        id: `yt_${videoId}_${out.length}`,
        videoId,
        playlistId,
        title,
        artist,
        duration: Number.isFinite(duration) ? duration : undefined,
        url: `https://www.youtube.com/watch?v=${videoId}&list=${playlistId}`,
        thumbnail: `https://img.youtube.com/vi/${videoId}/hqdefault.jpg`,
        category: 'custom'
      })
    }
    return
  }

  if (Array.isArray(node)) {
    for (const item of node) {
      collectPlaylistRenderers(item, playlistId, out, seen, maxTracks)
      if (out.length >= maxTracks) break
    }
  } else {
    for (const val of Object.values(node)) {
      if (val && typeof val === 'object') {
        collectPlaylistRenderers(val, playlistId, out, seen, maxTracks)
        if (out.length >= maxTracks) break
      }
    }
  }
}

/**
 * Computes the expected playback timestamp (seconds) given authoritative room sync state.
 */
export function computeSyncedPlaybackSeconds(
  isPlaying: boolean,
  basePosition: number,
  startedAt: number | null,
  nowMs: number = Date.now()
): number {
  const safeBase = Math.max(0, Number(basePosition) || 0)
  if (!isPlaying || !startedAt) {
    return safeBase
  }
  const elapsedSec = Math.max(0, (nowMs - startedAt) / 1000)
  return safeBase + elapsedSec
}
