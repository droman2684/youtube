import type { StateCreator } from 'zustand'
import type { View, Filter } from '@renderer/types'
import type { AppState } from '../store'

export interface NavSlice {
  view: View
  filter: Filter
  selectedChannelId: string | null
  nowPlayingId: string | null
  goToFeed: () => void
  goToQueue: () => void
  goToChannels: () => void
  goToAdd: () => void
  toggleChannelFilter: (channelId: string) => void
  filterByChannel: (channelId: string) => void
  clearChannel: () => void
  setFilter: (filter: Filter) => void
  playVideo: (videoId: string) => void
  closePlayer: () => void
  stopPlayer: () => void
}

export const createNavSlice: StateCreator<AppState, [], [], NavSlice> = (set, get) => ({
  view: 'feed',
  filter: 'unwatched',
  selectedChannelId: null,
  nowPlayingId: null,

  goToFeed: () => set({ view: 'feed' }),
  goToQueue: () => set({ view: 'queue' }),
  goToChannels: () => set({ view: 'channels', selectedChannelId: null }),
  goToAdd: () => {
    get().resetAddFlow()
    set({ view: 'add' })
  },

  // Sidebar rows toggle: clicking the already-selected channel deselects it.
  toggleChannelFilter: (channelId) => {
    const current = get().selectedChannelId
    set({ selectedChannelId: current === channelId ? null : channelId, view: 'feed' })
  },

  // Channel library cards always select (no toggle-off).
  filterByChannel: (channelId) => set({ selectedChannelId: channelId, view: 'feed' }),

  clearChannel: () => set({ selectedChannelId: null }),
  setFilter: (filter) => set({ filter }),

  playVideo: (videoId) => set({ nowPlayingId: videoId, view: 'player' }),
  closePlayer: () => set({ view: 'feed' }),
  // Actually stops playback (unlike closePlayer, which just navigates away
  // while leaving the video playing in the mini-player).
  stopPlayer: () => set({ nowPlayingId: null })
})
