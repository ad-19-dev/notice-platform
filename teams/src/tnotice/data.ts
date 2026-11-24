// tNotice inbox (2026-11-24): the receiving side of MNP's tNotice channel.
// Every notice here was sent from an MNP project with tNotice picked as a channel; the reader is Grace Wu (MNP's ME, p01).
// "Today" is fixed so the sample reads the same on any day.
import type { CategoricalColor } from '@qijenchen/design-system'

export const TODAY = '2026/11/24'
export const YESTERDAY = '2026/11/23'

// the MNP projects that send to tNotice; a notice's sender is the project's sender name
export interface Source { id: string; name: string; color: CategoricalColor; desc: string }
export const SOURCES: Source[] = [
  { id: 'tm1', name: 'Platform Ops', color: 'blue', desc: 'tWorkspace service status, maintenance and releases.' },
  { id: 'tm3', name: 'ESH Emergency', color: 'red', desc: 'Safety alerts, drills and weather arrangements.' },
  { id: 'tm2', name: 'Fab 18 Communications', color: 'turquoise', desc: 'News and shift arrangements for Fab 18.' },
  { id: 'tm5', name: 'HR Benefits', color: 'purple', desc: 'Compensation, benefits and leave.' },
  { id: 'tm4', name: 'UX Team', color: 'magenta', desc: 'Design reviews and UX research for the platform team.' },
]
export const srcById = (id: string) => SOURCES.find(s => s.id === id)!

export interface Att { name: string; size: number }
export interface Notice {
  id: string; src: string; by: string; at: string
  title: string; html: string
  read: boolean; saved: boolean
  atts?: Att[]
}

const N = (id: string, src: string, by: string, at: string, title: string, html: string, o: Partial<Notice> = {}): Notice =>
  ({ id, src, by, at, title, html, read: true, saved: false, ...o })

