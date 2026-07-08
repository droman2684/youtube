import { useMemo } from 'react'
import { useAppStore } from '@renderer/state/store'
import { groupChannels } from '@renderer/utils/groups'
import { InboxIcon, QueueIcon, ChannelsIcon, PlayTriangleIcon } from '@renderer/components/ui/icons'
import styles from './Sidebar.module.css'

function Sidebar(): React.JSX.Element {
  const view = useAppStore((s) => s.view)
  const selectedChannelId = useAppStore((s) => s.selectedChannelId)
  const channels = useAppStore((s) => s.channels)
  const videos = useAppStore((s) => s.videos)
  const queue = useAppStore((s) => s.queue)
  const goToFeed = useAppStore((s) => s.goToFeed)
  const goToQueue = useAppStore((s) => s.goToQueue)
  const goToChannels = useAppStore((s) => s.goToChannels)
  const goToAdd = useAppStore((s) => s.goToAdd)
  const toggleChannelFilter = useAppStore((s) => s.toggleChannelFilter)

  const unwatchedByChannel = useMemo(() => {
    const map = new Map<string, number>()
    for (const v of videos) {
      if (v.watched) continue
      map.set(v.channelId, (map.get(v.channelId) ?? 0) + 1)
    }
    return map
  }, [videos])

  const totalUnwatched = useMemo(() => videos.filter((v) => !v.watched).length, [videos])
  const groups = useMemo(() => groupChannels(channels), [channels])

  const inboxActive = view === 'feed' || view === 'player'
  const channelsActive = view === 'channels' || view === 'add'

  return (
    <div className={styles.sidebar}>
      <div className={styles.logoRow}>
        <div className={styles.logoMark}>
          <PlayTriangleIcon size={12} />
        </div>
        <span className={styles.wordmark}>Empire YT</span>
      </div>

      <div className={styles.nav}>
        <div className={`${styles.navItem} ${inboxActive ? styles.navItemActive : ''}`} onClick={goToFeed}>
          <InboxIcon />
          <span className={styles.navLabel}>Inbox</span>
          {totalUnwatched > 0 && <span className={styles.badgeOrange}>{totalUnwatched}</span>}
        </div>
        <div
          className={`${styles.navItem} ${view === 'queue' ? styles.navItemActive : ''}`}
          onClick={goToQueue}
        >
          <QueueIcon />
          <span className={styles.navLabel}>Queue</span>
          {queue.length > 0 && <span className={styles.badgeMuted}>{queue.length}</span>}
        </div>
        <div
          className={`${styles.navItem} ${channelsActive ? styles.navItemActive : ''}`}
          onClick={goToChannels}
        >
          <ChannelsIcon />
          <span className={styles.navLabel}>Channels</span>
        </div>
      </div>

      <div className={styles.divider} />

      <div className={`${styles.channelList} sidebarScroll`}>
        {groups.map(({ group, channels: groupChannelsList }) => (
          <div key={group}>
            <div className={styles.groupHeader}>{group}</div>
            {groupChannelsList.map((channel) => {
              const unwatched = unwatchedByChannel.get(channel.id) ?? 0
              const selected = selectedChannelId === channel.id && inboxActive
              return (
                <div
                  key={channel.id}
                  className={`${styles.channelRow} ${selected ? styles.channelRowActive : ''}`}
                  onClick={() => toggleChannelFilter(channel.id)}
                >
                  <div className={styles.channelDot} style={{ background: channel.color }} />
                  <span className={styles.channelName}>{channel.name}</span>
                  {unwatched > 0 && <span className={styles.channelCount}>{unwatched}</span>}
                </div>
              )
            })}
          </div>
        ))}
      </div>

      <div className={styles.addSection}>
        <div className={styles.addButton} onClick={goToAdd}>
          <span className={styles.addPlus}>+</span>
          <span>Add Channel</span>
        </div>
      </div>
    </div>
  )
}

export default Sidebar
