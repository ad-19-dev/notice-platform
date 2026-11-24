// tNotice inbox (2026-11-24): the receiving side of MNP's tNotice channel.
// Every notice here was sent from an MNP project with tNotice picked as a channel; the reader is Grace Wu (MNP's ME, p01).
// "Today" is fixed so the sample reads the same on any day.
import type { CategoricalColor } from '@qijenchen/design-system'
import { IMG_FAMILY, IMG_PARKING, IMG_RELEASE, IMG_TYPHOON } from './images'

export const TODAY = '2026/11/24'
export const YESTERDAY = '2026/11/23'

// the MNP projects that send to tNotice; a notice shows only its sender name, not the person who sent it (the inbox has no per-sender groups)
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
  id: string; src: string; at: string
  title: string; html: string
  read: boolean
  atts?: Att[]
}

// html is rich text, as written in MNP's tNotice content editor: headings, bold / italic / underline, links, lists,
// tables, quotes and pictures (2026-11-24)
const N = (id: string, src: string, at: string, title: string, html: string, o: Partial<Notice> = {}): Notice =>
  ({ id, src, at, title, html, read: true, ...o })

export const NOTICES: Notice[] = [
  N('n01', 'tm1', '2026/11/24 09:12', 'tWorkspace sign-in restored',
    '<p>Sign-in to tWorkspace is working again for everyone. Between 08:20 and 09:05 some people saw “Session expired” right after signing in.</p><p>If you still can’t sign in, clear your browser cache or use a private window. Contact the IT Service Desk (ext. 7000) if it keeps happening.</p><p>Platform Ops</p>',
    { read: false }),
  N('n02', 'tm3', '2026/11/24 08:30', 'Typhoon alert: work arrangement for Wed, Nov 25',
    `<p>Due to the typhoon warning, work arrangements for <b>Wed, Nov 25</b> are as follows.</p><figure><img src="${IMG_TYPHOON}" alt="Typhoon track forecast map: closest to Hsinchu on Wed 06:00–14:00" /><figcaption>Track forecast from the Central Weather Administration, 08:00 today.</figcaption></figure><h3>Who does what</h3><table><thead><tr><th>Group</th><th>Wed, Nov 25</th></tr></thead><tbody><tr><td>Non-fab staff</td><td><b>Work from home.</b> Keep tWorkspace and Teams open during working hours.</td></tr><tr><td>Fab shift staff</td><td>Follow your section manager’s arrangement.</td></tr><tr><td>Contractors on site</td><td>Stop outdoor work from 18:00 today.</td></tr></tbody></table><h3>Before you leave today</h3><ol><li>Take your laptop and charger home.</li><li>Close the windows at your desk.</li><li>Move anything on the floor at 1F up at least 50 cm.</li></ol><blockquote>Don’t travel if your city announces a work and school closure, even if you’re on shift. Tell your manager instead.</blockquote><p>We’ll post an update here by <u>20:00 tonight</u>. Follow the <a href="https://tworkspace/esh/typhoon">ESH typhoon page</a> for live updates.</p><p><i>ESH Emergency</i></p>`,
    { read: false }),
  N('n03', 'tm5', '2026/11/24 08:05', 'Open enrollment closes Fri, Nov 28',
    `<p>Open enrollment for 2027 health and life insurance closes on <b>Fri, Nov 28 at 17:00</b>.</p><h3>What changes in 2027</h3><table><thead><tr><th>Plan</th><th>2026</th><th>2027</th></tr></thead><tbody><tr><td>Basic health</td><td>Company paid</td><td>Company paid</td></tr><tr><td>Plus health</td><td>NT$420 / month</td><td><b>NT$380 / month</b></td></tr><tr><td>Life insurance</td><td>2× salary</td><td>2× salary, up to <b>4×</b> optional</td></tr></tbody></table><p>If you don’t make any changes, your current plans carry over. Adding a dependant needs a copy of their ID or household registration.</p><p>Make your choices in <a href="https://tworkspace/hr/benefits">tWorkspace › HR Services › Benefits</a>. The full plan comparison is attached.</p>`,
    { read: false, atts: [{ name: '2027 plan comparison.pdf', size: 842_000 }] }),
  N('n04', 'tm2', '2026/11/23 17:40', 'Shift handover moves to 07:40 from Mon, Dec 1',
    '<p>Starting <b>Mon, Dec 1</b>, the morning shift handover moves from 07:30 to <b>07:40</b>, in the same room (F18 P5, 3F Room 312).</p><p>Shift leads, please update your handover notes before the meeting.</p>'),
  N('n05', 'tm4', '2026/11/23 14:10', 'Design review topics due Thu',
    '<p>Please send your topics for next week’s design review by <b>Thu, Nov 27</b>. Add them to the review board with a link to your file and one line on what feedback you need.</p>',
    { read: false }),
  N('n06', 'tm1', '2026/11/23 10:00', 'Weekly release digest: W47',
    `<p>This week in tWorkspace:</p><h3>Book a room from the meeting invite</h3><p>When you create a meeting, pick a room right in the invite. Rooms show their seats and equipment, and booked rooms are greyed out.</p><figure><img src="${IMG_RELEASE}" alt="The meeting invite with a Book a room button and a list of rooms" /><figcaption>Rooms with a screen are listed first.</figcaption></figure><h3>Also new</h3><ul><li><b>Search:</b> results now include meeting notes</li><li><b>MNP:</b> send to the <i>tNotice</i> channel</li></ul><p>Full changelog in <a href="https://tworkspace/whats-new">tWorkspace › What’s new</a>.</p>`),
  N('n07', 'tm3', '2026/11/21 16:20', 'Gas detection drill: Fab 15 Phase 7, Nov 26',
    `<p>ERT members: the gas detection drill starts at <b>09:00 on Wed, Nov 26</b> in Fab 15 Phase 7.</p><h3>Schedule</h3><table><thead><tr><th>Time</th><th>What</th><th>Where</th></tr></thead><tbody><tr><td>08:45</td><td>Check in with your full kit</td><td>ERT room</td></tr><tr><td>09:00</td><td>Alarm and response</td><td>P7, 3F gas cabinet area</td></tr><tr><td>10:15</td><td>Debrief</td><td>ERT room</td></tr></tbody></table><blockquote>If the typhoon arrangement applies that day, the drill moves to <b>Fri, Nov 28</b>, same time.</blockquote>`),
  N('n08', 'tm1', '2026/11/20 18:30', 'Maintenance: tWorkspace file storage, Sat 22:00–02:00',
    '<p><b>tWorkspace file storage</b> will be unavailable on <b>Sat, Nov 22 from 22:00 to 02:00</b> (GMT+8) while we move it to new servers.</p><p>During the window:</p><ul><li>You can’t open, upload or share files.</li><li>Chat and Calendar work as usual.</li></ul><p>Follow progress on the tWorkspace status page.</p>'),
  N('n09', 'tm5', '2026/11/19 09:00', 'Year-end bonus schedule',
    '<p>Year-end bonuses will be paid on <b>Fri, Jan 23</b>, together with January salary. The statement will be in tWorkspace › Payroll from Jan 21.</p>'),
  N('n10', 'tm2', '2026/11/18 13:15', 'Fab 18 family day: sign up by Dec 5',
    `<figure><img src="${IMG_FAMILY}" alt="Fab 18 Family Day banner: Sat, Dec 13, 10:00–15:00, Science Park lawn" /></figure><p>Fab 18 family day is on <b>Sat, Dec 13</b> at the Southern Taiwan Science Park lawn. Bring the whole family!</p><h3>Program</h3><ul><li><b>10:00</b> Games and food stalls open</li><li><b>11:00</b> Fab tour for kids over 10 <i>(sign up separately, 40 places)</i></li><li><b>13:30</b> Lucky draw</li></ul><p>Sign up with the number of guests by <u>Fri, Dec 5</u> on the <a href="https://tworkspace/f18/familyday">family day page</a>. The full schedule and the venue map are attached.</p>`,
    { atts: [{ name: 'Family day schedule.pdf', size: 1_260_000 }, { name: 'Venue map.png', size: 420_000 }] }),
  N('n11', 'tm4', '2026/11/17 11:00', 'UX research sessions: volunteers wanted',
    '<p>We’re testing the new MNP send flow with 6 people who send notices for their team. Sessions are 45 minutes, on Teams, Dec 2–4.</p><p>Reply on the UX Team page if you’d like to join.</p>'),
  N('n12', 'tm3', '2026/11/14 15:00', 'Fire drill results: Building C',
    '<p>Thank you for joining the Building C fire drill. Everyone was at the assembly point in <b>6 min 40 s</b> (target: 8 min).</p><p>Two exits were slow because of stored boxes; they have been cleared.</p>'),
  N('n13', 'tm1', '2026/11/10 09:00', 'Weekly release digest: W46',
    '<p>This week in tWorkspace:</p><ul><li><b>Profile:</b> pronouns and working hours</li><li><b>Search:</b> filter by file type</li></ul><p>Full changelog in tWorkspace › What’s new.</p>'),
  N('n14', 'tm5', '2026/11/03 10:30', 'Flu shots on site: Nov 10–14',
    '<p>Free flu shots are available at the health center (Building A, 1F), Nov 10–14, 09:00–16:00. Bring your employee badge. No appointment needed.</p>'),
  N('n15', 'tm2', '2026/10/28 08:00', 'Parking lot B closed for resurfacing',
    `<p>Parking lot B is closed from <b>Mon, Nov 3 to Fri, Nov 7</b> for resurfacing. Use lot D instead.</p><figure><img src="${IMG_PARKING}" alt="Map: lot B closed, park in lot D, shuttle from lot D to the main gate" /><figcaption>A shuttle runs between lot D and the main gate.</figcaption></figure><p>Shuttle times: <b>06:30–09:30</b> and <b>17:00–20:30</b>, every 10 minutes.</p>`),
]
