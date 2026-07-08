import type { Channel } from '@renderer/types'

export interface ChannelGroup {
  group: string
  channels: Channel[]
}

export function groupChannels(channels: Channel[]): ChannelGroup[] {
  const byGroup = new Map<string, Channel[]>()
  for (const channel of channels) {
    const list = byGroup.get(channel.group) ?? []
    list.push(channel)
    byGroup.set(channel.group, list)
  }
  return Array.from(byGroup.entries())
    .sort(([a], [b]) => a.localeCompare(b))
    .map(([group, groupChannels]) => ({ group, channels: groupChannels }))
}
