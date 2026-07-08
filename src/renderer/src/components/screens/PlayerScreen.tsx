import { useMemo } from 'react'
import { useAppStore } from '@renderer/state/store'
import ChannelAvatar from '@renderer/components/ui/ChannelAvatar'
import VideoThumb from '@renderer/components/ui/VideoThumb'
import { timeAgo } from '@renderer/utils/timeAgo'
import { formatDuration } from '@renderer/utils/formatDuration'
import { useBigSlotRef } from '@renderer/state/playerSlots'
import styles from './PlayerScreen.module.css'

function PlayerScreen(): React.JSX.Element {
  const channels = useAppStore((s) => s.channels)
  const videos = useAppStore((s) => s.videos)
  const queue = useAppStore((s) => s.queue)
  const nowPlayingId = useAppStore((s) => s.nowPlayingId)
  const closePlayer = useAppStore((s) => s.closePlayer)
  const playVideo = useAppStore((s) => s.playVideo)
  const markWatched = useAppStore((s) => s.markWatched)
  const positions = useAppStore((s) => s.positions)

  const chMap = useMemo(() => new Map(channels.map((c) => [c.id, c])), [channels])
  const videoMap = useMemo(() => new Map(videos.map((v) => [v.id, v])), [videos])

  const npVideo = nowPlayingId ? videoMap.get(nowPlayingId) : undefined
  const npChannel = npVideo ? chMap.get(npVideo.channelId) : undefined

  const npQueueIdx = nowPlayingId ? queue.indexOf(nowPlayingId) : -1
  const nextId = npQueueIdx >= 0 && npQueueIdx < queue.length - 1 ? queue[npQueueIdx + 1] : null

  const queueItems = queue.map((id) => videoMap.get(id)).filter((v) => v !== undefined)

  // The actual player instance lives in PlayerHost (mounted persistently at
  // the AppShell level) and is portaled into this slot — see
  // state/playerSlots.tsx and components/player/PlayerHost.tsx. That's what
  // lets playback survive navigating to another screen.
  const bigSlotRef = useBigSlotRef()

  if (!npVideo || !npChannel) {
    return (
      <div className={styles.empty}>
        <span className={styles.backLink} onClick={closePlayer}>
          ← Back to Inbox
        </span>
      </div>
    )
  }

  return (
    <div className={styles.screen}>
      <div className={styles.videoArea}>
        <div>
          <span className={styles.backLink} onClick={closePlayer}>
            ← Back to Inbox
          </span>
        </div>

        <div className={styles.iframe} ref={bigSlotRef} />

        <div>
          <h2 className={styles.videoTitle}>{npVideo.title}</h2>
          <div className={styles.channelRow}>
            <ChannelAvatar
              name={npChannel.name}
              color={npChannel.color}
              artworkUrl={npChannel.customArtworkUrl}
              size={24}
              radius={6}
              fontSize={11}
            />
            <span className={styles.channelName}>{npChannel.name}</span>
            {npVideo.durationSec != null && (
              <>
                <span className={styles.dot}>·</span>
                <span>{formatDuration(npVideo.durationSec)}</span>
              </>
            )}
            <span className={styles.dot}>·</span>
            <span>{timeAgo(npVideo.publishedIso)}</span>
          </div>
        </div>

        <div className={styles.actions}>
          <button className={styles.secondaryBtn} onClick={() => markWatched(npVideo.id, true)}>
            ✓ Mark Played
          </button>
          {nextId && (
            <button className={styles.primaryBtn} onClick={() => playVideo(nextId)}>
              Next in Queue →
            </button>
          )}
        </div>
      </div>

      <div className={styles.queuePanel}>
        <div className={styles.queueHeader}>
          <div className={styles.queueTitle}>Up Next</div>
          <div className={styles.queueSubtitle}>{queue.length} in queue</div>
        </div>
        <div className={styles.queueList}>
          {queueItems.map((video) => {
            const channel = chMap.get(video.channelId)
            if (!channel) return null
            const active = video.id === nowPlayingId
            const progress = video.durationSec ? (positions[video.id] ?? 0) / video.durationSec : 0
            return (
              <div
                key={video.id}
                className={`${styles.queueItem} ${active ? styles.queueItemActive : ''}`}
                onClick={() => playVideo(video.id)}
              >
                <VideoThumb
                  color={channel.color}
                  artworkUrl={channel.customArtworkUrl}
                  width={72}
                  height={40}
                  radius={4}
                  overlaySize={22}
                  playSize={10}
                  progress={progress}
                  durationLabel={video.durationSec != null ? formatDuration(video.durationSec) : undefined}
                />
                <div className={styles.queueItemContent}>
                  <div className={styles.queueItemTitle}>{video.title}</div>
                  <div className={styles.queueItemMeta}>
                    {channel.name} · {video.durationSec != null ? formatDuration(video.durationSec) : '—'}
                  </div>
                </div>
              </div>
            )
          })}
        </div>
      </div>
    </div>
  )
}

export default PlayerScreen
