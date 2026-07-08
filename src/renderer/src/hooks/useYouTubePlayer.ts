import { useCallback, useEffect, useRef } from 'react'
import { loadYouTubeIframeApi } from '@renderer/utils/youtubeIframeApi'

const SAVE_INTERVAL_MS = 5000

interface UseYouTubePlayerOptions {
  videoId: string | undefined
  getStartSeconds: (videoId: string) => number
  onEnded: (videoId: string) => void
  onTimeUpdate: (videoId: string, seconds: number, durationSeconds: number) => void
}

// Wraps window.YT.Player so callers can just attach the returned ref to a
// container element. The player is created once and video switches reuse it
// via loadVideoById (so "Next in Queue"/queue-panel clicks don't tear down
// and recreate the iframe), while onEnded/onTimeUpdate stay wired to
// whatever the latest video/callbacks are without re-running creation.
//
// The container is deliberately handled via a ref *callback* rather than a
// plain useRef + mount-time effect: this hook's consumer (PlayerHost) can
// render nothing at all until a video is actually playing, so the container
// element may not exist yet on this component's first mount. A callback ref
// fires whenever the element actually appears, not just on first mount.
export function useYouTubePlayer({
  videoId,
  getStartSeconds,
  onEnded,
  onTimeUpdate
}: UseYouTubePlayerOptions): (el: HTMLDivElement | null) => void {
  const playerRef = useRef<YT.Player | null>(null)
  const currentVideoIdRef = useRef<string | null>(null)
  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null)

  const latest = useRef({ videoId, getStartSeconds, onEnded, onTimeUpdate })
  latest.current = { videoId, getStartSeconds, onEnded, onTimeUpdate }

  const saveTime = (): void => {
    const player = playerRef.current
    const id = currentVideoIdRef.current
    if (!player || !id) return
    const seconds = player.getCurrentTime()
    const duration = player.getDuration()
    if (Number.isFinite(seconds)) latest.current.onTimeUpdate(id, seconds, duration)
  }

  const containerRef = useCallback((container: HTMLDivElement | null) => {
    if (!container) {
      // The portaled container itself was unmounted (playback stopped) —
      // React owns this node, but YT.Player replaced its child with an
      // <iframe> — if that node were one React put in its own virtual tree,
      // React's unmount cleanup would try to remove a node that's no longer
      // there and throw. Giving YT.Player a plain DOM node created outside
      // React (appended into the container) keeps that swap invisible to
      // React's reconciliation, and destroy() below cleans it up first.
      if (intervalRef.current) clearInterval(intervalRef.current)
      intervalRef.current = null
      saveTime()
      playerRef.current?.destroy()
      playerRef.current = null
      currentVideoIdRef.current = null
      return
    }

    if (playerRef.current) return // player already exists — just a portal move, not a real mount

    const inner = document.createElement('div')
    container.appendChild(inner)

    loadYouTubeIframeApi().then(() => {
      if (playerRef.current) return
      const initialId = latest.current.videoId
      if (!initialId) return

      currentVideoIdRef.current = initialId
      playerRef.current = new window.YT.Player(inner, {
        videoId: initialId,
        width: '100%',
        height: '100%',
        playerVars: {
          start: Math.floor(latest.current.getStartSeconds(initialId)),
          rel: 0,
          modestbranding: 1
        },
        events: {
          onStateChange: (event) => {
            if (event.data === window.YT.PlayerState.ENDED) {
              const id = currentVideoIdRef.current
              if (intervalRef.current) clearInterval(intervalRef.current)
              intervalRef.current = null
              if (id) latest.current.onEnded(id)
            } else if (event.data === window.YT.PlayerState.PLAYING) {
              if (!intervalRef.current) intervalRef.current = setInterval(saveTime, SAVE_INTERVAL_MS)
            } else {
              if (intervalRef.current) clearInterval(intervalRef.current)
              intervalRef.current = null
              saveTime()
            }
          }
        }
      })
    })
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  useEffect(() => {
    const player = playerRef.current
    if (!player || !videoId || currentVideoIdRef.current === videoId) return
    saveTime()
    currentVideoIdRef.current = videoId
    player.loadVideoById(videoId, Math.floor(getStartSeconds(videoId)))
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [videoId])

  return containerRef
}
