import { useMemo } from 'react'
import { useAppStore } from '@renderer/state/store'
import VideoThumb from '@renderer/components/ui/VideoThumb'
import { GripIcon } from '@renderer/components/ui/icons'
import { formatDuration } from '@renderer/utils/formatDuration'
import styles from './QueueScreen.module.css'

function QueueScreen(): React.JSX.Element {
  const channels = useAppStore((s) => s.channels)
  const videos = useAppStore((s) => s.videos)
  const queue = useAppStore((s) => s.queue)
  const nowPlayingId = useAppStore((s) => s.nowPlayingId)
  const playVideo = useAppStore((s) => s.playVideo)
  const removeFromQueue = useAppStore((s) => s.removeFromQueue)
  const queueDragId = useAppStore((s) => s.queueDragId)
  const queueDragOverId = useAppStore((s) => s.queueDragOverId)
  const setQueueDragId = useAppStore((s) => s.setQueueDragId)
  const setQueueDragOverId = useAppStore((s) => s.setQueueDragOverId)
  const reorderQueue = useAppStore((s) => s.reorderQueue)
  const positions = useAppStore((s) => s.positions)

  const chMap = useMemo(() => new Map(channels.map((c) => [c.id, c])), [channels])
  const videoMap = useMemo(() => new Map(videos.map((v) => [v.id, v])), [videos])

  const queueItems = queue.map((id) => videoMap.get(id)).filter((v) => v !== undefined)

  return (
    <div className={styles.screen}>
      <div className={styles.header}>
        <h1 className={styles.title}>Queue</h1>
        <div className={styles.subtitle}>{queue.length} videos · plays in order</div>
      </div>

      <div className={styles.list}>
        {queueItems.length === 0 && (
          <div className={styles.emptyState}>
            <div className={styles.emptyIcon}>☰</div>
            <div className={styles.emptyTitle}>Queue is empty</div>
            <div className={styles.emptySubtitle}>Add videos from your Inbox to watch in order</div>
          </div>
        )}
        {queueItems.map((video, idx) => {
          const channel = chMap.get(video.channelId)
          if (!channel) return null
          const isNowPlaying = nowPlayingId === video.id
          const isDragging = queueDragId === video.id
          const isDropTarget = queueDragOverId === video.id && queueDragId !== video.id
          const progress = video.durationSec ? (positions[video.id] ?? 0) / video.durationSec : 0
          return (
            <div
              key={video.id}
              className={`${styles.card} ${isNowPlaying ? styles.cardActive : ''} ${isDragging ? styles.cardDragging : ''} ${isDropTarget ? styles.cardDropTarget : ''}`}
              onDragOver={(e) => {
                e.preventDefault()
                if (queueDragId && queueDragOverId !== video.id) setQueueDragOverId(video.id)
              }}
              onDrop={(e) => {
                e.preventDefault()
                if (queueDragId) reorderQueue(queueDragId, video.id)
              }}
              onDragEnd={() => {
                setQueueDragId(null)
                setQueueDragOverId(null)
              }}
            >
              <span
                className={styles.grip}
                draggable
                onDragStart={(e) => {
                  e.dataTransfer.effectAllowed = 'move'
                  setQueueDragId(video.id)
                }}
              >
                <GripIcon />
              </span>
              <div className={styles.index}>{idx + 1}</div>
              <VideoThumb
                color={channel.color}
                artworkUrl={channel.customArtworkUrl}
                width={90}
                height={50}
                radius={4}
                overlaySize={24}
                playSize={10}
                onClick={() => playVideo(video.id)}
                progress={progress}
                durationLabel={video.durationSec != null ? formatDuration(video.durationSec) : undefined}
              />
              <div className={styles.content}>
                <div className={styles.videoTitle}>{video.title}</div>
                <div className={styles.videoMeta}>
                  {channel.name} · {video.durationSec != null ? formatDuration(video.durationSec) : '—'}
                </div>
                {isNowPlaying && <div className={styles.npBadge}>Now Playing</div>}
              </div>
              <div className={styles.actions}>
                <button className={styles.removeBtn} onClick={() => removeFromQueue(video.id)}>
                  Remove
                </button>
                <button className={styles.playBtn} onClick={() => playVideo(video.id)}>
                  Play
                </button>
              </div>
            </div>
          )
        })}
      </div>
    </div>
  )
}

export default QueueScreen
