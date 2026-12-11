// Notices, grouped by source (design proposal, 2026-12-03): a second prototype next to Notices (src/notices/), which it
// does not change. Reuses Notices's notices and adds what the proposal needs: which notices are urgent, a one-line
// summary with an icon, sources pinned to the top (ESH Emergency), and sources that are app integrations (Wiki, Tasks).
import type { CategoricalColor } from '@qijenchen/design-system'
import { NOTICES as BASE } from '../notices/data'

export { TODAY, YESTERDAY } from '../notices/data'

// app: the notices come from an app integration rather than an Message Center project (shown with an "APP" tag)
// pinned: kept in the Pinned area at the top of the list, apart from the other sources
// org: who runs the source, under its name on the right
export interface Source { id: string; name: string; color: CategoricalColor; org: string; app?: boolean; pinned?: boolean }
export const SOURCES: Source[] = [
  { id: 'tm3', name: 'ESH Emergency', color: 'red', org: 'ESH Division · Emergency Response Center', pinned: true },
  { id: 'tm1', name: 'Platform Ops', color: 'blue', org: 'IT · Platform Operations' },
  { id: 'tm2', name: 'Site 5 Communications', color: 'turquoise', org: 'Site 5 · Administration' },
  { id: 'tm5', name: 'HR Benefits', color: 'purple', org: 'Human Resources · Compensation and Benefits' },
  { id: 'tm4', name: 'UX Team', color: 'magenta', org: 'IT · Platform User Experience' },
  { id: 'kms', name: 'Wiki', color: 'indigo', org: 'Knowledge base · App integration', app: true },
  { id: 'task', name: 'Tasks', color: 'amber', org: 'Project tasks · App integration', app: true },
  { id: 'ehr', name: 'eHR Updates', color: 'green', org: 'HR system · App integration', app: true },
]
export const srcById = (id: string) => SOURCES.find(s => s.id === id)!

// kind: the icon in front of the summary line
export type Kind = 'alert' | 'event' | 'info' | 'update' | 'maintenance' | 'task' | 'doc' | 'benefit'
// contact: the person to ask about a notice (2026-12-10), shown under its content
export interface Contact { name: string; zh: string; dept: string; ext: string }
// cal: an event the reader can add to Calendar (2026-12-10), with the time and place from the notice (a deadline has
// a start and no end); remind is the reminder picked at first: 30m, 1h, 1d or none (see REMIND in BySource.tsx)
export interface Cal { title: string; date: string; start: string; end?: string; place?: string; remind: string }
// alt: a second wording of the AI summary, shown when the reader regenerates it (2026-12-10)
export interface Notice {
  id: string; src: string; at: string; title: string; html: string; read: boolean; urgent?: boolean; sum: string; alt?: string; kind: Kind
  contact: Contact; cal?: Cal
}

const C = (name: string, zh: string, dept: string, ext: string): Contact => ({ name, zh, dept, ext })
const KEVIN = C('Kevin Lin', '林冠廷', 'Platform Operations', '7123'), BRIAN = C('Brian Wu', '吳柏宇', 'Platform Operations', '7130')
const AMY = C('Amy Tsai', '蔡佩芸', 'ESH Emergency Response Center', '5110'), RYAN = C('Ryan Hsu', '許承翰', 'ESH Emergency Response Team', '5112')
const JOYCE = C('Joyce Chen', '陳家瑜', 'Compensation and Benefits', '3021'), VIVIAN = C('Vivian Lee', '李雅雯', 'Health Center', '3105')
const LEO = C('Leo Wang', '王宗佑', 'Site 5 Administration', '6620'), CINDY = C('Cindy Huang', '黃佩芸', 'Site 5 Administration', '6625')
const TINA = C('Tina Chang', '張雅婷', 'Platform User Experience', '7350'), MARCUS = C('Marcus Yang', '楊冠廷', 'Knowledge Management', '7410')
const JIMMY = C('Jimmy Chen', '陳志豪', 'Message Center redesign', '7302'), ANNIE = C('Annie Kuo', '郭怡安', 'Tasks Support', '7420')
const IRIS = C('Iris Cheng', '鄭思穎', 'HR Systems', '3040')

