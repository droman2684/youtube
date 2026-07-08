import { useRef, useState } from 'react'
import { useAppStore } from '@renderer/state/store'
import { resizeImageToDataUrl } from '@renderer/utils/imageResize'
import ChannelAvatar from '@renderer/components/ui/ChannelAvatar'
import { CameraIcon } from '@renderer/components/ui/icons'
import type { Channel } from '@renderer/types'
import styles from './ChannelSettingsModal.module.css'

interface ChannelSettingsModalProps {
  channel: Channel
  onClose: () => void
}

function ChannelSettingsModal({ channel, onClose }: ChannelSettingsModalProps): React.JSX.Element {
  const setChannelArtwork = useAppStore((s) => s.setChannelArtwork)
  const removeChannel = useAppStore((s) => s.removeChannel)
  const fileInputRef = useRef<HTMLInputElement>(null)
  const [uploading, setUploading] = useState(false)

  const handleFile = async (e: React.ChangeEvent<HTMLInputElement>): Promise<void> => {
    const file = e.target.files?.[0]
    e.target.value = '' // allow re-selecting the same file next time
    if (!file) return
    setUploading(true)
    try {
      const dataUrl = await resizeImageToDataUrl(file)
      await setChannelArtwork(channel.id, dataUrl)
    } catch (err) {
      console.error('Failed to update channel artwork:', err)
    } finally {
      setUploading(false)
    }
  }

  return (
    <div className={styles.backdrop} onClick={onClose}>
      <div className={styles.modal} onClick={(e) => e.stopPropagation()}>
        <div className={styles.header}>
          <h2 className={styles.title}>Channel Settings</h2>
          <button className={styles.closeBtn} onClick={onClose}>
            ×
          </button>
        </div>

        <div className={styles.body}>
          <div className={styles.avatarWrap}>
            <ChannelAvatar
              name={channel.name}
              color={channel.color}
              artworkUrl={channel.customArtworkUrl}
              size={72}
              radius={14}
              fontSize={28}
            />
            <button
              className={styles.artEditBtn}
              onClick={() => !uploading && fileInputRef.current?.click()}
              title="Change cover art"
            >
              {uploading ? <span className={styles.artSpinner} /> : <CameraIcon size={14} />}
            </button>
            <input
              ref={fileInputRef}
              type="file"
              accept="image/*"
              style={{ display: 'none' }}
              onChange={handleFile}
            />
          </div>
          <div className={styles.info}>
            <div className={styles.name}>{channel.name}</div>
            <div className={styles.handle}>{channel.handle}</div>
          </div>
          <button
            className={styles.changeArtLink}
            onClick={() => !uploading && fileInputRef.current?.click()}
          >
            {uploading ? 'Uploading…' : 'Change cover art'}
          </button>
        </div>

        <div className={styles.divider} />

        <button
          className={styles.unsubscribeBtn}
          onClick={() => {
            removeChannel(channel.id)
            onClose()
          }}
        >
          Unsubscribe from {channel.name}
        </button>
      </div>
    </div>
  )
}

export default ChannelSettingsModal
