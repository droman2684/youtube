import { useAppStore } from '@renderer/state/store'
import FeedScreen from '@renderer/components/screens/FeedScreen'
import QueueScreen from '@renderer/components/screens/QueueScreen'
import ChannelsScreen from '@renderer/components/screens/ChannelsScreen'
import AddChannelScreen from '@renderer/components/screens/AddChannelScreen'
import PlayerScreen from '@renderer/components/screens/PlayerScreen'
import styles from './MainContent.module.css'

function MainContent(): React.JSX.Element {
  const view = useAppStore((s) => s.view)

  const screen = (() => {
    switch (view) {
      case 'feed':
        return <FeedScreen />
      case 'queue':
        return <QueueScreen />
      case 'channels':
        return <ChannelsScreen />
      case 'add':
        return <AddChannelScreen />
      case 'player':
        return <PlayerScreen />
    }
  })()

  return <div className={styles.root}>{screen}</div>
}

export default MainContent