// a Wiki document as a small tag in the content (2026-12-10): it opens the document in Wiki, in a new tab
const kms = (slug: string, title: string) => '<a class="kms-tag" href="https://wiki.example.com/articles/' + slug + '" target="_blank" rel="noopener">' + title + '</a>'
// put a tag right after a phrase of the content (or at its end)
const tagAfter = (html: string, after: string | null, tag: string) => after && html.indexOf(after) >= 0 ? html.replace(after, after + ' ' + tag) : html + '<p>' + tag + '</p>'

// the proposal's extras for each of Notices's notices
const EXTRA: Record<string, { sum: string; kind: Kind; urgent?: boolean; alt?: string; contact: Contact; cal?: Cal; tag?: [string | null, string] }> = {
  n01: { sum: 'Sign-in works again; clear your cache if you still see “Session expired”.', kind: 'info', alt: 'Workspace sign-in is back to normal. If “Session expired” still shows, clear your cache or try a private window.', contact: KEVIN, tag: ['or use a private window.', kms('clear-cache', 'Clear your browser cache')] },
  n02: { sum: 'Office staff work from home on Wed, Nov 25; production shifts work as usual; ERT on standby from 06:00.', kind: 'alert', alt: 'Wed, Nov 25: office staff work from home, production shifts follow their manager; take your laptop home today.', contact: AMY, tag: [null, kms('typhoon-rules', 'Typhoon work arrangement rules')], cal: { title: 'Work from home (typhoon)', date: '2026/11/25', start: '08:00', end: '17:00', remind: '1d' } },
  n03: { sum: 'Choose your 2027 health and life plans by Fri, Nov 28, 17:00.', kind: 'benefit', alt: 'Pick your 2027 insurance plans before Fri, Nov 28, 17:00, or your current plans carry over.', contact: JOYCE, tag: ['household registration.', kms('add-dependant', 'Add a dependant to your plan')], cal: { title: 'Open enrollment closes', date: '2026/11/28', start: '17:00', place: 'Workspace › HR Services › Benefits', remind: '1d' } },
  n04: { sum: 'From Mon, Dec 1 the morning handover starts at 07:40, same room.', kind: 'event', alt: 'Morning handover moves 10 minutes later, to 07:40, from Mon, Dec 1; the room stays the same.', contact: LEO, cal: { title: 'Morning shift handover (new time)', date: '2026/12/01', start: '07:40', end: '08:00', place: 'S05 P5, 3F Room 312', remind: '30m' } },
  n05: { sum: 'Add your topics to the review board by Thu, Nov 27.', kind: 'event', alt: 'Post your design review topics on the board, with a file link, by Thu, Nov 27.', contact: TINA, cal: { title: 'Design review topics due', date: '2026/11/27', start: '18:00', place: 'Review board', remind: '1d' } },
  n06: { sum: 'Book a room right from the meeting invite; search covers meeting notes.', kind: 'update', alt: 'New this week: pick a room in the meeting invite, and meeting notes in search results.', contact: KEVIN },
  n07: { sum: 'ERT members drill at 09:00 on Wed, Nov 26; check in at the Site 4 Phase 7 ERT room by 08:30.', kind: 'event', alt: 'Gas detection drill for ERT on Wed, Nov 26, 09:00 at Site 4 Phase 7; check in with your kit at 08:45.', contact: RYAN, tag: ['in Site 4 Phase 7.', kms('gas-drill-sop', 'Gas detection drill SOP')], cal: { title: 'Gas detection drill', date: '2026/11/26', start: '08:45', end: '10:45', place: 'Site 4 Phase 7, ERT room', remind: '1h' } },
  n08: { sum: 'File storage is down Sat 22:00–02:00; chat and calendar still work.', kind: 'maintenance', alt: 'No file storage on Sat 22:00–02:00 while it moves to new servers; chat and calendar keep working.', contact: BRIAN },
  n09: { sum: 'Paid on Fri, Jan 23 with January salary; statement from Jan 21.', kind: 'benefit', alt: 'Year-end bonus comes with January salary on Fri, Jan 23; see the statement in Payroll from Jan 21.', contact: JOYCE },
  n10: { sum: 'Sat, Dec 13 at the campus lawn; sign up by Fri, Dec 5.', kind: 'event', alt: 'Family day on Sat, Dec 13, 10:00–15:00; sign up with your guest count by Fri, Dec 5.', contact: CINDY, cal: { title: 'Site 5 family day', date: '2026/12/13', start: '10:00', end: '15:00', place: 'South Campus lawn', remind: '1d' } },
  n11: { sum: '45-minute sessions on Teams, Dec 2–4; 6 places.', kind: 'info', alt: 'UX Team is looking for 6 people for 45-minute Teams sessions on Dec 2–4.', contact: TINA },
  n12: { sum: 'Everyone out in 6 min 40 s; two slow exits have been cleared.', kind: 'info', alt: 'Building C was evacuated in 6 min 40 s, under the 8-minute target; blocked exits are now clear.', contact: RYAN },
  n13: { sum: 'Pronouns and working hours on profiles; filter search by file type.', kind: 'update', alt: 'New: pronouns and working hours on profiles, and a file type filter in search.', contact: KEVIN },
  n14: { sum: 'Free at the health center, Nov 10–14, 09:00–16:00; bring your badge.', kind: 'benefit', alt: 'Walk in for a free flu shot at the health center, Nov 10–14, with your badge.', contact: VIVIAN },
  n15: { sum: 'Use lot D Nov 3–7; a shuttle runs to the main gate every 10 minutes.', kind: 'maintenance', alt: 'Lot B is closed Nov 3–7; park in lot D and take the 10-minute shuttle to the main gate.', contact: LEO },
}
const N = (id: string, src: string, at: string, title: string, sum: string, kind: Kind, html: string, o: Partial<Notice> = {}): Notice =>
  ({ id, src, at, title, sum, kind, html, read: true, contact: AMY, ...o })

