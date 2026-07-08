import { useMemo } from 'react'
import { useAppStore } from '@renderer/state/store'
import { useMiniSlotRef } from '@renderer/state/playerSlots'
import styles from './MiniPlayerBar.module.css'

// Persistent small player shown on every screen except the full Player
// screen itself (which already shows everything this would duplicate).
// The actual <iframe> lives in PlayerHost and is portaled into the slot div
// below — see state/playerSlots.tsx.
function MiniPlayerBar(): React.JSX.Element | null {
  const view = useAppStore((s) => s.view)
  const nowPlayingId = useAppStore((s) => s.nowPlayingId)
  const channels = useAppStore((s) => s.channels)
  const videos = useAppStore((s) => s.videos)
  const playVideo = useAppStore((s) => s.playVideo)
  const stopPlayer = useAppStore((s) => s.stopPlayer)
  const miniSlotRef = useMiniSlotRef()

  const npVideo = useMemo(() => videos.find((v) => v.id === nowPlayingId), [videos, nowPlayingId])
  const npChannel = useMemo(
    () => (npVideo ? channels.find((c) => c.id === npVideo.channelId) : undefined),
    [channels, npVideo]
  )

  if (!nowPlayingId || view === 'player') return null

  return (
    <div className={styles.bar} onClick={() => playVideo(nowPlayingId)}>
      <div className={styles.videoSlot} ref={miniSlotRef} />
      <div className={styles.info}>
        <div className={styles.title}>{npVideo?.title ?? ''}</div>
        <div className={styles.channel}>{npChannel?.name ?? ''}</div>
      </div>
      <button
        className={styles.closeBtn}
        onClick={(e) => {
          e.stopPropagation()
          stopPlayer()
        }}
        title="Stop playback"
      >
        ×
      </button>
    </div>
  )
}

export default MiniPlayerBar
