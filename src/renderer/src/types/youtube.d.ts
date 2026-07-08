// Minimal ambient types for the YouTube IFrame Player API (loaded at runtime
// from https://www.youtube.com/iframe_api) — no @types package exists for it.
// No imports/exports here so this stays a global ambient script file — adding
// `export {}` would turn it into a module and scope `namespace YT` locally.
declare namespace YT {
  enum PlayerState {
    UNSTARTED = -1,
    ENDED = 0,
    PLAYING = 1,
    PAUSED = 2,
    BUFFERING = 3,
    CUED = 5
  }

  interface PlayerEvent {
    target: Player
  }

  interface OnStateChangeEvent extends PlayerEvent {
    data: PlayerState
  }

  interface PlayerOptions {
    videoId?: string
    width?: string | number
    height?: string | number
    playerVars?: Record<string, string | number>
    events?: {
      onReady?: (event: PlayerEvent) => void
      onStateChange?: (event: OnStateChangeEvent) => void
    }
  }

  class Player {
    constructor(elementOrId: HTMLElement | string, options: PlayerOptions)
    getCurrentTime(): number
    getDuration(): number
    seekTo(seconds: number, allowSeekAhead: boolean): void
    loadVideoById(videoId: string, startSeconds?: number): void
    destroy(): void
  }
}

interface Window {
  YT: typeof YT
  onYouTubeIframeAPIReady: (() => void) | undefined
}
