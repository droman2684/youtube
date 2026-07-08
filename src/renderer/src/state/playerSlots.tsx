import { createContext, useCallback, useContext, useState } from 'react'

interface PlayerSlotsContextValue {
  bigSlot: HTMLDivElement | null
  miniSlot: HTMLDivElement | null
  setBigSlot: (el: HTMLDivElement | null) => void
  setMiniSlot: (el: HTMLDivElement | null) => void
}

const PlayerSlotsContext = createContext<PlayerSlotsContextValue | null>(null)

// The actual YT.Player instance lives in one always-mounted component
// (PlayerHost) so navigating away never tears it down and stops playback.
// What changes between the full Player screen and every other screen is only
// WHERE that instance's DOM node is portaled to — this context is just the
// hand-off point for those two possible target elements.
export function PlayerSlotsProvider({ children }: { children: React.ReactNode }): React.JSX.Element {
  const [bigSlot, setBigSlot] = useState<HTMLDivElement | null>(null)
  const [miniSlot, setMiniSlot] = useState<HTMLDivElement | null>(null)

  return (
    <PlayerSlotsContext.Provider value={{ bigSlot, miniSlot, setBigSlot, setMiniSlot }}>
      {children}
    </PlayerSlotsContext.Provider>
  )
}

function usePlayerSlotsContext(): PlayerSlotsContextValue {
  const ctx = useContext(PlayerSlotsContext)
  if (!ctx) throw new Error('usePlayerSlotsContext must be used within PlayerSlotsProvider')
  return ctx
}

export function usePlayerSlots(): PlayerSlotsContextValue {
  return usePlayerSlotsContext()
}

export function useBigSlotRef(): (el: HTMLDivElement | null) => void {
  const { setBigSlot } = usePlayerSlotsContext()
  return useCallback(setBigSlot, [setBigSlot])
}

export function useMiniSlotRef(): (el: HTMLDivElement | null) => void {
  const { setMiniSlot } = usePlayerSlotsContext()
  return useCallback(setMiniSlot, [setMiniSlot])
}
