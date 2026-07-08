import type { Channel, ChannelLookupResult, Video } from '@shared/types'
import { IPC_CHANNELS } from '@shared/ipcChannels'
import { getSnapshot, persist } from './persistence'
import {
  lookupChannel as fetchLookup,
  fetchChannelFeed,
  fetchVideoDurationSec,
  type FetchedVideo
} from './youtube'
import { getMainWindow } from './windowRegistry'

const DURATION_FETCH_CONCURRENCY = 4

// RSS never gives duration, so every freshly-fetched video starts out with
// durationSec: null (see toVideos) — fill in whatever's still missing by
// scraping each video's own watch page, a few at a time so adding/refreshing
// a channel with a full page of videos doesn't serialize dozens of requests.
async function fillMissingDurations(videos: Video[]): Promise<void> {
  const missing = videos.filter((v) => v.durationSec === null)
  if (missing.length === 0) return

  let index = 0
  async function worker(): Promise<void> {
    while (index < missing.length) {
      const video = missing[index++]
      video.durationSec = await fetchVideoDurationSec(video.id)
    }
  }
  await Promise.all(Array.from({ length: Math.min(DURATION_FETCH_CONCURRENCY, missing.length) }, worker))
}

// A saturated mid-tone per channel, assigned once on add and kept forever —
// matches the design's "each channel gets one persistent color" rule.
const COLOR_PALETTE = [
  '#4A9BE8',
  '#E8B830',
  '#48B87A',
  '#5A8FD4',
  '#8B5CF6',
  '#E85C3A',
  '#6B7280',
  '#D97706',
  '#16A34A',
  '#DB2777',
  '#0EA5E9',
  '#F59E0B'
]

function nextColor(): string {
  const count = Object.keys(getSnapshot().channels).length
  return COLOR_PALETTE[count % COLOR_PALETTE.length]
}

function toVideos(channelId: string, fetched: FetchedVideo[]): Video[] {
  return fetched.map((v) => ({
    id: v.id,
    channelId,
    title: v.title,
    durationSec: null,
    publishedIso: v.publishedIso,
    watched: false
  }))
}

export function listChannels(): Channel[] {
  return Object.values(getSnapshot().channels)
}

export function listVideosAll(): Video[] {
  return Object.values(getSnapshot().videos)
}

export async function lookupChannel(input: string): Promise<ChannelLookupResult> {
  const result = await fetchLookup(input)
  return {
    channelId: result.channelId,
    handle: result.handle,
    name: result.name,
    videoCount: result.videos.length
  }
}

export async function addChannel(
  lookup: ChannelLookupResult,
  group: string
): Promise<{ channel: Channel; videos: Video[] }> {
  const snapshot = getSnapshot()
  const existing = snapshot.channels[lookup.channelId]
  if (existing) return { channel: existing, videos: listVideosAll().filter((v) => v.channelId === existing.id) }

  const { videos: fetched } = await fetchChannelFeed(lookup.channelId)
  const channel: Channel = {
    id: lookup.channelId,
    handle: lookup.handle,
    name: lookup.name,
    group: group || 'General',
    color: nextColor(),
    customArtworkUrl: null
  }
  const videos = toVideos(channel.id, fetched)
  await fillMissingDurations(videos)

  snapshot.channels[channel.id] = channel
  for (const v of videos) snapshot.videos[v.id] = v
  persist()

  return { channel, videos }
}

export function removeChannel(channelId: string): void {
  const snapshot = getSnapshot()
  const removedVideoIds = Object.values(snapshot.videos)
    .filter((v) => v.channelId === channelId)
    .map((v) => v.id)

  delete snapshot.channels[channelId]
  for (const id of removedVideoIds) delete snapshot.videos[id]
  snapshot.queue = snapshot.queue.filter((id) => !removedVideoIds.includes(id))
  persist()
}

export interface RefreshOutcome {
  channel: Channel
  videos: Video[]
  newVideoIds: string[]
}

export async function refreshChannel(channelId: string): Promise<RefreshOutcome> {
  const snapshot = getSnapshot()
  const channel = snapshot.channels[channelId]
  if (!channel) throw new Error(`Not subscribed to channel ${channelId}`)

  const { videos: fetched } = await fetchChannelFeed(channelId)
  const priorById = new Map(
    Object.values(snapshot.videos)
      .filter((v) => v.channelId === channelId)
      .map((v) => [v.id, v])
  )

  const newVideoIds: string[] = []
  const merged = toVideos(channelId, fetched).map((fresh) => {
    const prior = priorById.get(fresh.id)
    // Duration is never in RSS — a refresh must not wipe out a value already
    // scraped/captured for a video we've already seen before.
    if (prior) return { ...fresh, watched: prior.watched, durationSec: prior.durationSec }
    newVideoIds.push(fresh.id)
    return fresh
  })
  await fillMissingDurations(merged)

  for (const v of merged) snapshot.videos[v.id] = v
  persist()

  const allChannelVideos = Object.values(snapshot.videos).filter((v) => v.channelId === channelId)

  // Push the fresh data to the renderer regardless of who triggered this
  // refresh — the periodic background timer has no caller to hand a return
  // value to, so without this the open UI would only pick up new videos
  // after a full app restart.
  getMainWindow()?.webContents.send(IPC_CHANNELS.CHANNELS_UPDATED_EVENT, {
    channel,
    videos: allChannelVideos
  })

  return { channel, videos: allChannelVideos, newVideoIds }
}

export async function refreshAllChannels(): Promise<{ channelId: string; newVideoCount: number }[]> {
  const ids = Object.keys(getSnapshot().channels)
  const results: { channelId: string; newVideoCount: number }[] = []
  for (const id of ids) {
    try {
      const { newVideoIds } = await refreshChannel(id)
      results.push({ channelId: id, newVideoCount: newVideoIds.length })
    } catch (err) {
      console.error(`Failed to refresh channel ${id}:`, err)
      results.push({ channelId: id, newVideoCount: 0 })
    }
  }
  return results
}

// dataUrl is null to clear the override and revert to the color+initial avatar.
export function setChannelArtwork(channelId: string, dataUrl: string | null): Channel {
  const snapshot = getSnapshot()
  const channel = snapshot.channels[channelId]
  if (!channel) throw new Error(`Not subscribed to channel ${channelId}`)
  channel.customArtworkUrl = dataUrl
  persist()
  return channel
}

export function markVideoWatched(videoId: string, watched: boolean): void {
  const snapshot = getSnapshot()
  const video = snapshot.videos[videoId]
  if (!video) return
  snapshot.videos[videoId] = { ...video, watched }
  persist()
}

export function markVideosWatched(videoIds: string[], watched: boolean): void {
  const snapshot = getSnapshot()
  for (const videoId of videoIds) {
    const video = snapshot.videos[videoId]
    if (!video) continue
    snapshot.videos[videoId] = { ...video, watched }
  }
  persist()
}

export function setVideoDuration(videoId: string, durationSec: number): void {
  const snapshot = getSnapshot()
  const video = snapshot.videos[videoId]
  if (!video || video.durationSec === durationSec) return
  snapshot.videos[videoId] = { ...video, durationSec }
  persist()
}
