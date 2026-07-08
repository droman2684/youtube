import { contextBridge, ipcRenderer } from 'electron'
import { electronAPI } from '@electron-toolkit/preload'
import { IPC_CHANNELS } from '@shared/ipcChannels'
import type { ChannelsApi, ChannelsUpdatedPayload } from '@shared/ipcChannels'

const api: ChannelsApi = {
  channels: {
    list: () => ipcRenderer.invoke(IPC_CHANNELS.CHANNELS_LIST),
    lookup: (input) => ipcRenderer.invoke(IPC_CHANNELS.CHANNELS_LOOKUP, input),
    add: (lookup, group) => ipcRenderer.invoke(IPC_CHANNELS.CHANNELS_ADD, lookup, group),
    remove: (channelId) => ipcRenderer.invoke(IPC_CHANNELS.CHANNELS_REMOVE, channelId),
    refresh: (channelId) => ipcRenderer.invoke(IPC_CHANNELS.CHANNELS_REFRESH, channelId),
    refreshAll: () => ipcRenderer.invoke(IPC_CHANNELS.CHANNELS_REFRESH_ALL),
    setArtwork: (channelId, dataUrl) =>
      ipcRenderer.invoke(IPC_CHANNELS.CHANNELS_SET_ARTWORK, channelId, dataUrl),
    onUpdated: (callback) => {
      const listener = (_event: Electron.IpcRendererEvent, payload: ChannelsUpdatedPayload): void =>
        callback(payload)
      ipcRenderer.on(IPC_CHANNELS.CHANNELS_UPDATED_EVENT, listener)
      return () => ipcRenderer.removeListener(IPC_CHANNELS.CHANNELS_UPDATED_EVENT, listener)
    }
  },
  videos: {
    listAll: () => ipcRenderer.invoke(IPC_CHANNELS.VIDEOS_LIST_ALL),
    markWatched: (videoId, watched) =>
      ipcRenderer.invoke(IPC_CHANNELS.VIDEOS_MARK_WATCHED, videoId, watched),
    markAllWatched: (videoIds, watched) =>
      ipcRenderer.invoke(IPC_CHANNELS.VIDEOS_MARK_ALL_WATCHED, videoIds, watched),
    setDuration: (videoId, durationSec) =>
      ipcRenderer.invoke(IPC_CHANNELS.VIDEOS_SET_DURATION, videoId, durationSec)
  },
  queue: {
    get: () => ipcRenderer.invoke(IPC_CHANNELS.QUEUE_GET),
    set: (videoIds) => ipcRenderer.invoke(IPC_CHANNELS.QUEUE_SET, videoIds)
  },
  playback: {
    savePosition: (videoId, positionSec) =>
      ipcRenderer.invoke(IPC_CHANNELS.PLAYBACK_SAVE_POSITION, videoId, positionSec),
    getAllPositions: () => ipcRenderer.invoke(IPC_CHANNELS.PLAYBACK_GET_ALL_POSITIONS)
  }
}

if (process.contextIsolated) {
  try {
    contextBridge.exposeInMainWorld('electron', electronAPI)
    contextBridge.exposeInMainWorld('api', api)
  } catch (error) {
    console.error(error)
  }
} else {
  // @ts-ignore (define in dts)
  window.electron = electronAPI
  // @ts-ignore (define in dts)
  window.api = api
}
