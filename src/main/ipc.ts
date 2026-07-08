import { ipcMain } from 'electron'
import { IPC_CHANNELS } from '@shared/ipcChannels'
import type { ChannelLookupResult } from '@shared/types'
import { getSnapshot, persist } from './persistence'
import {
  listChannels,
  listVideosAll,
  lookupChannel,
  addChannel,
  removeChannel,
  refreshChannel,
  refreshAllChannels,
  setChannelArtwork,
  markVideoWatched,
  markVideosWatched,
  setVideoDuration
} from './channels'
import { getAllPositions, savePosition } from './playback'

export function registerIpcHandlers(): void {
  ipcMain.handle(IPC_CHANNELS.CHANNELS_LIST, () => listChannels())
  ipcMain.handle(IPC_CHANNELS.CHANNELS_LOOKUP, (_event, input: string) => lookupChannel(input))
  ipcMain.handle(
    IPC_CHANNELS.CHANNELS_ADD,
    (_event, lookup: ChannelLookupResult, group: string) => addChannel(lookup, group)
  )
  ipcMain.handle(IPC_CHANNELS.CHANNELS_REMOVE, (_event, channelId: string) => removeChannel(channelId))
  ipcMain.handle(IPC_CHANNELS.CHANNELS_REFRESH, async (_event, channelId: string) => {
    const { channel, videos, newVideoIds } = await refreshChannel(channelId)
    return { channel, videos, newVideoCount: newVideoIds.length }
  })
  ipcMain.handle(IPC_CHANNELS.CHANNELS_REFRESH_ALL, async () => {
    const results = await refreshAllChannels()
    return { results }
  })
  ipcMain.handle(
    IPC_CHANNELS.CHANNELS_SET_ARTWORK,
    (_event, channelId: string, dataUrl: string | null) => setChannelArtwork(channelId, dataUrl)
  )

  ipcMain.handle(IPC_CHANNELS.VIDEOS_LIST_ALL, () => listVideosAll())
  ipcMain.handle(IPC_CHANNELS.VIDEOS_MARK_WATCHED, (_event, videoId: string, watched: boolean) =>
    markVideoWatched(videoId, watched)
  )
  ipcMain.handle(
    IPC_CHANNELS.VIDEOS_MARK_ALL_WATCHED,
    (_event, videoIds: string[], watched: boolean) => markVideosWatched(videoIds, watched)
  )
  ipcMain.handle(IPC_CHANNELS.VIDEOS_SET_DURATION, (_event, videoId: string, durationSec: number) =>
    setVideoDuration(videoId, durationSec)
  )

  ipcMain.handle(IPC_CHANNELS.QUEUE_GET, () => getSnapshot().queue)
  ipcMain.handle(IPC_CHANNELS.QUEUE_SET, (_event, videoIds: string[]) => {
    getSnapshot().queue = videoIds
    persist()
  })

  ipcMain.handle(IPC_CHANNELS.PLAYBACK_GET_ALL_POSITIONS, () => getAllPositions())
  ipcMain.handle(
    IPC_CHANNELS.PLAYBACK_SAVE_POSITION,
    (_event, videoId: string, positionSec: number) => savePosition(videoId, positionSec)
  )
}
