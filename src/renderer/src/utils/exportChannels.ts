import type { Channel } from '@renderer/types'

export function buildChannelExport(channels: Channel[]): string {
  const lines = channels.map((c) => `- ${c.name} — ${c.handle} — ${c.group}`)
  return `My YouTube channel subscriptions (${channels.length}):\n${lines.join('\n')}\n\nCan you recommend similar YouTube channels I might like?`
}
