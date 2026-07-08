// Domain types shared between the main process (source of truth) and the renderer
// (consumer via IPC). Keep these free of any UI-only concerns (nav state, etc.)
// — those stay in src/renderer/src/types/index.ts.

export interface Channel {
  id: string // YouTube channel id, e.g. UCxxxxxxxxxxxxxxxxxxxxxx
  handle: string // e.g. '@kurzgesagt'
  name: string
  group: string
  color: string // hex accent color, assigned on add
  customArtworkUrl: string | null // user-uploaded cover art data URL; null = show the color+initial avatar
}

export interface Video {
  id: string // YouTube video id
  channelId: string
  title: string
  durationSec: number | null // not available from RSS; filled in once the player reports it during playback
  publishedIso: string
  watched: boolean
}

export interface ChannelLookupResult {
  channelId: string
  handle: string
  name: string
  videoCount: number
}
