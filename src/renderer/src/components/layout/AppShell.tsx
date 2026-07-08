import Sidebar from './Sidebar'
import MainContent from './MainContent'
import MiniPlayerBar from '@renderer/components/player/MiniPlayerBar'
import PlayerHost from '@renderer/components/player/PlayerHost'
import { PlayerSlotsProvider } from '@renderer/state/playerSlots'
import styles from './AppShell.module.css'

function AppShell(): React.JSX.Element {
  return (
    <PlayerSlotsProvider>
      <div className={styles.root}>
        <Sidebar />
        <MainContent />
      </div>
      <MiniPlayerBar />
      <PlayerHost />
    </PlayerSlotsProvider>
  )
}

export default AppShell
