import { useMemo, useState } from 'react'
import { useAppStore } from '@renderer/state/store'
import { groupChannels } from '@renderer/utils/groups'
import { buildChannelExport } from '@renderer/utils/exportChannels'
import ChannelAvatar from '@renderer/components/ui/ChannelAvatar'
import { GearIcon, CopyIcon, CheckIcon } from '@renderer/components/ui/icons'
import ChannelSettingsModal from '@renderer/components/modals/ChannelSettingsModal'
import type { Channel } from '@renderer/types'
import styles from './ChannelsScreen.module.css'

interface ChannelCardProps {
  channel: Channel
  unwatched: number
  onSelect: () => void
  onOpenSettings: () => void
}

function ChannelCard({ channel, unwatched, onSelect, onOpenSettings }: ChannelCardProps): React.JSX.Element {
  return (
    <div className={styles.card} onClick={onSelect}>
      <ChannelAvatar
        name={channel.name}
        color={channel.color}
        artworkUrl={channel.customArtworkUrl}
        size={40}
        radius={9}
        fontSize={18}
      />
      <div className={styles.info}>
        <div className={styles.name}>{channel.name}</div>
        <div className={styles.handle}>{channel.handle}</div>
      </div>
      {unwatched > 0 && <div className={styles.badge}>{unwatched} new</div>}
      <button
        className={styles.settingsBtn}
        onClick={(e) => {
          e.stopPropagation()
          onOpenSettings()
        }}
        title={`${channel.name} settings`}
      >
        <GearIcon />
      </button>
    </div>
  )
}

function ChannelsScreen(): React.JSX.Element {
  const channels = useAppStore((s) => s.channels)
  const videos = useAppStore((s) => s.videos)
  const goToAdd = useAppStore((s) => s.goToAdd)
  const filterByChannel = useAppStore((s) => s.filterByChannel)
  const [settingsChannelId, setSettingsChannelId] = useState<string | null>(null)
  const [copied, setCopied] = useState(false)

  const handleExport = async (): Promise<void> => {
    await navigator.clipboard.writeText(buildChannelExport(channels))
    setCopied(true)
    setTimeout(() => setCopied(false), 1500)
  }

  const unwatchedByChannel = useMemo(() => {
    const map = new Map<string, number>()
    for (const v of videos) {
      if (v.watched) continue
      map.set(v.channelId, (map.get(v.channelId) ?? 0) + 1)
    }
    return map
  }, [videos])

  const groups = useMemo(() => groupChannels(channels), [channels])
  const settingsChannel = settingsChannelId ? channels.find((c) => c.id === settingsChannelId) : undefined

  return (
    <div className={styles.screen}>
      <div className={styles.header}>
        <h1 className={styles.title}>Channels</h1>
        <div className={styles.headerActions}>
          {channels.length > 0 && (
            <button
              className={styles.exportBtn}
              onClick={handleExport}
              title="Copy subscription list to clipboard — paste it to Claude for recommendations"
            >
              {copied ? <CheckIcon /> : <CopyIcon />}
            </button>
          )}
          <button className={styles.addButton} onClick={goToAdd}>
            + Add Channel
          </button>
        </div>
      </div>

      <div className={styles.content}>
        {groups.map(({ group, channels: groupChannelsList }) => (
          <div key={group}>
            <div className={styles.groupHeader}>{group}</div>
            {groupChannelsList.map((channel) => (
              <ChannelCard
                key={channel.id}
                channel={channel}
                unwatched={unwatchedByChannel.get(channel.id) ?? 0}
                onSelect={() => filterByChannel(channel.id)}
                onOpenSettings={() => setSettingsChannelId(channel.id)}
              />
            ))}
          </div>
        ))}
        {channels.length === 0 && (
          <div className={styles.emptyState}>
            <div className={styles.emptyTitle}>No channels yet</div>
            <div className={styles.emptySubtitle}>Add a YouTube channel to start building your feed</div>
          </div>
        )}
      </div>

      {settingsChannel && (
        <ChannelSettingsModal channel={settingsChannel} onClose={() => setSettingsChannelId(null)} />
      )}
    </div>
  )
}

export default ChannelsScreen
