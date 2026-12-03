// tNotice, grouped by source (design proposal, 2026-12-03): a second prototype next to tNotice (src/tnotice/), which it
// does not change. Reuses tNotice's notices and adds what the proposal needs: which notices are urgent, a one-line
// summary with an icon, sources pinned to the top (ESH Emergency), and sources that are app integrations (tKMS, tTask).
import type { CategoricalColor } from '@qijenchen/design-system'
import { NOTICES as BASE } from '../tnotice/data'

export { TODAY, YESTERDAY } from '../tnotice/data'

// app: the notices come from an app integration rather than an MNP project (shown with an "APP" tag)
// pinned: kept in the Pinned area at the top of the list, apart from the other sources
// org: who runs the source, under its name on the right
export interface Source { id: string; name: string; color: CategoricalColor; org: string; app?: boolean; pinned?: boolean }
export const SOURCES: Source[] = [
  { id: 'tm3', name: 'ESH Emergency', color: 'red', org: 'ESH Division · Emergency Response Center', pinned: true },
  { id: 'tm1', name: 'Platform Ops', color: 'blue', org: 'IT · Platform Operations' },
  { id: 'tm2', name: 'Fab 18 Communications', color: 'turquoise', org: 'Fab 18 · Administration' },
  { id: 'tm5', name: 'HR Benefits', color: 'purple', org: 'Human Resources · Compensation and Benefits' },
  { id: 'tm4', name: 'UX Team', color: 'magenta', org: 'IT · Platform User Experience' },
  { id: 'kms', name: 'tKMS', color: 'indigo', org: 'Knowledge base · App integration', app: true },
  { id: 'task', name: 'tTask', color: 'amber', org: 'Project tasks · App integration', app: true },
  { id: 'ehr', name: 'eHR Updates', color: 'green', org: 'HR system · App integration', app: true },
]
export const srcById = (id: string) => SOURCES.find(s => s.id === id)!

// kind: the icon in front of the summary line
export type Kind = 'alert' | 'event' | 'info' | 'update' | 'maintenance' | 'task' | 'doc' | 'benefit'
export interface Notice { id: string; src: string; at: string; title: string; html: string; read: boolean; urgent?: boolean; sum: string; kind: Kind }

