import type { Channel, ChannelLookupResult, Video } from './types'

export const IPC_CHANNELS = {
  CHANNELS_LIST: 'channels:list',
  CHANNELS_LOOKUP: 'channels:lookup',
  CHANNELS_ADD: 'channels:add',
  CHANNELS_REMOVE: 'channels:remove',
  CHANNELS_REFRESH: 'channels:refresh',
  CHANNELS_REFRESH_ALL: 'channels:refreshAll',
  CHANNELS_SET_ARTWORK: 'channels:setArtwork',

  VIDEOS_LIST_ALL: 'videos:listAll',
  VIDEOS_MARK_WATCHED: 'videos:markWatched',
  VIDEOS_MARK_ALL_WATCHED: 'videos:markAllWatched',
  VIDEOS_SET_DURATION: 'videos:setDuration',

  QUEUE_GET: 'queue:get',
  QUEUE_SET: 'queue:set',

  PLAYBACK_SAVE_POSITION: 'playback:savePosition',
  PLAYBACK_GET_ALL_POSITIONS: 'playback:getAllPositions',

  CHANNELS_UPDATED_EVENT: 'channels:updated'
} as const

export interface AddChannelResult {
  channel: Channel
  videos: Video[]
}

export interface RefreshResult {
  channel: Channel
  videos: Video[]
  newVideoCount: number
}

export interface RefreshAllResult {
  results: { channelId: string; newVideoCount: number }[]
}

export interface ChannelsUpdatedPayload {
  channel: Channel
  videos: Video[]
}

export interface ChannelsApi {
  channels: {
    list(): Promise<Channel[]>
    lookup(input: string): Promise<ChannelLookupResult>
    add(lookup: ChannelLookupResult, group: string): Promise<AddChannelResult>
    remove(channelId: string): Promise<void>
    refresh(channelId: string): Promise<RefreshResult>
    refreshAll(): Promise<RefreshAllResult>
    setArtwork(channelId: string, dataUrl: string | null): Promise<Channel>
    onUpdated(callback: (payload: ChannelsUpdatedPayload) => void): () => void
  }
  videos: {
    listAll(): Promise<Video[]>
    markWatched(videoId: string, watched: boolean): Promise<void>
    markAllWatched(videoIds: string[], watched: boolean): Promise<void>
    setDuration(videoId: string, durationSec: number): Promise<void>
  }
  queue: {
    get(): Promise<string[]>
    set(videoIds: string[]): Promise<void>
  }
  playback: {
    savePosition(videoId: string, positionSec: number): Promise<void>
    getAllPositions(): Promise<Record<string, number>>
  }
}
