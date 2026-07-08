import { app } from 'electron'
import { join } from 'node:path'
import { readFileSync, writeFileSync, renameSync, existsSync } from 'node:fs'
import type { Channel, Video } from '@shared/types'

export interface WindowBounds {
  x: number
  y: number
  width: number
  height: number
}

export interface PersistedData {
  version: 1
  channels: Record<string, Channel>
  videos: Record<string, Video>
  queue: string[] // videoIds
  playbackPositions: Record<string, number> // videoId -> seconds
  windowBounds: WindowBounds | null
}

function defaults(): PersistedData {
  return {
    version: 1,
    channels: {},
    videos: {},
    queue: [],
    playbackPositions: {},
    windowBounds: null
  }
}

function filePath(): string {
  return join(app.getPath('userData'), 'empire-yt-data.json')
}

let data: PersistedData | null = null
let writeTimer: ReturnType<typeof setTimeout> | null = null

// Defends against a video/queue entry left behind by a since-fixed bug (or any
// future cause of drift) — a queue id that no longer resolves to a known video
// can never play and would otherwise silently throw off the UI forever.
export function normalize(parsed: PersistedData): PersistedData {
  const videos = parsed.videos ?? {}
  const queue = Array.isArray(parsed.queue) ? parsed.queue.filter((id) => id in videos) : []

  // Channels persisted before customArtworkUrl existed won't have the field.
  const channels: Record<string, Channel> = {}
  for (const [id, channel] of Object.entries(parsed.channels ?? {})) {
    channels[id] = {
      ...channel,
      customArtworkUrl: typeof channel.customArtworkUrl === 'string' ? channel.customArtworkUrl : null
    }
  }

  const bounds = parsed.windowBounds
  const windowBounds =
    bounds &&
    typeof bounds.x === 'number' &&
    typeof bounds.y === 'number' &&
    typeof bounds.width === 'number' &&
    typeof bounds.height === 'number'
      ? bounds
      : null

  const playbackPositions: Record<string, number> = {}
  for (const [id, seconds] of Object.entries(parsed.playbackPositions ?? {})) {
    if (typeof seconds === 'number' && Number.isFinite(seconds)) playbackPositions[id] = seconds
  }

  return {
    ...parsed,
    channels,
    videos,
    queue,
    playbackPositions,
    windowBounds
  }
}

function load(): PersistedData {
  const path = filePath()
  if (!existsSync(path)) return defaults()
  try {
    const raw = readFileSync(path, 'utf-8')
    const parsed = JSON.parse(raw) as PersistedData
    return normalize({ ...defaults(), ...parsed })
  } catch (err) {
    console.error('Failed to read persisted data, starting fresh:', err)
    return defaults()
  }
}

export function getSnapshot(): PersistedData {
  if (!data) data = load()
  return data
}

function writeNow(): void {
  const path = filePath()
  const tmpPath = `${path}.tmp`
  writeFileSync(tmpPath, JSON.stringify(getSnapshot(), null, 2), 'utf-8')
  renameSync(tmpPath, path)
}

export function persist(): void {
  if (writeTimer) clearTimeout(writeTimer)
  writeTimer = setTimeout(() => {
    writeTimer = null
    writeNow()
  }, 250)
}

export function persistNow(): void {
  if (writeTimer) {
    clearTimeout(writeTimer)
    writeTimer = null
  }
  writeNow()
}