// the proposal's extras for each of tNotice's notices
const EXTRA: Record<string, { sum: string; kind: Kind; urgent?: boolean }> = {
  n01: { sum: 'Sign-in works again; clear your cache if you still see “Session expired”.', kind: 'info' },
  n02: { sum: 'Non-fab staff work from home on Wed, Nov 25; fab shifts work as usual; ERT on standby from 06:00.', kind: 'alert' },
  n03: { sum: 'Choose your 2027 health and life plans by Fri, Nov 28, 17:00.', kind: 'benefit' },
  n04: { sum: 'From Mon, Dec 1 the morning handover starts at 07:40, same room.', kind: 'event' },
  n05: { sum: 'Add your topics to the review board by Thu, Nov 27.', kind: 'event' },
  n06: { sum: 'Book a room right from the meeting invite; search covers meeting notes.', kind: 'update' },
  n07: { sum: 'ERT members drill at 09:00 on Wed, Nov 26; check in at the Fab 15 Phase 7 ERT room by 08:30.', kind: 'event' },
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
  // ESH: an urgent earthquake alert (pinned to the top of the source), its follow-up, and two more from this week
  N('n16', 'tm3', '2026/11/24 10:20', 'Earthquake alert: intensity 4 in Hsinchu', 'Check you’re safe and follow your area supervisor; for help call the fab emergency line 5119.', 'alert',
    '<p>An earthquake of <b>intensity 4</b> was felt in Hsinchu at 10:18.</p><ol><li>Check that you and the people around you are safe.</li><li>Follow your area supervisor’s instructions. Don’t use the elevators.</li><li>If anyone needs help, call the fab emergency line <b>5119</b>.</li></ol><p>Equipment checks have started in every fab. We’ll post the results here.</p>',
    { urgent: true, read: false }),
  N('n17', 'tm3', '2026/11/24 10:45', 'After the earthquake: F12 and F18 running normally', 'F12 and F18 checks done, equipment normal; F15 check in progress, done by 11:30.', 'info',
    '<p>Equipment checks after this morning’s earthquake:</p><table><thead><tr><th>Fab</th><th>Status</th></tr></thead><tbody><tr><td>F12</td><td>Done · normal</td></tr><tr><td>F18</td><td>Done · normal</td></tr><tr><td>F15</td><td>In progress · done by 11:30</td></tr></tbody></table>'),
  N('n18', 'tm3', '2026/11/20 14:00', 'Fab-wide fire drill on Wed, Dec 3', 'Fire drill at 14:00 on Wed, Dec 3; when the alarm sounds, follow your evacuation route to the assembly point.', 'event',
    '<p>A fab-wide fire drill starts at <b>14:00 on Wed, Dec 3</b>. When the alarm sounds, follow your area’s evacuation route to the assembly point. Don’t use the elevators.</p>'),
  N('n19', 'tm3', '2026/11/19 16:10', 'Fab 14 chemical leak handled', 'A minor leak at Fab 14 P3 at 15:20 on Nov 19 was handled by 16:00; no one was hurt.', 'info',
    '<p>A minor chemical leak at <b>Fab 14 Phase 3</b> at 15:20 on Nov 19 was handled by 16:00. No one was hurt and the area has reopened.</p>'),
  // app integrations
  N('n20', 'kms', '2026/11/24 08:40', '3 articles you follow were updated', 'Changes to “Shift handover checklist”, “VPN setup” and “Expense claims”.', 'doc',
    '<p>Articles you follow in tKMS changed this week:</p><ul><li><a href="https://tkms/articles/handover">Shift handover checklist</a>: new step for tool status</li><li><a href="https://tkms/articles/vpn">VPN setup</a>: screenshots for the new client</li><li><a href="https://tkms/articles/expenses">Expense claims</a>: 2027 limits</li></ul>',
    { read: false }),
  N('n21', 'kms', '2026/11/20 10:15', 'Your article needs a review by Dec 1', '“Onboarding checklist for designers” is 12 months old; confirm it or update it.', 'doc',
    '<p>Your article <a href="https://tkms/articles/onboarding">Onboarding checklist for designers</a> was last reviewed 12 months ago.</p><p>Confirm it’s still right, or update it, by <b>Mon, Dec 1</b>. After that it’s marked “Needs review” for readers.</p>'),
  N('n22', 'task', '2026/11/24 09:05', 'You were assigned: Prepare the Q1 design review', 'Due Fri, Dec 5 · Project: Message Center redesign · From Jimmy Chen.', 'task',
    '<p>Jimmy Chen assigned you a task in <b>Message Center redesign</b>.</p><table><thead><tr><th>Task</th><th>Due</th><th>Priority</th></tr></thead><tbody><tr><td>Prepare the Q1 design review</td><td>Fri, Dec 5</td><td>High</td></tr></tbody></table><p>Open it in <a href="https://ttask/tasks/4821">tTask</a>.</p>',
    { read: false }),
  N('n23', 'task', '2026/11/23 18:00', '2 tasks are due tomorrow', '“Update the tNotice spec” and “Review batch import copy” are due Tue, Nov 24.', 'task',
    '<p>These tasks are due <b>Tue, Nov 24</b>:</p><ol><li><a href="https://ttask/tasks/4790">Update the tNotice spec</a></li><li><a href="https://ttask/tasks/4802">Review batch import copy</a></li></ol>',
    { read: false }),
  N('n24', 'task', '2026/11/24 10:05', 'Maintenance: tTask paused Sat, Dec 6, 02:00–04:00', 'tTask is unavailable Sat, Dec 6, 02:00–04:00; save your changes before then.', 'maintenance',
    '<p>tTask will be unavailable on <b>Sat, Dec 6 from 02:00 to 04:00</b> for an upgrade. Save your changes before then.</p>', { read: false }),
  N('n25', 'ehr', '2026/11/24 08:30', '2027 holidays and make-up workdays announced', '12 public holidays and 1 make-up workday (Sat, Feb 6) in 2027.', 'benefit',
    '<p>The 2027 calendar is out: <b>12 public holidays</b> and <b>1 make-up workday</b> on Sat, Feb 6.</p><p>See the full calendar in eHR › Attendance.</p>', { read: false }),
  N('n26', 'ehr', '2026/11/18 09:00', 'Annual leave balance updated', 'Your 2027 annual leave is now in eHR: 15 days, plus 2 carried over.', 'benefit',
    '<p>Your 2027 annual leave is now in eHR: <b>15 days</b>, plus <b>2 days</b> carried over from 2026.</p>', { read: false }),
  N('n27', 'kms', '2026/11/24 07:50', 'New: AI search is live in tKMS', 'Ask a question in plain words and get answers from articles you can read.', 'update',
    '<p>tKMS now has <b>AI search</b>: ask a question in plain words and get an answer drawn from articles you can read, with links to the sources.</p>', { read: false }),
]
