// UI-only types — domain types (Channel, Video) live in @shared/types and are
// re-exported here for convenience so components only need one import path.
export type { Channel, Video, ChannelLookupResult } from '@shared/types'

export type View = 'feed' | 'queue' | 'channels' | 'add' | 'player'
export type Filter = 'unwatched' | 'all'
export type AddStep = 'input' | 'loading' | 'preview'
