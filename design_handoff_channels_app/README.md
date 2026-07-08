# Handoff: Channels — YouTube Subscription Feed App

## Overview

A podcast-style YouTube subscription manager that replaces the YouTube algorithm with a clean, chronological feed. Users subscribe to channels (via YouTube's public RSS feeds — no API key required), watch videos in-app via the YouTube IFrame Player API, and manage a personal queue. Zero recommendations, zero Shorts, zero autoplay rabbit holes.

## About the Design Files

`Channels.dc.html` is a **high-fidelity interactive prototype** built in a streaming HTML design environment. It is a design reference — not production code. Your task is to **recreate this design in your chosen stack** (React, Next.js, Electron, Tauri, etc.) using its established patterns and libraries, replicating the visual design and behavior described below.

Open the file in any browser to interact with all five views.

## Fidelity

**High-fidelity.** The prototype uses final colors, typography, spacing, and interaction patterns. Recreate pixel-accurately: the exact hex values, font sizes, border radii, and component behaviors documented here are the intended production design.

---

## Architecture / Data Model

```
Channel  { id, name, handle, group, color }
Video    { id, channelId, title, duration, published }

State:
  channels[]        — subscribed channels
  videos[]          — recent videos (from RSS, newest first)
  watched: Set<id>  — IDs the user has marked played
  queue: id[]       — ordered watch list
  selectedChannel   — null or channel ID (filters feed)
  view              — 'feed' | 'queue' | 'channels' | 'add' | 'player'
  filter            — 'unplayed' | 'all'
  nowPlaying        — null or video ID
```

### RSS Feed layer

Each YouTube channel exposes a public RSS feed — no auth, no API key:

```
https://www.youtube.com/feeds/videos.xml?channel_id=CHANNEL_ID
```

Returns: title, link, published date, thumbnail, description for recent uploads. Use this to populate `videos[]` on subscription and to poll for new content.

To resolve a @handle to a channel ID: fetch `https://www.youtube.com/c/@handle` and extract the `channelId` meta tag — do this once on add and persist the ID.

### Playback layer

Use YouTube's IFrame Player API — fully sanctioned embed:

```
https://www.youtube.com/embed/VIDEO_ID
```

No stream extraction. The embed is the official mechanism. Optionally use the JS IFrame API (`YT.Player`) for programmatic control (autoplay next, track position).

### Optional enrichment

YouTube Data API v3 (free tier, no billing for personal scale) adds: duration, view count, live status, HD thumbnails. Not required — RSS alone is sufficient to track what's new.

---

## Screens / Views

### 1. Sidebar (persistent)

Always visible. Dark background `#17161A`, width `222px`.

**Logo row** — padding `20px 14px 14px`, flex row, gap `9px`:
- Icon: `27×27px`, `border-radius: 7px`, background `#E06B3A`, white play-triangle SVG (12px)
- Wordmark: `"Channels"`, `15px`, weight `600`, color `#F0EDE8`, letter-spacing `-0.4px`

**Primary nav** — padding `0 8px`, flex column, gap `1px`. Each nav item:
- Padding `7px 10px`, `border-radius: 6px`, `font-size: 13px`, weight `500`
- Inactive: background `transparent`, color `#948F89`
- Active: background `rgba(255,255,255,0.09)`, color `#F0EDE8`
- Left: 14×14px SVG icon + label (flex:1) + optional badge

Badges:
- **Inbox** unplayed count: background `#E06B3A`, color `#fff`, `font-size: 10px`, weight `600`, `padding: 1px 7px`, `border-radius: 99px`
- **Queue** count: background `rgba(255,255,255,0.1)`, color `#C0BDB8`, same shape

**Divider**: `1px` line, `rgba(255,255,255,0.07)`, margin `12px 14px 8px`

**Channel list** (scrollable flex:1, `overflow-y: auto`):
- Group headers: `font-size: 10px`, `letter-spacing: 0.07em`, `text-transform: uppercase`, color `#4E4B47`, weight `600`, padding `8px 8px 4px`
- Channel rows: padding `5px 8px 5px 14px`, `border-radius: 6px`, gap `8px`
  - Inactive: background `transparent`, color `#948F89`
  - Active (selected): background `rgba(255,255,255,0.08)`, color `#F0EDE8`
  - Left: 7×7px colored dot (channel's accent color), `border-radius: 50%`
  - Right: unplayed count, `font-size: 10px`, color `#706D68`, weight `600` (hidden when 0)

**Add Channel button** — bottom, padding `10px 8px 16px`:
- `padding: 7px 10px`, `border-radius: 6px`, background `rgba(255,255,255,0.05)`, color `#908D88`, `font-size: 13px`
- Orange `+` prefix at `16px`

---

### 2. Inbox / Feed View

Main area. Header + scrollable video list.

**Header** — `padding: 13px 20px 11px`, flex row, `border-bottom: 1px solid #E0DDD8`, background `#F4F3F0`:
- Title: current channel name (if filtered) or `"Inbox"`, `16px`, weight `600`, color `#1A1917`, letter-spacing `-0.3px`
- "← All" back link (shown only when channel is selected): `13px`, color `#9A9790`, clickable
- Filter pills (right-aligned): container background `#E0DDD8`, `border-radius: 6px`, padding `2px`, flex row gap `1px`
  - Each pill: `padding: 4px 10px`, `border-radius: 4px`, `font-size: 12px`, weight `500`
  - Active: background `#1A1917`, color `#F0EDE8`
  - Inactive: background `transparent`, color `#7A7872`
  - Options: "Unplayed" (default active) / "All"

**Empty state** (when all played, filter=unplayed):
- Centered vertically, `height: 300px`
- ✓ icon `30px`, color `#C8C5C0`
- Title `"All caught up"`, `14px`, weight `500`, color `#5A5850`
- Subtitle `"No unplayed videos…"`, `13px`, color `#A09D98`
- `"Show all videos →"` link, `13px`, color `#9A9790`

**Video card** — horizontal row, `padding: 11px 20px`, background `#FFF`, `border-bottom: 1px solid #EDEBE7`, flex row, gap `12px`. Opacity `0.55` when watched.

Components left → right:
1. **Unplayed dot**: `6×6px`, `border-radius: 50%`, background `#E06B3A` (unplayed) or `transparent` (watched). `align-self: flex-start`, `margin-top: 6px`
2. **Thumbnail**: `136×76px`, `border-radius: 5px`, `overflow: hidden`. Background: channel color gradient (`linear-gradient(135deg, {color}44 0%, {color}AA 100%)`). Centered white play button overlay: `28×28px` circle, `rgba(0,0,0,0.4)`, white SVG triangle `11px`. Clickable → opens Player view.
3. **Content** (flex:1, min-width:0):
   - Title: `14px`, weight `500`, color `#1A1917` (or `#9A9790` if watched). Max 2 lines, `-webkit-line-clamp: 2`. Cursor pointer → opens player.
   - Meta row: `font-size: 12px`, color `#8A8680`. Format: `[Channel Name] · [duration] · [time ago]`. Channel name uses its accent color, weight `500`. Dots are `#D0CDC8`.
4. **Actions** (flex column, gap `5px`, align-items flex-end):
   - **Queue button**: `font-size: 11px`, `padding: 4px 9px`, `border: 1px solid #E0DDD8`, `border-radius: 4px`. Unqueued: background `#FFF`, color `#3A3830`, label `"+ Queue"`. Queued: background `#F0EDE8`, color `#6A6158`, label `"✓ Queued"`.
   - **Watched button**: `font-size: 11px`, `padding: 4px 9px`, `border: none`, `border-radius: 4px`. Unwatched: background `#1A1917`, color `#FFF`, label `"✓ Mark Played"`. Watched: background `#F0EDE8`, color `#6A6158`, label `"↺ Mark Unplayed"`.

---

### 3. Queue View

**Header**: same structure as Feed. Title `"Queue"`, subtitle `"{n} videos · plays in order"`, `12px`, color `#9A9790`.

**Empty state**: ☰ icon, title `"Queue is empty"`, subtitle `"Add videos from your Inbox to watch in order"`.

**Queue item card** — `padding: 10px 20px`, flex row, gap `10px`, `border-bottom: 1px solid #EDEBE7`. Currently playing: background `#FFF9F6`, `border-left: 3px solid #E06B3A`. Otherwise `border-left: 3px solid transparent`.

Components:
1. **Index number**: `11px`, color `#A09D98`, weight `600`, width `18px`, centered
2. **Thumbnail**: `90×50px`, `border-radius: 4px`, same channel-color gradient. Centered play icon.
3. **Content**: Title `13px` weight `500` color `#1A1917`, single line truncate. Channel + duration `12px` `#8A8680`. "Now Playing" badge when active: `10px` weight `600` color `#E06B3A`, background `#FEF0EB`, `border-radius: 4px`, `padding: 2px 6px`.
4. **Actions**: Remove button (border style, `#8A8680`) + Play button (dark fill, white text).

---

### 4. Channels Library View

**Header**: Title `"Channels"` + `"+ Add Channel"` button (dark fill, right-aligned, `12px`).

**Content**: scrollable, `padding: 8px 20px 20px`. Group section headers: `10px`, uppercase, `#9A9790`, `padding: 16px 0 8px`.

**Channel card** — `padding: 12px 14px`, `border-radius: 8px`, `border: 1px solid #E5E2DC`, background `#FFF`, `margin-bottom: 6px`, flex row, gap `12px`, cursor pointer → filters feed to that channel.

Components:
1. **Avatar**: `40×40px`, `border-radius: 9px`, channel accent color background, white initial letter `18px` weight `700`
2. **Info**: Name `14px` weight `600` `#1A1917`, handle `12px` `#8A8680`
3. **Badge** (if unplayed > 0): `"{n} new"`, background `#FEF0EB`, color `#C84A2A`, `border-radius: 6px`, `padding: 2px 8px`, `11px` weight `600`

---

### 5. Add Channel Flow (3 steps)

Centered card, max-width `400px`, `padding: 36px 20px` container.

Card: background `#FFF`, `border-radius: 10px`, `border: 1px solid #E5E2DC`, `padding: 24px`.

**Step 1 — Input**:
- Heading `"YouTube Channel URL or Handle"`, `14px` weight `600`
- Subtext `"Paste a channel link or @handle · no API key needed"`, `12px` `#8A8680`
- Text input: full width, `padding: 9px 11px`, `border: 1px solid #E0DDD8`, `border-radius: 6px`, `14px`
- Feature list: 3 rows, `12px` `#8A8680`, green `✓` prefix (`#48B87A`):
  - "Fetches public RSS feed · no authentication"
  - "Chronological order · zero algorithm"
  - "No Shorts · no recommendations ever"
- CTA: `"Look Up Channel →"`, dark fill button, full width, `14px` weight `500`

**Step 2 — Loading**:
- Spinner: `30×30px` circle, `border: 3px solid #E5E2DC`, `border-top-color: #E06B3A`, CSS `animation: spin 0.8s linear infinite`
- `"Looking up channel…"` `14px` weight `500` `#5A5850`
- `"Fetching RSS feed from YouTube"` `12px` `#A09D98`

**Step 3 — Preview**:
- `"✓ Channel found via RSS feed"` in `#48B87A`
- Channel preview card: `border-radius: 8px`, background `#F4F3F0`, `padding: 12px`. Avatar `44×44px` `border-radius: 10px`. Name `15px` weight `600`, handle + video count `12px` `#8A8680`.
- Group selector: `<select>` full width, same input style
- Two buttons: Cancel (border style) + "Add to Library" (dark fill, flex:2)

---

### 6. Player View

Two-column layout: video area (flex:1) + queue panel (`268px` fixed).

**Video area** — `padding: 18px 22px`, flex column, gap `14px`, scrollable:
- `"← Back to Inbox"` nav link, `13px` `#9A9790`
- IFrame embed: `width: 100%`, `aspect-ratio: 16/9`, `border-radius: 8px`, `border: none`, background `#111`. `allowfullscreen`. Src: `https://www.youtube.com/embed/{VIDEO_ID}`
- Title: `17px` weight `600` `#1A1917` letter-spacing `-0.3px`, `line-height: 1.4`
- Channel row: `24×24px` avatar (`border-radius: 6px`, channel color) + name (weight `500` `#3A3830`) + duration + published. All `13px`, `#7A7872`. Dots as separators `#D0CDC8`.
- Action buttons: "✓ Mark Played" (border style) + "Next in Queue →" (dark fill, only shown when queue has a next item)

**Queue panel** — `268px`, `border-left: 1px solid #E0DDD8`, background `#F4F3F0`:
- Header: `"Up Next"` `13px` weight `600` `#1A1917` + `"{n} in queue"` `11px` `#9A9790`. `padding: 14px 14px 10px`, `border-bottom: 1px solid #E0DDD8`.
- Queue items (scrollable): `padding: 10px 14px`, flex row, gap `8px`. Active item: background `#EEE9E4`. `border-bottom: 1px solid #E8E5E0`.
  - Thumbnail: `72×40px`, `border-radius: 4px`, channel color gradient
  - Title: `12px` weight `500` `#1A1917`, single line truncate
  - Channel + duration: `11px` `#8A8680`
  - Click item → switches player to that video

---

## Design Tokens

```
Colors:
  --sidebar-bg:       #17161A
  --sidebar-text:     #948F89
  --sidebar-active:   #F0EDE8
  --sidebar-hover-bg: rgba(255,255,255,0.09)
  --app-bg:           #F4F3F0
  --surface:          #FFFFFF
  --border:           #E0DDD8
  --border-subtle:    #EDEBE7
  --text-primary:     #1A1917
  --text-secondary:   #5A5850
  --text-muted:       #8A8680
  --text-faint:       #9A9790
  --accent-orange:    #E06B3A   (unplayed dots, badges, logo, spinner)
  --accent-green:     #48B87A   (success states)
  --text-on-dark:     #F0EDE8
  --danger-bg:        #FEF0EB
  --danger-text:      #C84A2A

Channel colors (accent per channel — assign on add):
  Use any saturated mid-tone; each channel gets one persistent color.
  Used for: sidebar dot, thumbnail gradient, channel name in feed, player avatar.

Typography:
  Font: Inter (Google Fonts, weights 400/500/600)
  Fallback: system-ui, sans-serif

Spacing: 4px base unit (4, 6, 8, 10, 12, 14, 16, 20, 24)

Border radius: 4px (small controls), 6px (inputs/buttons), 7-8px (cards), 9-10px (avatars), 99px (pills)
```

---

## State Management Notes

- `watched` and `queue` should persist to localStorage (or a local DB like SQLite via Electron/Tauri) so state survives reload
- `channels` and `videos` persist; `videos` refreshes from RSS on app launch and on a timer (e.g. every 30 min)
- When filter = `'unplayed'` and user marks last item played, show the empty state; "Show all videos →" switches filter to `'all'`
- Clicking a channel in the sidebar or channel library sets `selectedChannel` and switches to the feed view filtered to that channel
- Queue is ordered; "Next in Queue" in the player advances to the next item by index

---

## Interactions

| Action | Result |
|---|---|
| Click video thumbnail / title | Opens Player view with that video |
| Click `+ Queue` | Appends video ID to queue; button becomes `✓ Queued` |
| Click `✓ Mark Played` | Adds to watched set; item fades (opacity 0.55) or disappears (unplayed filter) |
| Click channel in sidebar | Filters feed to that channel; click again to deselect |
| Click channel card in library | Same: filter feed to that channel |
| `Look Up Channel →` | Simulates RSS fetch (show spinner ~1.5s) then shows preview |
| `Add to Library` | Appends channel; navigates to Channels view |
| `Next in Queue →` | Advances nowPlaying to next queue item |
| `← Back to Inbox` | Returns to feed view (preserves queue and watched state) |

---

## Files in This Package

| File | Purpose |
|---|---|
| `Channels.dc.html` | Full interactive prototype — open in any browser |
| `README.md` | This document |

---

## Implementation Notes for Claude Code

1. **Start with the sidebar + routing** — it's the skeleton everything hangs off. Each view is a sibling that mounts/unmounts based on `view` state.
2. **RSS polling**: `youtube.com/feeds/videos.xml?channel_id=...` returns Atom XML. Parse with `DOMParser` or an XML lib. Cache responses; diff against stored videos to surface "new" items.
3. **Handle → Channel ID resolution**: Fetch `youtube.com/@handle`, parse `<meta itemprop="channelId">` from the HTML. Do once, store the ID.
4. **IFrame embed**: `<iframe src="https://www.youtube.com/embed/{id}" allowfullscreen />`. For auto-advance, use the YouTube IFrame JS API (`YT.Player`, `onStateChange` event, `PlayerState.ENDED`).
5. **Persistence**: `watched` and `queue` can be a simple JSON file or localStorage. Channels + videos warrant SQLite if building native.
6. **No Shorts filtering**: RSS feeds generally don't include Shorts, but you can additionally filter by duration < 60s if needed once you pull duration from the Data API.
