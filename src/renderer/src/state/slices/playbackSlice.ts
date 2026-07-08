import type { StateCreator } from 'zustand'
import type { AppState } from '../store'

export interface PlaybackSlice {
  positions: Record<string, number> // videoId -> seconds, for resuming playback
  loadPositions: () => Promise<void>
  savePosition: (videoId: string, seconds: number) => void
}

export const createPlaybackSlice: StateCreator<AppState, [], [], PlaybackSlice> = (set, get) => ({
  positions: {},

  loadPositions: async () => {
    const positions = await window.api.playback.getAllPositions()
    set({ positions })
  },

  savePosition: (videoId, seconds) => {
    set({ positions: { ...get().positions, [videoId]: seconds } })
    window.api.playback.savePosition(videoId, seconds)
  }
})
