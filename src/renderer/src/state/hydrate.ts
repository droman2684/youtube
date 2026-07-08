import { useAppStore } from './store'

export async function hydrateApp(): Promise<void> {
  const store = useAppStore.getState()
  store.initChannelUpdates()
  await Promise.all([store.loadChannels(), store.loadVideos(), store.loadQueue(), store.loadPositions()])
}
