import { describe, it, expect } from 'vitest'
import {
  extractVideoId,
  extractHandle,
  resolveChannelId,
  feedUrlFor,
  parseIso8601Duration
} from '../../src/main/youtube'

describe('extractVideoId', () => {
  it('extracts from a yt:video: prefixed atom id', () => {
    expect(extractVideoId({ id: 'yt:video:dQw4w9WgXcQ' })).toBe('dQw4w9WgXcQ')
  })

  it('falls back to the watch-page link', () => {
    expect(extractVideoId({ link: 'https://www.youtube.com/watch?v=dQw4w9WgXcQ' })).toBe('dQw4w9WgXcQ')
  })

  it('falls back to guid when id is missing', () => {
    expect(extractVideoId({ guid: 'yt:video:abc123XYZ_' })).toBe('abc123XYZ_')
  })

  it('returns empty string when nothing matches', () => {
    expect(extractVideoId({})).toBe('')
  })
})

describe('extractHandle', () => {
  it('strips a leading @', () => {
    expect(extractHandle('@kurzgesagt')).toBe('kurzgesagt')
  })

  it('pulls the handle out of a full URL', () => {
    expect(extractHandle('https://www.youtube.com/@kurzgesagt')).toBe('kurzgesagt')
  })

  it('treats a bare word as the handle itself', () => {
    expect(extractHandle('kurzgesagt')).toBe('kurzgesagt')
  })
})

describe('resolveChannelId', () => {
  it('resolves a /channel/UC... URL without any network call', async () => {
    await expect(
      resolveChannelId('https://www.youtube.com/channel/UCsXVk37bltHxD1rDPwtNM8Q')
    ).resolves.toBe('UCsXVk37bltHxD1rDPwtNM8Q')
  })

  it('passes through a bare channel id unchanged', async () => {
    await expect(resolveChannelId('UCsXVk37bltHxD1rDPwtNM8Q')).resolves.toBe(
      'UCsXVk37bltHxD1rDPwtNM8Q'
    )
  })
})

describe('feedUrlFor', () => {
  it('builds the public videos.xml feed URL', () => {
    expect(feedUrlFor('UCsXVk37bltHxD1rDPwtNM8Q')).toBe(
      'https://www.youtube.com/feeds/videos.xml?channel_id=UCsXVk37bltHxD1rDPwtNM8Q'
    )
  })
})

describe('parseIso8601Duration', () => {
  it('parses hours, minutes, and seconds', () => {
    expect(parseIso8601Duration('PT1H2M3S')).toBe(3723)
  })

  it('parses minutes and seconds only', () => {
    expect(parseIso8601Duration('PT12M22S')).toBe(742)
  })

  it('parses seconds only', () => {
    expect(parseIso8601Duration('PT45S')).toBe(45)
  })

  it('parses hours with no minutes or seconds', () => {
    expect(parseIso8601Duration('PT2H')).toBe(7200)
  })

  it('returns null for a bare PT with no components', () => {
    expect(parseIso8601Duration('PT')).toBeNull()
  })

  it('returns null for garbage input', () => {
    expect(parseIso8601Duration('not a duration')).toBeNull()
  })
})
