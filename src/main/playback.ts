import { getSnapshot, persist } from './persistence'

export function getAllPositions(): Record<string, number> {
  return getSnapshot().playbackPositions
}

export function savePosition(videoId: string, positionSec: number): void {
  getSnapshot().playbackPositions[videoId] = positionSec
  persist()
}
