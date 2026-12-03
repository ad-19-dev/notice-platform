// tNotice, grouped by source (design proposal, 2026-12-03): a second prototype next to tNotice (src/tnotice/), which it
// does not change. Reuses tNotice's notices and adds what the proposal needs: which notices are urgent, a one-line
// summary with an icon, sources pinned to the top (ESH Emergency), and sources that are app integrations (tKMS, tTask).
import type { CategoricalColor } from '@qijenchen/design-system'
import { NOTICES as BASE } from '../tnotice/data'

export { TODAY, YESTERDAY } from '../tnotice/data'

// app: the notices come from an app integration rather than an MNP project (shown with an "APP" tag)
// pinned: kept in the Pinned area at the top of the list, apart from the other sources
export interface Source { id: string; name: string; color: CategoricalColor; desc: string; app?: boolean; pinned?: boolean }
export const SOURCES: Source[] = [
  { id: 'tm3', name: 'ESH Emergency', color: 'red', desc: 'Safety alerts, drills and weather arrangements.', pinned: true },
  { id: 'tm1', name: 'Platform Ops', color: 'blue', desc: 'tWorkspace service status, maintenance and releases.' },
  { id: 'tm2', name: 'Fab 18 Communications', color: 'turquoise', desc: 'News and shift arrangements for Fab 18.' },
  { id: 'tm5', name: 'HR Benefits', color: 'purple', desc: 'Compensation, benefits and leave.' },
  { id: 'tm4', name: 'UX Team', color: 'magenta', desc: 'Design reviews and UX research for the platform team.' },
  { id: 'kms', name: 'tKMS', color: 'indigo', desc: 'The internal knowledge base: articles you follow or own.', app: true },
  { id: 'task', name: 'tTask', color: 'amber', desc: 'Project tasks: what’s assigned to you and what’s due.', app: true },
]
export const srcById = (id: string) => SOURCES.find(s => s.id === id)!

// kind: the icon in front of the summary line
export type Kind = 'alert' | 'event' | 'info' | 'update' | 'maintenance' | 'task' | 'doc' | 'benefit'
export interface Notice { id: string; src: string; at: string; title: string; html: string; read: boolean; urgent?: boolean; sum: string; kind: Kind }

// the proposal's extras for each of tNotice's notices
const EXTRA: Record<string, { sum: string; kind: Kind; urgent?: boolean }> = {
  n01: { sum: 'Sign-in works again; clear your cache if you still see “Session expired”.', kind: 'info' },
  n02: { sum: 'Non-fab staff work from home on Wed, Nov 25; fab shifts follow their manager.', kind: 'alert', urgent: true },
  n03: { sum: 'Choose your 2027 health and life plans by Fri, Nov 28, 17:00.', kind: 'benefit' },
  n04: { sum: 'From Mon, Dec 1 the morning handover starts at 07:40, same room.', kind: 'event' },
  n05: { sum: 'Add your topics to the review board by Thu, Nov 27.', kind: 'event' },
  n06: { sum: 'Book a room right from the meeting invite; search covers meeting notes.', kind: 'update' },
  n07: { sum: 'ERT members check in at 08:45 on Wed, Nov 26 with full kit.', kind: 'event' },
  n08: { sum: 'File storage is down Sat 22:00–02:00; chat and calendar still work.', kind: 'maintenance' },
  n09: { sum: 'Paid on Fri, Jan 23 with January salary; statement from Jan 21.', kind: 'benefit' },
  n10: { sum: 'Sat, Dec 13 at the Science Park lawn; sign up by Fri, Dec 5.', kind: 'event' },
  n11: { sum: '45-minute sessions on Teams, Dec 2–4; 6 places.', kind: 'info' },
  n12: { sum: 'Everyone out in 6 min 40 s; two slow exits have been cleared.', kind: 'info' },
  n13: { sum: 'Pronouns and working hours on profiles; filter search by file type.', kind: 'update' },
  n14: { sum: 'Free at the health center, Nov 10–14, 09:00–16:00; bring your badge.', kind: 'benefit' },
  n15: { sum: 'Use lot D Nov 3–7; a shuttle runs to the main gate every 10 minutes.', kind: 'maintenance' },
}
const N = (id: string, src: string, at: string, title: string, sum: string, kind: Kind, html: string, o: Partial<Notice> = {}): Notice =>
  ({ id, src, at, title, sum, kind, html, read: true, ...o })

export const NOTICES: Notice[] = [
  ...BASE.map(n => ({ ...n, ...EXTRA[n.id] })),
  // one more urgent ESH notice, already read
  N('n16', 'tm3', '2026/11/23 21:40', 'Chemical spill at Fab 15 P7 Dock 2: avoid the area', 'Dock 2 is closed until further notice; use Dock 3 for deliveries.', 'alert',
    '<p>A small chemical spill at <b>Fab 15 Phase 7, Dock 2</b> is being cleaned up by the ERT. No one was hurt.</p><ul><li>Dock 2 is <b>closed</b> until further notice.</li><li>Use <b>Dock 3</b> for deliveries.</li><li>Don’t enter the taped-off area.</li></ul><p>We’ll post here when the dock reopens.</p>',
    { urgent: true }),
  // app integrations
  N('n20', 'kms', '2026/11/24 08:40', '3 articles you follow were updated', 'Changes to “Shift handover checklist”, “VPN setup” and “Expense claims”.', 'doc',
    '<p>Articles you follow in tKMS changed this week:</p><ul><li><a href="https://tkms/articles/handover">Shift handover checklist</a>: new step for tool status</li><li><a href="https://tkms/articles/vpn">VPN setup</a>: screenshots for the new client</li><li><a href="https://tkms/articles/expenses">Expense claims</a>: 2027 limits</li></ul>',
    { read: false }),
  N('n21', 'kms', '2026/11/20 10:15', 'Your article needs a review by Dec 1', '“Onboarding checklist for designers” is 12 months old; confirm it or update it.', 'doc',
    '<p>Your article <a href="https://tkms/articles/onboarding">Onboarding checklist for designers</a> was last reviewed 12 months ago.</p><p>Confirm it’s still right, or update it, by <b>Mon, Dec 1</b>. After that it’s marked “Needs review” for readers.</p>'),
  N('n22', 'task', '2026/11/24 09:05', 'You were assigned: Prepare the Q1 design review', 'Due Fri, Dec 5 · Project: MNP redesign · From Jimmy Chen.', 'task',
    '<p>Jimmy Chen assigned you a task in <b>MNP redesign</b>.</p><table><thead><tr><th>Task</th><th>Due</th><th>Priority</th></tr></thead><tbody><tr><td>Prepare the Q1 design review</td><td>Fri, Dec 5</td><td>High</td></tr></tbody></table><p>Open it in <a href="https://ttask/tasks/4821">tTask</a>.</p>',
    { read: false }),
  N('n23', 'task', '2026/11/23 18:00', '2 tasks are due tomorrow', '“Update the tNotice spec” and “Review batch import copy” are due Tue, Nov 24.', 'task',
    '<p>These tasks are due <b>Tue, Nov 24</b>:</p><ol><li><a href="https://ttask/tasks/4790">Update the tNotice spec</a></li><li><a href="https://ttask/tasks/4802">Review batch import copy</a></li></ol>',
    { read: false }),
]