export const NOTICES: Notice[] = [
  N('n01', 'tm1', 'Grace Wu', '2026/11/24 09:12', 'tWorkspace sign-in restored',
    '<p>Sign-in to tWorkspace is working again for everyone. Between 08:20 and 09:05 some people saw “Session expired” right after signing in.</p><p>If you still can’t sign in, clear your browser cache or use a private window. Contact the IT Service Desk (ext. 7000) if it keeps happening.</p><p>Platform Ops</p>',
    { read: false }),
  N('n02', 'tm3', 'Daniel Huang', '2026/11/24 08:30', 'Typhoon alert: work arrangement for Wed, Nov 25',
    '<p>Due to the typhoon warning, work arrangements for <b>Wed, Nov 25</b> are as follows.</p><ul><li><b>Non-fab staff:</b> work from home. Keep tWorkspace and Teams open during working hours.</li><li><b>Fab shift staff:</b> follow your section manager’s arrangement.</li><li><b>Commuting:</b> don’t travel if your city announces a work and school closure.</li></ul><p>We’ll post an update here by 20:00 tonight.</p><p>ESH Emergency</p>',
    { read: false, saved: true }),
  N('n03', 'tm5', 'Amy Lin', '2026/11/24 08:05', 'Open enrollment closes Fri, Nov 28',
    '<p>Open enrollment for 2027 health and life insurance closes on <b>Fri, Nov 28 at 17:00</b>.</p><p>If you don’t make any changes, your current plans carry over. Adding a dependant needs a copy of their ID or household registration.</p><p>The plan comparison is attached.</p>',
    { read: false, atts: [{ name: '2027 plan comparison.pdf', size: 842_000 }] }),
  N('n04', 'tm2', 'Kevin Chou', '2026/11/23 17:40', 'Shift handover moves to 07:40 from Mon, Dec 1',
    '<p>Starting <b>Mon, Dec 1</b>, the morning shift handover moves from 07:30 to <b>07:40</b>, in the same room (F18 P5, 3F Room 312).</p><p>Shift leads, please update your handover notes before the meeting.</p>'),
  N('n05', 'tm4', 'Grace Wu', '2026/11/23 14:10', 'Design review topics due Thu',
    '<p>Please send your topics for next week’s design review by <b>Thu, Nov 27</b>. Add them to the review board with a link to your file and one line on what feedback you need.</p>',
    { read: false }),
  N('n06', 'tm1', 'Jimmy Chen', '2026/11/23 10:00', 'Weekly release digest: W47',
    '<p>This week in tWorkspace:</p><ul><li><b>Search:</b> results now include meeting notes</li><li><b>Calendar:</b> book a room from the meeting invite</li><li><b>MNP:</b> send to the tNotice channel</li></ul><p>Full changelog in tWorkspace › What’s new.</p>'),
  N('n07', 'tm3', 'Daniel Huang', '2026/11/21 16:20', 'Gas detection drill: Fab 15 Phase 7, Nov 26',
    '<p>ERT members: the gas detection drill starts at <b>09:00 on Wed, Nov 26</b> in Fab 15 Phase 7. Report to the ERT room by 08:45 with your full kit.</p><p>If the typhoon arrangement applies that day, the drill moves to Fri, Nov 28.</p>',
    { saved: true }),
  N('n08', 'tm1', 'Jimmy Chen', '2026/11/20 18:30', 'Maintenance: tWorkspace file storage, Sat 22:00–02:00',
    '<p><b>tWorkspace file storage</b> will be unavailable on <b>Sat, Nov 22 from 22:00 to 02:00</b> (GMT+8) while we move it to new servers.</p><p>During the window:</p><ul><li>You can’t open, upload or share files.</li><li>Chat and Calendar work as usual.</li></ul><p>Follow progress on the tWorkspace status page.</p>'),
  N('n09', 'tm5', 'Amy Lin', '2026/11/19 09:00', 'Year-end bonus schedule',
    '<p>Year-end bonuses will be paid on <b>Fri, Jan 23</b>, together with January salary. The statement will be in tWorkspace › Payroll from Jan 21.</p>'),
  N('n10', 'tm2', 'Kevin Chou', '2026/11/18 13:15', 'Fab 18 family day: sign up by Dec 5',
    '<p>Fab 18 family day is on <b>Sat, Dec 13</b> at the Southern Taiwan Science Park lawn, 10:00–15:00. Food, games and a fab tour for kids over 10.</p><p>Sign up with the number of guests by Fri, Dec 5. The schedule is attached.</p>',
    { atts: [{ name: 'Family day schedule.pdf', size: 1_260_000 }, { name: 'Venue map.png', size: 420_000 }] }),
  N('n11', 'tm4', 'Grace Wu', '2026/11/17 11:00', 'UX research sessions: volunteers wanted',
    '<p>We’re testing the new MNP send flow with 6 people who send notices for their team. Sessions are 45 minutes, on Teams, Dec 2–4.</p><p>Reply on the UX Team page if you’d like to join.</p>'),
  N('n12', 'tm3', 'Daniel Huang', '2026/11/14 15:00', 'Fire drill results: Building C',
    '<p>Thank you for joining the Building C fire drill. Everyone was at the assembly point in <b>6 min 40 s</b> (target: 8 min).</p><p>Two exits were slow because of stored boxes; they have been cleared.</p>'),
  N('n13', 'tm1', 'Jimmy Chen', '2026/11/10 09:00', 'Weekly release digest: W46',
    '<p>This week in tWorkspace:</p><ul><li><b>Profile:</b> pronouns and working hours</li><li><b>Search:</b> filter by file type</li></ul><p>Full changelog in tWorkspace › What’s new.</p>'),
  N('n14', 'tm5', 'Amy Lin', '2026/11/03 10:30', 'Flu shots on site: Nov 10–14',
    '<p>Free flu shots are available at the health center (Building A, 1F), Nov 10–14, 09:00–16:00. Bring your employee badge. No appointment needed.</p>'),
  N('n15', 'tm2', 'Kevin Chou', '2026/10/28 08:00', 'Parking lot B closed for resurfacing',
    '<p>Parking lot B is closed from <b>Mon, Nov 3 to Fri, Nov 7</b> for resurfacing. Use lot D; a shuttle runs every 10 minutes between lot D and the main gate, 06:30–09:30 and 17:00–20:30.</p>'),
]
