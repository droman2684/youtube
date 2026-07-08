import { useMemo } from 'react'
import { useAppStore } from '@renderer/state/store'
import styles from './AddChannelScreen.module.css'

function AddChannelScreen(): React.JSX.Element {
  const channels = useAppStore((s) => s.channels)
  const addStep = useAppStore((s) => s.addStep)
  const addUrl = useAppStore((s) => s.addUrl)
  const addGroup = useAppStore((s) => s.addGroup)
  const addError = useAppStore((s) => s.addError)
  const lookupResult = useAppStore((s) => s.lookupResult)
  const setAddUrl = useAppStore((s) => s.setAddUrl)
  const setAddGroup = useAppStore((s) => s.setAddGroup)
  const lookupChannel = useAppStore((s) => s.lookupChannel)
  const confirmAdd = useAppStore((s) => s.confirmAdd)
  const cancelAdd = useAppStore((s) => s.cancelAdd)

  const existingGroups = useMemo(() => {
    const set = new Set(channels.map((c) => c.group))
    set.add('General')
    return Array.from(set).sort()
  }, [channels])

  return (
    <div className={styles.screen}>
      <div className={styles.header}>
        <span className={styles.backLink} onClick={cancelAdd}>
          ← Back
        </span>
        <h1 className={styles.title}>Add Channel</h1>
      </div>

      <div className={styles.body}>
        <div className={styles.container}>
          {addStep === 'input' && (
            <div className={styles.card}>
              <div>
                <div className={styles.heading}>YouTube Channel URL or Handle</div>
                <div className={styles.subtext}>Paste a channel link or @handle · no API key needed</div>
                <input
                  type="text"
                  className={styles.input}
                  value={addUrl}
                  onChange={(e) => setAddUrl(e.target.value)}
                  placeholder="youtube.com/@channel"
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') lookupChannel()
                  }}
                />
                {addError && <div className={styles.error}>{addError}</div>}
              </div>
              <div className={styles.features}>
                <div className={styles.feature}>
                  <span className={styles.checkGreen}>✓</span> Fetches public RSS feed · no authentication
                </div>
                <div className={styles.feature}>
                  <span className={styles.checkGreen}>✓</span> Chronological order · zero algorithm
                </div>
                <div className={styles.feature}>
                  <span className={styles.checkGreen}>✓</span> No Shorts · no recommendations ever
                </div>
              </div>
              <button className={styles.primaryBtn} onClick={() => lookupChannel()}>
                Look Up Channel →
              </button>
            </div>
          )}

          {addStep === 'loading' && (
            <div className={styles.loadingCard}>
              <div className={styles.spinner} />
              <div className={styles.loadingTitle}>Looking up channel…</div>
              <div className={styles.loadingSubtitle}>Fetching RSS feed from YouTube</div>
            </div>
          )}

          {addStep === 'preview' && lookupResult && (
            <div className={styles.card}>
              <div className={styles.foundRow}>
                <span>✓</span>
                <span>Channel found via RSS feed</span>
              </div>
              <div className={styles.previewRow}>
                <div className={styles.previewAvatar}>{lookupResult.name[0]?.toUpperCase()}</div>
                <div>
                  <div className={styles.previewName}>{lookupResult.name}</div>
                  <div className={styles.previewSub}>
                    {lookupResult.handle} · {lookupResult.videoCount} recent videos
                  </div>
                </div>
              </div>
              <div>
                <div className={styles.groupLabel}>Add to group</div>
                <input
                  className={styles.input}
                  list="channel-groups"
                  value={addGroup}
                  onChange={(e) => setAddGroup(e.target.value)}
                  placeholder="General"
                />
                <datalist id="channel-groups">
                  {existingGroups.map((g) => (
                    <option key={g} value={g} />
                  ))}
                </datalist>
              </div>
              <div className={styles.buttonRow}>
                <button className={styles.secondaryBtn} onClick={cancelAdd}>
                  Cancel
                </button>
                <button className={styles.primaryBtnFlex2} onClick={confirmAdd}>
                  Add to Library
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}

export default AddChannelScreen
