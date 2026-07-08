import type { StateCreator } from 'zustand'
import type { Video } from '@renderer/types'
import type { AppState } from '../store'

export interface VideosSlice {
  videos: Video[]
  videosLoading: boolean
  loadVideos: () => Promise<void>
  upsertVideos: (videos: Video[]) => void
  removeVideosForChannel: (channelId: string) => void
  markWatched: (videoId: string, watched: boolean) => void
  markAllWatched: (videoIds: string[], watched?: boolean) => void
  setDuration: (videoId: string, durationSec: number) => void
}

export const createVideosSlice: StateCreator<AppState, [], [], VideosSlice> = (set, get) => ({
  videos: [],
  videosLoading: false,

  loadVideos: async () => {
    set({ videosLoading: true })
    try {
      const videos = await window.api.videos.listAll()
      set({ videos })
    } finally {
      set({ videosLoading: false })
    }
  },

  upsertVideos: (fresh) => {
    const byId = new Map(get().videos.map((v) => [v.id, v]))
    for (const v of fresh) byId.set(v.id, v)
    set({ videos: Array.from(byId.values()) })
  },

  removeVideosForChannel: (channelId) => {
    set({ videos: get().videos.filter((v) => v.channelId !== channelId) })
  },

  markWatched: (videoId, watched) => {
    set({ videos: get().videos.map((v) => (v.id === videoId ? { ...v, watched } : v)) })
    window.api.videos.markWatched(videoId, watched)
  },

  markAllWatched: (videoIds, watched = true) => {
    const idSet = new Set(videoIds)
    set({ videos: get().videos.map((v) => (idSet.has(v.id) ? { ...v, watched } : v)) })
    window.api.videos.markAllWatched(videoIds, watched)
  },

  setDuration: (videoId, durationSec) => {
    const current = get().videos.find((v) => v.id === videoId)
    if (!current || current.durationSec === durationSec) return
    set({ videos: get().videos.map((v) => (v.id === videoId ? { ...v, durationSec } : v)) })
    window.api.videos.setDuration(videoId, durationSec)
  }
})
