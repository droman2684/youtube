import { useEffect, useState } from 'react'
import AppShell from '@renderer/components/layout/AppShell'
import { hydrateApp } from '@renderer/state/hydrate'

function App(): React.JSX.Element {
  const [ready, setReady] = useState(false)

  useEffect(() => {
    hydrateApp()
      .catch((err) => console.error('Failed to hydrate app state:', err))
      .finally(() => setReady(true))
  }, [])

  if (!ready) {
    return (
      <div
        style={{
          width: '100%',
          height: '100vh',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          background: 'var(--app-bg)',
          fontSize: 14,
          fontWeight: 500,
          color: 'var(--text-secondary)'
        }}
      >
        Loading Empire YT…
      </div>
    )
  }

  return <AppShell />
}

export default App
