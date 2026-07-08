import type { StateCreator } from 'zustand'
import type { AppState } from '../store'

export interface QueueSlice {
  queue: string[] // videoIds, in play order
  queueDragId: string | null
  queueDragOverId: string | null
  loadQueue: () => Promise<void>
  toggleQueue: (videoId: string) => void
  removeFromQueue: (videoId: string) => void
  setQueueDragId: (id: string | null) => void
  setQueueDragOverId: (id: string | null) => void
  reorderQueue: (fromVideoId: string, toVideoId: string) => void
}

function persistQueue(queue: string[]): void {
  window.api.queue.set(queue)
}

export const createQueueSlice: StateCreator<AppState, [], [], QueueSlice> = (set, get) => ({
  queue: [],
  queueDragId: null,
  queueDragOverId: null,

  loadQueue: async () => {
    const queue = await window.api.queue.get()
    set({ queue })
  },

  toggleQueue: (videoId) => {
    const current = get().queue
    const queue = current.includes(videoId)
      ? current.filter((id) => id !== videoId)
      : [...current, videoId]
    set({ queue })
    persistQueue(queue)
  },

  removeFromQueue: (videoId) => {
    const queue = get().queue.filter((id) => id !== videoId)
    set({ queue })
    persistQueue(queue)
  },

  setQueueDragId: (id) => set({ queueDragId: id }),
  setQueueDragOverId: (id) => set({ queueDragOverId: id }),

  // Takes video ids rather than array indices deliberately — dragging a row
  // that came from a filtered/sorted view means its display index doesn't
  // line up with this array's real index. IDs are unambiguous either way.
  reorderQueue: (fromVideoId, toVideoId) => {
    if (fromVideoId === toVideoId) {
      set({ queueDragId: null, queueDragOverId: null })
      return
    }
    const current = get().queue
    const fromIdx = current.indexOf(fromVideoId)
    if (fromIdx === -1 || current.indexOf(toVideoId) === -1) {
      set({ queueDragId: null, queueDragOverId: null })
      return
    }
    const arr = [...current]
    arr.splice(fromIdx, 1)
    const insertAt = arr.indexOf(toVideoId)
    arr.splice(insertAt, 0, fromVideoId)
    set({ queue: arr, queueDragId: null, queueDragOverId: null })
    persistQueue(arr)
  }
})
