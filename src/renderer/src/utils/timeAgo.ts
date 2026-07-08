const MINUTE = 60_000
const HOUR = 60 * MINUTE
const DAY = 24 * HOUR
const WEEK = 7 * DAY
const MONTH = 30 * DAY
const YEAR = 365 * DAY

export function timeAgo(iso: string, now: number = Date.now()): string {
  const diff = now - new Date(iso).getTime()
  if (diff < MINUTE) return 'Just now'
  if (diff < HOUR) return `${Math.floor(diff / MINUTE)}m ago`
  if (diff < DAY) return `${Math.floor(diff / HOUR)}h ago`
  if (diff < 2 * DAY) return 'Yesterday'
  if (diff < WEEK) return `${Math.floor(diff / DAY)} days ago`
  if (diff < MONTH) return `${Math.floor(diff / WEEK)}w ago`
  if (diff < YEAR) return `${Math.floor(diff / MONTH)}mo ago`
  return `${Math.floor(diff / YEAR)}y ago`
}
