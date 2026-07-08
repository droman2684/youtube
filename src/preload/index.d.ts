import { ElectronAPI } from '@electron-toolkit/preload'
import type { ChannelsApi } from '@shared/ipcChannels'

declare global {
  interface Window {
    electron: ElectronAPI
    api: ChannelsApi
  }
}
