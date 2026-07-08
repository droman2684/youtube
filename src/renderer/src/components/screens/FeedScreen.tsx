import { useMemo } from 'react'
import { useAppStore } from '@renderer/state/store'
import type { Channel, Video } from '@renderer/types'
import VideoThumb from '@renderer/components/ui/VideoThumb'
import { timeAgo } from '@renderer/utils/timeAgo'
import { formatDuration } from '@renderer/utils/formatDuration'
import styles from './FeedScreen.module.css'

interface VideoCardProps {
  video: Video
  channel: Channel
  queued: boolean
  progress: number
  onPlay: () => void
  onToggleQueue: () => void
  onToggleWatched: () => void
}

function VideoCard({
  video,
  channel,
  queued,
  progress,
  onPlay,
  onToggleQueue,
  onToggleWatched
}: VideoCardProps): React.JSX.Element {
  const watched = video.watched
  return (
    <div className={`${styles.card} ${watched ? styles.cardWatched : ''}`}>
      <div className={`${styles.dot} ${watched ? styles.dotWatched : ''}`} />
      <VideoThumb
        color={channel.color}
        artworkUrl={channel.customArtworkUrl}
        width={136}
        height={76}
        onClick={onPlay}
        progress={progress}
        durationLabel={video.durationSec != null ? formatDuration(video.durationSec) : undefined}
      />
      <div className={styles.content}>
        <div className={`${styles.title} ${watched ? styles.titleWatched : ''}`} onClick={onPlay}>
          {video.title}
        </div>
        <div className={styles.meta}>
          <span style={{ color: channel.color, fontWeight: 500 }}>{channel.name}</span>
          {video.durationSec != null && (
            <>
              <span className={styles.metaDot}>·</span>
              <span>{formatDuration(video.durationSec)}</span>
            </>
          )}
          <span className={styles.metaDot}>·</span>
          <span>{timeAgo(video.publishedIso)}</span>
        </div>
      </div>
      <div className={styles.actions}>
        <button className={`${styles.queueBtn} ${queued ? styles.queueBtnActive : ''}`} onClick={onToggleQueue}>
          {queued ? '✓ Queued' : '+ Queue'}
        </button>
        <button className={`${styles.watchBtn} ${watched ? styles.watchBtnActive : ''}`} onClick={onToggleWatched}>
          {watched ? '↺ Mark Unplayed' : '✓ Mark Played'}
        </button>
      </div>
    </div>
  )
}

function FeedScreen(): React.JSX.Element {
  const channels = useAppStore((s) => s.channels)
  const videos = useAppStore((s) => s.videos)
  const queue = useAppStore((s) => s.queue)
  const selectedChannelId = useAppStore((s) => s.selectedChannelId)
  const filter = useAppStore((s) => s.filter)
  const clearChannel = useAppStore((s) => s.clearChannel)
  const setFilter = useAppStore((s) => s.setFilter)
  const playVideo = useAppStore((s) => s.playVideo)
  const toggleQueue = useAppStore((s) => s.toggleQueue)
  const markWatched = useAppStore((s) => s.markWatched)
  const markAllWatched = useAppStore((s) => s.markAllWatched)
  const positions = useAppStore((s) => s.positions)

  const chMap = useMemo(() => new Map(channels.map((c) => [c.id, c])), [channels])
  const selectedChannel = selectedChannelId ? chMap.get(selectedChannelId) : undefined

  const feedVideos = useMemo(() => {
    let list = videos
    if (selectedChannelId) list = list.filter((v) => v.channelId === selectedChannelId)
    if (filter === 'unwatched') list = list.filter((v) => !v.watched)
    return [...list].sort((a, b) => (a.publishedIso < b.publishedIso ? 1 : -1))
  }, [videos, selectedChannelId, filter])

  const emptyFeed = feedVideos.length === 0
  const unwatchedIds = useMemo(() => feedVideos.filter((v) => !v.watched).map((v) => v.id), [feedVideos])

  return (
    <div className={styles.screen}>
      <div className={styles.header}>
        {selectedChannel && (
          <span className={styles.backLink} onClick={clearChannel}>
            ← All
          </span>
        )}
        <h1 className={styles.title}>{selectedChannel ? selectedChannel.name : 'Inbox'}</h1>
        <div className={styles.headerRight}>
          {unwatchedIds.length > 0 && (
            <span className={styles.markAllLink} onClick={() => markAllWatched(unwatchedIds)}>
              Mark all as played
            </span>
          )}
          <div className={styles.filterPills}>
            <div
              className={`${styles.filterPill} ${filter === 'unwatched' ? styles.filterPillActive : ''}`}
              onClick={() => setFilter('unwatched')}
            >
              Unwatched
            </div>
            <div
              className={`${styles.filterPill} ${filter === 'all' ? styles.filterPillActive : ''}`}
              onClick={() => setFilter('all')}
            >
              All
            </div>
          </div>
        </div>
      </div>

      <div className={styles.list}>
        {emptyFeed && (
          <div className={styles.emptyState}>
            <div className={styles.emptyIcon}>✓</div>
            <div className={styles.emptyTitle}>All caught up</div>
            <div className={styles.emptySubtitle}>No unwatched videos in your subscriptions</div>
            {filter === 'unwatched' && (
              <div className={styles.emptyLink} onClick={() => setFilter('all')}>
                Show all videos →
              </div>
            )}
          </div>
        )}
        {feedVideos.map((video) => {
          const channel = chMap.get(video.channelId)
          if (!channel) return null
          const progress = video.durationSec ? (positions[video.id] ?? 0) / video.durationSec : 0
          return (
            <VideoCard
              key={video.id}
              video={video}
              channel={channel}
              queued={queue.includes(video.id)}
              progress={progress}
              onPlay={() => playVideo(video.id)}
              onToggleQueue={() => toggleQueue(video.id)}
              onToggleWatched={() => markWatched(video.id, !video.watched)}
            />
          )
        })}
      </div>
    </div>
  )
}

export default FeedScreen
