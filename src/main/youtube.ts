import Parser from 'rss-parser'

const parser = new Parser()

export interface FetchedVideo {
  id: string
  title: string
  publishedIso: string
}

export interface FetchedFeed {
  name: string
  videos: FetchedVideo[]
}

// YouTube's Atom feed gives each entry an id like "yt:video:VIDEO_ID"; fall
// back to the watch-page link if a future feed shape ever drops that prefix.
export function extractVideoId(entry: { id?: string; link?: string; guid?: string }): string {
  const raw = entry.id ?? entry.guid ?? ''
  const prefixed = raw.match(/video:([\w-]{6,})/)
  if (prefixed) return prefixed[1]
  const fromLink = (entry.link ?? '').match(/[?&]v=([\w-]{6,})/)
  if (fromLink) return fromLink[1]
  return raw
}

export function feedUrlFor(channelId: string): string {
  return `https://www.youtube.com/feeds/videos.xml?channel_id=${encodeURIComponent(channelId)}`
}

export async function fetchChannelFeed(channelId: string): Promise<FetchedFeed> {
  const res = await fetch(feedUrlFor(channelId))
  if (!res.ok) throw new Error(`Failed to fetch feed for channel ${channelId} (HTTP ${res.status})`)
  const xml = await res.text()
  const feed = await parser.parseString(xml)
  const videos = feed.items.map((item) => ({
    id: extractVideoId(item),
    title: item.title ?? 'Untitled video',
    publishedIso: item.isoDate ?? item.pubDate ?? new Date().toISOString()
  }))
  return { name: feed.title ?? 'Unknown channel', videos }
}

// Accepts a bare channel id, a full /channel/UC... URL, a @handle, or a
// youtube.com/@handle URL — resolves any of them down to the canonical
// channel id, fetching the channel page only when a handle needs resolving.
export async function resolveChannelId(input: string): Promise<string> {
  const trimmed = input.trim()

  const idMatch = trimmed.match(/channel\/(UC[\w-]{10,})/)
  if (idMatch) return idMatch[1]
  if (/^UC[\w-]{10,}$/.test(trimmed)) return trimmed

  const handle = extractHandle(trimmed)
  const res = await fetch(`https://www.youtube.com/@${handle}`)
  if (!res.ok) throw new Error(`Could not find a channel for "${input}" (HTTP ${res.status})`)
  const html = await res.text()

  const metaMatch = html.match(/<meta itemprop="channelId" content="([^"]+)"/)
  if (metaMatch) return metaMatch[1]
  const canonicalMatch = html.match(/youtube\.com\/channel\/(UC[\w-]{10,})/)
  if (canonicalMatch) return canonicalMatch[1]

  throw new Error(`Could not resolve a channel id for "${input}"`)
}

export function extractHandle(input: string): string {
  const trimmed = input.trim()
  const match = trimmed.match(/@([\w.-]+)/)
  const handle = match ? match[1] : trimmed.replace(/^@/, '')
  return handle
}

export interface LookupResult {
  channelId: string
  handle: string
  name: string
  videos: FetchedVideo[]
}

export async function lookupChannel(input: string): Promise<LookupResult> {
  const channelId = await resolveChannelId(input)
  const { name, videos } = await fetchChannelFeed(channelId)
  return { channelId, handle: `@${extractHandle(input)}`, name, videos }
}

// "PT1H2M3S" -> 3723. Returns null for anything that doesn't parse, including
// "PT" alone (a schema.org duration with no component isn't a real duration).
export function parseIso8601Duration(iso: string): number | null {
  const match = iso.match(/^PT(?:(\d+)H)?(?:(\d+)M)?(?:(\d+)S)?$/)
  if (!match || (!match[1] && !match[2] && !match[3])) return null
  const hours = Number(match[1] ?? 0)
  const minutes = Number(match[2] ?? 0)
  const seconds = Number(match[3] ?? 0)
  return hours * 3600 + minutes * 60 + seconds
}

// RSS never includes duration, and there's no way to get it for many videos
// at once without an API key — so this reads the same schema.org VideoObject
// markup Google requires channels to include for search-result rich snippets,
// off the video's own public watch page. One request per video; callers are
// expected to rate-limit how many of these run concurrently.
export async function fetchVideoDurationSec(videoId: string): Promise<number | null> {
  try {
    const res = await fetch(`https://www.youtube.com/watch?v=${videoId}`)
    if (!res.ok) return null
    const html = await res.text()
    const match = html.match(/<meta itemprop="duration" content="([^"]+)"/)
    if (!match) return null
    return parseIso8601Duration(match[1])
  } catch {
    return null
  }
}
