import { createPortal } from 'react-dom'
import { useAppStore } from '@renderer/state/store'
import { usePlayerSlots } from '@renderer/state/playerSlots'
import { useYouTubePlayer } from '@renderer/hooks/useYouTubePlayer'

// Always mounted (as long as something is playing) at the AppShell level, so
// navigating between screens never unmounts this and stops playback. The
// only thing that changes per screen is which slot element the player's DOM
// node is portaled into — see state/playerSlots.tsx.
function PlayerHost(): React.JSX.Element | null {
  const view = useAppStore((s) => s.view)
  const nowPlayingId = useAppStore((s) => s.nowPlayingId)
  const positions = useAppStore((s) => s.positions)
  const savePosition = useAppStore((s) => s.savePosition)
  const setDuration = useAppStore((s) => s.setDuration)
  const markWatched = useAppStore((s) => s.markWatched)
  const removeFromQueue = useAppStore((s) => s.removeFromQueue)
  const { bigSlot, miniSlot } = usePlayerSlots()

  // A video only counts as "fully watched" for auto-queue-removal purposes
  // when it actually reaches the end — a manual "Mark Played" click must
  // never touch the queue, only this natural-completion path does.
  const playerRef = useYouTubePlayer({
    videoId: nowPlayingId ?? undefined,
    getStartSeconds: (id) => positions[id] ?? 0,
    onEnded: (id) => {
      markWatched(id, true)
      removeFromQueue(id)
      savePosition(id, 0)
    },
    onTimeUpdate: (id, seconds, durationSeconds) => {
      savePosition(id, seconds)
      if (Number.isFinite(durationSeconds) && durationSeconds > 0) setDuration(id, durationSeconds)
    }
  })

  if (!nowPlayingId) return null

  const target = view === 'player' ? bigSlot : miniSlot
  if (!target) return null

  return createPortal(<div ref={playerRef} style={{ width: '100%', height: '100%' }} />, target)
}

export default PlayerHost