const tagLinks = (html: string) => html.replace(/<a href="https:\/\/wiki\.example\.com\//g, '<a class="kms-tag" target="_blank" rel="noopener" href="https://wiki.example.com/')

const LIST: Notice[] = [
  ...BASE.map(n => { const { tag, ...x } = EXTRA[n.id]; return { ...n, ...x, html: tag ? tagAfter(n.html, tag[0], tag[1]) : n.html } }),
  // ESH: an urgent earthquake alert (pinned to the top of the source), its follow-up, and two more from this week
  N('n16', 'tm3', '2026/11/24 10:20', 'Earthquake alert: intensity 4 at the northern sites', 'Check you’re safe and follow your area supervisor; for help call the site emergency line 5119.', 'alert',
    '<p>An earthquake of <b>intensity 4</b> was felt at the northern sites at 10:18.</p><ol><li>Check that you and the people around you are safe.</li><li>Follow your area supervisor’s instructions. Don’t use the elevators.</li><li>If anyone needs help, call the site emergency line <b>5119</b>.</li></ol><p>Equipment checks have started in every site. We’ll post the results here.</p>',
    { urgent: true, read: false }),
  N('n17', 'tm3', '2026/11/24 10:45', 'After the earthquake: S01 and S05 running normally', 'S01 and S05 checks done, equipment normal; S04 check in progress, done by 11:30.', 'info',
    '<p>Equipment checks after this morning’s earthquake:</p><table><thead><tr><th>Site</th><th>Status</th></tr></thead><tbody><tr><td>S01</td><td>Done · normal</td></tr><tr><td>S05</td><td>Done · normal</td></tr><tr><td>S04</td><td>In progress · done by 11:30</td></tr></tbody></table>'),
  N('n18', 'tm3', '2026/11/20 14:00', 'Site-wide fire drill on Wed, Dec 3', 'Fire drill at 14:00 on Wed, Dec 3; when the alarm sounds, follow your evacuation route to the assembly point.', 'event',
    '<p>A site-wide fire drill starts at <b>14:00 on Wed, Dec 3</b>. When the alarm sounds, follow your area’s evacuation route to the assembly point. Don’t use the elevators.</p>'),
  N('n19', 'tm3', '2026/11/19 16:10', 'Site 3 chemical leak handled', 'A minor leak at Site 3 P3 at 15:20 on Nov 19 was handled by 16:00; no one was hurt.', 'info',
    '<p>A minor chemical leak at <b>Site 3 Phase 3</b> at 15:20 on Nov 19 was handled by 16:00. No one was hurt and the area has reopened.</p>'),
  // app integrations
  N('n20', 'kms', '2026/11/24 08:40', '3 articles you follow were updated', 'Changes to “Shift handover checklist”, “VPN setup” and “Expense claims”.', 'doc',
    '<p>Articles you follow in Wiki changed this week:</p><ul><li><a href="https://wiki.example.com/articles/handover">Shift handover checklist</a>: new step for tool status</li><li><a href="https://wiki.example.com/articles/vpn">VPN setup</a>: screenshots for the new client</li><li><a href="https://wiki.example.com/articles/expenses">Expense claims</a>: 2027 limits</li></ul>',
    { read: false }),
  N('n21', 'kms', '2026/11/20 10:15', 'Your article needs a review by Dec 1', '“Onboarding checklist for designers” is 12 months old; confirm it or update it.', 'doc',
    '<p>Your article <a href="https://wiki.example.com/articles/onboarding">Onboarding checklist for designers</a> was last reviewed 12 months ago.</p><p>Confirm it’s still right, or update it, by <b>Mon, Dec 1</b>. After that it’s marked “Needs review” for readers.</p>'),
  N('n22', 'task', '2026/11/24 09:05', 'You were assigned: Prepare the Q1 design review', 'Due Fri, Dec 5 · Project: Message Center redesign · From Jimmy Chen.', 'task',
    '<p>Jimmy Chen assigned you a task in <b>Message Center redesign</b>.</p><table><thead><tr><th>Task</th><th>Due</th><th>Priority</th></tr></thead><tbody><tr><td>Prepare the Q1 design review</td><td>Fri, Dec 5</td><td>High</td></tr></tbody></table><p>Open it in <a href="https://tasks.example.com/tasks/4821">Tasks</a>.</p>',
    { read: false }),
  N('n23', 'task', '2026/11/23 18:00', '2 tasks are due tomorrow', '“Update the Notices spec” and “Review batch import copy” are due Tue, Nov 24.', 'task',
    '<p>These tasks are due <b>Tue, Nov 24</b>:</p><ol><li><a href="https://tasks.example.com/tasks/4790">Update the Notices spec</a></li><li><a href="https://tasks.example.com/tasks/4802">Review batch import copy</a></li></ol>',
    { read: false }),
  N('n24', 'task', '2026/11/24 10:05', 'Maintenance: Tasks paused Sat, Dec 6, 02:00–04:00', 'Tasks is unavailable Sat, Dec 6, 02:00–04:00; save your changes before then.', 'maintenance',
    '<p>Tasks will be unavailable on <b>Sat, Dec 6 from 02:00 to 04:00</b> for an upgrade. Save your changes before then.</p>', { read: false }),
  N('n25', 'ehr', '2026/11/24 08:30', '2027 holidays and make-up workdays announced', '12 public holidays and 1 make-up workday (Sat, Feb 6) in 2027.', 'benefit',
    '<p>The 2027 calendar is out: <b>12 public holidays</b> and <b>1 make-up workday</b> on Sat, Feb 6.</p><p>See the full calendar in eHR › Attendance.</p>', { read: false }),
  N('n26', 'ehr', '2026/11/18 09:00', 'Annual leave balance updated', 'Your 2027 annual leave is now in eHR: 15 days, plus 2 carried over.', 'benefit',
    '<p>Your 2027 annual leave is now in eHR: <b>15 days</b>, plus <b>2 days</b> carried over from 2026.</p>', { read: false }),
  N('n27', 'kms', '2026/11/24 07:50', 'New: AI search is live in Wiki', 'Ask a question in plain words and get answers from articles you can read.', 'update',
    '<p>Wiki now has <b>AI search</b>: ask a question in plain words and get an answer drawn from articles you can read, with links to the sources.</p>', { read: false }),
]

// what each of the notices added here has on top (2026-12-10): a second summary wording, the contact person, a Wiki
// tag and a Calendar event
const MORE: Record<string, { alt: string; contact: Contact; cal?: Cal; tag?: [string | null, string] }> = {
  n16: { alt: 'Intensity 4 felt at the northern sites at 10:18: check you’re safe, follow your supervisor, no elevators; emergency line 5119.', contact: AMY, tag: ['Don’t use the elevators.', kms('earthquake-sop', 'Earthquake response SOP')] },
  n17: { alt: 'Equipment in S01 and S05 checked and normal after the earthquake; S04 done by 11:30.', contact: RYAN },
  n18: { alt: 'Fire drill for every site at 14:00 on Wed, Dec 3; follow your evacuation route when the alarm sounds.', contact: RYAN, tag: ['to the assembly point.', kms('evacuation-routes', 'Evacuation routes by area')], cal: { title: 'Site-wide fire drill', date: '2026/12/03', start: '14:00', end: '14:30', place: 'Your area’s assembly point', remind: '30m' } },
  n19: { alt: 'Site 3 P3 had a minor chemical leak on Nov 19; it was handled within 40 minutes and no one was hurt.', contact: AMY },
  n20: { alt: 'Three articles you follow changed: shift handover checklist, VPN setup and expense claims.', contact: MARCUS },
  n21: { alt: 'Confirm or update “Onboarding checklist for designers” by Mon, Dec 1, as it’s a year old.', contact: MARCUS },
  n22: { alt: 'Jimmy Chen gave you “Prepare the Q1 design review”, high priority, due Fri, Dec 5.', contact: JIMMY, cal: { title: 'Due: Prepare the Q1 design review', date: '2026/12/05', start: '17:00', place: 'Tasks', remind: '1d' } },
  n23: { alt: 'Due Tue, Nov 24: “Update the Notices spec” and “Review batch import copy”.', contact: ANNIE },
  n24: { alt: 'Tasks is down for an upgrade on Sat, Dec 6, 02:00–04:00; save before then.', contact: ANNIE, cal: { title: 'Tasks unavailable (upgrade)', date: '2026/12/06', start: '02:00', end: '04:00', remind: '1d' } },
  n25: { alt: '2027 has 12 public holidays and one make-up workday, Sat, Feb 6.', contact: IRIS },
  n26: { alt: '15 days of annual leave for 2027 plus 2 carried over are now in eHR.', contact: IRIS },
  n27: { alt: 'Wiki AI search answers plain-language questions from articles you can read, with sources.', contact: MARCUS },
}
export const NOTICES: Notice[] = LIST.map(n => {
  const x = MORE[n.id]
  if (!x) return n
  const { tag, ...rest } = x
  return { ...n, ...rest, html: tagLinks(tag ? tagAfter(n.html, tag[0], tag[1]) : n.html) }
})
