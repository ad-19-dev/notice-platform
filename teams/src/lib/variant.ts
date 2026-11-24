// tNotice channel study (2026-11-24; first called "tWorkspace announcement"): two versions of New message step 1, picked by the URL.
//   ?ch=add      tNotice (Post a notice on tWorkspace) is a fourth channel, after Mobile, Desktop and Email
//   ?ch=replace  tNotice takes Desktop notifications' place (same slot, same record key 'desktop')
//   (none)       as before: Mobile notifications, Desktop notifications, Email
// Only step 1 is designed for it: the channel card and its line in Message Coverage by Channel.
export type ChVariant = 'base' | 'add' | 'replace'
// a build can fix the version (VITE_CH=add or replace), for a published page that has no URL parameters
const q = (import.meta.env.VITE_CH as string | undefined) || (typeof location !== 'undefined' ? new URLSearchParams(location.search).get('ch') : null)
export const CH_VARIANT: ChVariant = q === 'add' || q === 'replace' ? q : 'base'
// tWorkspace is shown as a channel of its own (add), or in Desktop notifications' place (replace)
export const WS_ADD = CH_VARIANT === 'add'
export const WS_REPLACE = CH_VARIANT === 'replace'
