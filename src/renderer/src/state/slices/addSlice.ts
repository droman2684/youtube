import type { StateCreator } from 'zustand'
import type { AddStep, ChannelLookupResult } from '@renderer/types'
import type { AppState } from '../store'

export interface AddSlice {
  addStep: AddStep
  addUrl: string
  addGroup: string
  addError: string | null
  lookupResult: ChannelLookupResult | null
  setAddUrl: (value: string) => void
  setAddGroup: (value: string) => void
  resetAddFlow: () => void
  lookupChannel: () => Promise<void>
  confirmAdd: () => Promise<void>
  cancelAdd: () => void
}

export const createAddSlice: StateCreator<AppState, [], [], AddSlice> = (set, get) => ({
  addStep: 'input',
  addUrl: '',
  addGroup: 'General',
  addError: null,
  lookupResult: null,

  setAddUrl: (value) => set({ addUrl: value }),
  setAddGroup: (value) => set({ addGroup: value }),

  resetAddFlow: () =>
    set({ addStep: 'input', addUrl: '', addGroup: 'General', addError: null, lookupResult: null }),

  lookupChannel: async () => {
    const { addUrl } = get()
    if (!addUrl.trim()) return
    set({ addStep: 'loading', addError: null })
    try {
      const lookupResult = await window.api.channels.lookup(addUrl)
      set({ addStep: 'preview', lookupResult })
    } catch (err) {
      set({
        addStep: 'input',
        addError: err instanceof Error ? err.message : 'Could not find that channel'
      })
    }
  },

  confirmAdd: async () => {
    const { lookupResult, addGroup } = get()
    if (!lookupResult) return
    const { channel, videos } = await window.api.channels.add(lookupResult, addGroup)
    get().upsertChannel(channel)
    get().upsertVideos(videos)
    get().resetAddFlow()
    set({ view: 'channels' })
  },

  cancelAdd: () => {
    get().resetAddFlow()
    set({ view: 'channels' })
  }
})
