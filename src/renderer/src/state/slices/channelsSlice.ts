import type { StateCreator } from 'zustand'
import type { Channel } from '@renderer/types'
import type { AppState } from '../store'

export interface ChannelsSlice {
  channels: Channel[]
  channelsLoading: boolean
  loadChannels: () => Promise<void>
  upsertChannel: (channel: Channel) => void
  removeChannel: (channelId: string) => Promise<void>
  refreshChannel: (channelId: string) => Promise<void>
  setChannelArtwork: (channelId: string, dataUrl: string | null) => Promise<void>
  initChannelUpdates: () => void
}

// StrictMode double-invokes effects in dev, and hydrateApp() itself could in
// principle run twice — without this guard the IPC listener would be
// registered twice and every background refresh would apply its update twice.
let updatesInitialized = false

export const createChannelsSlice: StateCreator<AppState, [], [], ChannelsSlice> = (set, get) => ({
  channels: [],
  channelsLoading: false,

  loadChannels: async () => {
    set({ channelsLoading: true })
    try {
      const channels = await window.api.channels.list()
      set({ channels })
    } finally {
      set({ channelsLoading: false })
    }
  },

  upsertChannel: (channel) => {
    const existing = get().channels
    const idx = existing.findIndex((c) => c.id === channel.id)
    const channels = idx === -1 ? [...existing, channel] : existing.map((c, i) => (i === idx ? channel : c))
    set({ channels })
  },

  removeChannel: async (channelId) => {
    await window.api.channels.remove(channelId)
    set({
      channels: get().channels.filter((c) => c.id !== channelId),
      selectedChannelId: get().selectedChannelId === channelId ? null : get().selectedChannelId
    })
    get().removeVideosForChannel(channelId)
  },

  refreshChannel: async (channelId) => {
    const { channel, videos } = await window.api.channels.refresh(channelId)
    get().upsertChannel(channel)
    get().upsertVideos(videos)
  },

  setChannelArtwork: async (channelId, dataUrl) => {
    const channel = await window.api.channels.setArtwork(channelId, dataUrl)
    get().upsertChannel(channel)
  },

  initChannelUpdates: () => {
    if (updatesInitialized) return
    updatesInitialized = true
    window.api.channels.onUpdated(({ channel, videos }) => {
      get().upsertChannel(channel)
      get().upsertVideos(videos)
    })
  }
})
