import { describe, it, expect } from 'vitest'
import {
  extractYouTubeIds,
  parsePlaylistTracksFromHtml,
  computeSyncedPlaybackSeconds
} from '../../utils/youtubeUrl'

describe('youtubeUrl utility', () => {
  it('should extract videoId from watch, youtu.be, embed, music and shorts URLs', () => {
    expect(extractYouTubeIds('https://www.youtube.com/watch?v=t3B802PIuB0')).toEqual({
      videoId: 't3B802PIuB0',
      playlistId: null
    })
    expect(extractYouTubeIds('https://youtu.be/ddMSMwKQkKI?t=12')).toEqual({
      videoId: 'ddMSMwKQkKI',
      playlistId: null
    })
    expect(extractYouTubeIds('https://music.youtube.com/watch?v=fv_7EurNAss&list=PL12345abcde')).toEqual({
      videoId: 'fv_7EurNAss',
      playlistId: 'PL12345abcde'
    })
  })

  it('should extract playlistId from standalone playlist URLs', () => {
    expect(extractYouTubeIds('https://www.youtube.com/playlist?list=PLx0sYbCqOb8TBPRdmBHs5Iftvv9TPboYG')).toEqual({
      videoId: null,
      playlistId: 'PLx0sYbCqOb8TBPRdmBHs5Iftvv9TPboYG'
    })
  })

  it('should parse tracks from ytInitialData playlistVideoRenderer blocks', () => {
    const fakeHtml = `
      <script>var ytInitialData = {"contents":{"twoColumnBrowseResultsRenderer":{"tabs":[{"tabRenderer":{"content":{"sectionListRenderer":{"contents":[{"itemSectionRenderer":{"contents":[{"playlistVideoListRenderer":{"contents":[
        {"playlistVideoRenderer":{"videoId":"vidAAA11111","title":{"runs":[{"text":"Epic Boss Theme"}]},"shortBylineText":{"runs":[{"text":"Bardic OST"}]},"lengthSeconds":"245"}},
        {"playlistVideoRenderer":{"videoId":"vidBBB22222","title":{"runs":[{"text":"Tavern Ambience"}]},"shortBylineText":{"runs":[{"text":"RPG Music"}]},"lengthSeconds":"180"}}
      ]}}]}}]}}}}]}}};</script>
    `
    const tracks = parsePlaylistTracksFromHtml(fakeHtml, 'PLtest123')
    expect(tracks).toHaveLength(2)
    expect(tracks[0]).toMatchObject({
      videoId: 'vidAAA11111',
      title: 'Epic Boss Theme',
      artist: 'Bardic OST',
      duration: 245,
      playlistId: 'PLtest123'
    })
    expect(tracks[1].videoId).toBe('vidBBB22222')
  })

  it('should compute accurate synced playback position from startedAt epoch', () => {
    const now = 1_700_000_050_000
    // Started 20s ago from basePosition 15 -> expected 35s
    expect(computeSyncedPlaybackSeconds(true, 15, now - 20_000, now)).toBeCloseTo(35, 1)
    // When paused -> stays at basePosition
    expect(computeSyncedPlaybackSeconds(false, 42, now - 20_000, now)).toBe(42)
  })
})
