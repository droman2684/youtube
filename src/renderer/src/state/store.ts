import { create } from 'zustand'
import { createNavSlice, type NavSlice } from './slices/navSlice'
import { createChannelsSlice, type ChannelsSlice } from './slices/channelsSlice'
import { createVideosSlice, type VideosSlice } from './slices/videosSlice'
import { createQueueSlice, type QueueSlice } from './slices/queueSlice'
import { createAddSlice, type AddSlice } from './slices/addSlice'
import { createPlaybackSlice, type PlaybackSlice } from './slices/playbackSlice'

export type AppState = NavSlice & ChannelsSlice & VideosSlice & QueueSlice & AddSlice & PlaybackSlice

export const useAppStore = create<AppState>()((...a) => ({
  ...createNavSlice(...a),
  ...createChannelsSlice(...a),
  ...createVideosSlice(...a),
  ...createQueueSlice(...a),
  ...createAddSlice(...a),
  ...createPlaybackSlice(...a)
}))
