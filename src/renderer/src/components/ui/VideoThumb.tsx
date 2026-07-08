import { PlayTriangleIcon } from './icons'
import styles from './VideoThumb.module.css'

interface VideoThumbProps {
  color: string
  width: number
  height: number
  radius?: number
  playSize?: number
  overlaySize?: number
  onClick?: () => void
  progress?: number // 0-1 fraction watched; renders a thin bar at the bottom when > 0
  durationLabel?: string // e.g. "12:22" — rendered as a YouTube-style corner badge
  artworkUrl?: string | null // channel cover art; falls back to the color gradient when absent
}

function VideoThumb({
  color,
  width,
  height,
  radius = 5,
  playSize = 11,
  overlaySize = 28,
  onClick,
  progress,
  durationLabel,
  artworkUrl
}: VideoThumbProps): React.JSX.Element {
  const showProgress = typeof progress === 'number' && progress > 0.01

  return (
    <div
      className={styles.thumb}
      onClick={onClick}
      style={{
        width,
        height,
        borderRadius: radius,
        cursor: onClick ? 'pointer' : undefined,
        background: artworkUrl
          ? `url("${artworkUrl}") center / cover no-repeat, linear-gradient(135deg, ${color}44 0%, ${color}AA 100%)`
          : `linear-gradient(135deg, ${color}44 0%, ${color}AA 100%)`
      }}
    >
      <div
        className={styles.overlay}
        style={{ width: overlaySize, height: overlaySize, borderRadius: overlaySize / 2 }}
      >
        <PlayTriangleIcon size={playSize} />
      </div>
      {durationLabel && <div className={styles.durationBadge}>{durationLabel}</div>}
      {showProgress && (
        <div className={styles.progressTrack}>
          <div className={styles.progressFill} style={{ width: `${Math.min(progress, 1) * 100}%` }} />
        </div>
      )}
    </div>
  )
}

export default VideoThumb
