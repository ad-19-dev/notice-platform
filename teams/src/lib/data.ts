/// <reference types="vite/client" />
// Sample data and domain rules for Message Center, carried over from the v2 prototype.
// Everything here is plain data and pure functions; React state lives in store.ts.

export const DOMAIN = 'company.com'
export const EMAIL_RE = /^[^@\s,;]+@[^@\s,;]+\.[^@\s,;]+$/
export const CAP = 500
// SMS approval (an SMS reviewer approves every SMS; urgent messages may skip it, on record). On. The UI never names
// the reviewing team; it says "SMS approval" and "the SMS reviewer".
export const ITSD = true
// "one record per channel" version: the list shows a row per channel of a message. It is the version being developed
// and the default build; the earlier one-row-per-message list is frozen (build it with `--mode legacy`).
export const SPLIT = import.meta.env.MODE !== 'legacy'
// a record's details open in a large dialog (the Detail modal, default since 2026-11-11) instead of the side panel
import { WS_ADD, WS_REPLACE } from './variant'
import { IMG_FAMILY, IMG_OUTAGE, IMG_RELEASE } from '../notices/images'
export const MODAL = import.meta.env.MODE !== 'legacy'
export const ME = 'p01'
export const SUPERVISOR = 'Jimmy Chen 陳志明'

// workspace: Notices (a notice on Workspace), only in the ?ch=add study (see lib/variant.ts)
export type Channel = 'push' | 'desktop' | 'email' | 'sms' | 'workspace'
export const CH_ORDER: Channel[] = WS_ADD ? ['workspace', 'push', 'desktop', 'email', 'sms'] : ['push', 'desktop', 'email', 'sms']
// Notices comes first in both study versions (PM, 2026-11-24): ?ch=add as its own card, ?ch=replace in Desktop notifications' slot
export const CH_CARDS: Channel[] = WS_ADD ? ['workspace', 'push', 'desktop', 'email'] : WS_REPLACE ? ['desktop', 'push', 'email'] : ['push', 'desktop', 'email']
// Mobile notifications (PM, 2026-11-18): title 30 and content 750, full- or half-width alike. SMS: 534 half-width
// characters, or 267 as soon as there is any full-width character (see smsMax).
// wTitle: Notices's title (study, 2026-11-24)
// wb*: Workspace top banner's text (its View details button is always there); wm*: Workspace modal's title and content (its text, with lists and links; 2026-12-04)
// waText: the in-app notice's text (2026-12-04)
export const LIM = { wTitle: 100, waText: 80, wbText: 80, wmTitle: 60, wmContent: 300, sender: 26, title: 30, push: 750, desktop: 70, dTitle: 20, sms: 534, smsWide: 267, subject: 70, body: 5000, mail: 100 * 1024, files: 5, bytes: 10 * 1024 * 1024, name: 50 }
// SMS length: any full-width character makes the whole SMS full-width: CJK (Chinese, Japanese, Korean), CJK and
// full-width punctuation (，。「」…), full-width letters and digits. Half-width punctuation such as – ’ … doesn't count.
export const smsWide = (t: string) => /[\u1100-\u115F\u2E80-\u303F\u3040-\uA4CF\uAC00-\uD7A3\uF900-\uFAFF\uFE30-\uFE4F\uFF00-\uFF60\uFFE0-\uFFE6]/.test(t)
export const smsMax = (t: string) => (smsWide(t) ? LIM.smsWide : LIM.sms)
export const BLOCKED = ['exe', 'bat', 'cmd', 'com', 'js', 'vbs', 'msi', 'ps1', 'scr']
// Desktop notifications notifications show about 2 lines of title and 2–3 lines of text; CJK characters are about twice as wide
export const DESK = { title: 80, text: 120 }

export interface Person {
  id: string; zh: string; en: string; nt: string; emp: string; org: string; title: string
  mvpn: string; co: string; pp: string; dev: boolean; desk: boolean; c: number; ini: string
  gen?: boolean; extKind?: 'phone' | 'email'; value?: string
}
// code: the org's short name (letters only); no: its org number (mostly digits)
export interface Org { code: string; no: string; name: string; count: number }
export interface Group {
  id: string; name: string; desc: string; count: number; updated: string; creator: string
  updater?: string   // who changed it last (2026-11-23); the creator when not set
  role: 'Owner' | 'Editor' | 'Viewer'; members?: { pid: string }[]
  // the audience as added (2026-11-18): an org or group stays one entry, so it follows that org's or group's people
  aud?: Tag[]; collabs?: { pid: string; role: string }[]; fresh?: number
  // the team it belongs to; null means the creator's personal space
  team?: string | null
}
export interface EmailBody { mode: 'same' | 'own'; subject?: string; html?: string; atts?: { name: string; size: number }[] }
// Workspace announcement's top banner and modal text (study, 2026-12-04)
// the banner's View details button is always there, not written (2026-12-04)
// a Workspace announcement's priority (2026-12-04): General (neutral), Important (amber), Urgent (red)
export type WsPrio = 'general' | 'important' | 'urgent'
// the in-app notice (2026-12-04): which apps on Workspace show it (WS_ALL_APPS = all of them) and its own text
export interface WsApp { apps: string[]; text: string }
export const WS_ALL_APPS = '__all__'
export const WS_APPS = ['Wiki', 'Tasks', 'Chat', 'Drive']
export interface WsBanner { text: string }
// the modal's content is short formatted text (lists and links); its Acknowledge button is always there, not written
export interface WsModal { title: string; html: string }
export interface Template {
  id: string; name: string; sender: string; title: string; content: string; sms: string
  // Desktop notifications' own text (2026-11-23, the editor matches New message step 2); not set = the Mobile notifications text
  dSender?: string; dTitle?: string; dContent?: string
  // Workspace announcement's own title and formatted content (study, 2026-12-03)
  ws?: { title: string; html: string; a?: WsApp; b?: WsBanner; m?: WsModal } | null
  email: EmailBody; shared: [string, string][]; updated: string; owner: string; fresh?: number
  updater?: string   // who changed it last (2026-11-23); the owner when not set
  // the team it belongs to; null means the owner's personal space
  team?: string | null
}
// pending: waiting for approval; expired: approved after its scheduled time, so it wasn't sent and waits for
// the sender (send now, reschedule or delete); rejected: the approver turned it down
export type Status = 'pending' | 'expired' | 'rejected' | 'scheduled' | 'progress' | 'sent' | 'error' | 'canceled'
export const STATUS_ORDER: Status[] = ['pending', 'scheduled', 'progress', 'sent', 'error', 'rejected', 'expired', 'canceled']
export interface Row {
  id: string; sender: string; tpl: string | null; title: string; content: string; smsText?: string
  // Desktop notifications has its own text; on a message that also uses Mobile notifications, title/content above are the device text
  desk?: { sender: string; title: string; content: string } | null
  // Notices's own text (study, 2026-11-24); modal / banner: also shown as a modal or top banner in Workspace (2026-12-03)
  // prio: general / important / urgent (2026-12-04); app: also an in-app notice inside the apps on Workspace
  ws?: { title: string; html: string; modal?: boolean; banner?: boolean; app?: boolean; prio?: WsPrio; a?: WsApp; b?: WsBanner; m?: WsModal } | null
  channels: Channel[]; sms: boolean; status: Status; created: string; sched: string | null
  total: number; ok: number; creator: string; aud: [string, string][]; email?: EmailBody | null
  // who last changed it (edited, resent, sent for approval again, canceled); the creator until someone does (2026-11-19)
  updater?: string
  updatedAt?: string   // when (2026-11-23); the created time until someone changes it
  fr?: string[][]; fo?: string; fw?: string[]; fx?: string[][]; err?: { title: string; text: string } | null
  byCh?: Partial<Record<Channel, [number, number]>> | null; fresh?: number; _f?: Fail[] | null
  // a channel whose own status differs from the message's (e.g. Mobile notifications done while SMS still sends)
  chSt?: Partial<Record<Channel, Status>> | null
  // a channel rescheduled on its own (actions work on one channel at a time)
  chSched?: Partial<Record<Channel, string>> | null
  // a channel whose audience was edited on its own (Detail modal study); the other channels keep aud
  chAud?: Partial<Record<Channel, [string, string][]>> | null
  // Mobile notifications (SMS): which phones get the SMS, per audience row (company ticked unless false; personal when true)
  chPhones?: { co: Record<string, boolean>; pp: Record<string, boolean> } | null
  team?: string | null
  // ITSD approval skipped because the message was urgent: who, when and why (kept for the record)
  bypass?: { by: string; at: string; reason: string } | null
  // approval: who reviews it (ITSD, the sender's supervisor, or both in turn), when they decided, and why if rejected
  review?: { by: 'itsd' | 'mgr' | 'both'; at?: string; reason?: string } | null
}
export interface Tag { key: string; type: 'person' | 'group' | 'org' | 'ext'; id?: string; email?: string }
// via: on a channel's list, the other channel that still reached the person (null: none did)
export interface Fail { p?: Person; ext?: string; reason: string; fallback: string; via?: Channel | null }

const SUR = [['陳','Chen'],['林','Lin'],['黃','Huang'],['張','Chang'],['李','Lee'],['王','Wang'],['吳','Wu'],['劉','Liu'],['蔡','Tsai'],['楊','Yang'],['許','Hsu'],['鄭','Cheng'],['謝','Hsieh'],['郭','Kuo'],['洪','Hung'],['曾','Tseng'],['邱','Chiu'],['廖','Liao'],['賴','Lai'],['周','Chou']]
const GIV = [['志豪','Jason'],['雅雯','Vivian'],['冠廷','Marcus'],['怡安','Annie'],['柏宇','Brian'],['家瑜','Joyce'],['宗佑','Leo'],['佩芸','Cindy'],['承翰','Ryan'],['思穎','Iris'],['俊傑','Allen'],['欣妤','Tina'],['彥均','Ivan'],['詩婷','Sandy'],['建志','Eric'],['郁芳','Wendy'],['品豪','Sean'],['宜庭','Peggy'],['書瑋','Kevin'],['芷萱','Yvonne'],['育誠','Owen'],['筱涵','Hannah'],['哲維','Victor'],['婉婷','Fiona']]
const TITLES = ['Engineer', 'Senior Engineer', 'Technician', 'Specialist', 'Analyst', 'Shift Lead']

export const ORGS: Org[] = [
  { code: 'PENG', no: '51023A', name: 'Platform Engineering 1', count: 58 },
  { code: 'PDEV', no: '51024A', name: 'Platform Engineering 2', count: 73 },
  { code: 'PUX', no: '51031A', name: 'Platform User Experience', count: 21 },
  { code: 'FMFG', no: '18307B', name: 'Site 5 Manufacturing 3', count: 412 },
  { code: 'FESH', no: '15042C', name: 'Site 4 Environment, Safety and Health', count: 96 },
  { code: 'ITIS', no: '72018A', name: 'IT Infrastructure Services', count: 140 },
  { code: 'HRCB', no: '83002A', name: 'HR Compensation and Benefits', count: 64 },
]
// sites (2026-12-04): one org per site, for IT_Notice's site recipient lists (All sites and the regions)
export const SITE_ORGS: Org[] = [
  { code: 'S01', no: '12011A', name: 'Site 1 North', count: 420 },
  { code: 'S02', no: '12012A', name: 'Site 2 North', count: 310 },
  { code: 'S03', no: '14011A', name: 'Site 3 South', count: 460 },
  { code: 'S04', no: '15011A', name: 'Site 4 Central', count: 440 },
  { code: 'S05', no: '18011A', name: 'Site 5 South', count: 480 },
  { code: 'S06', no: '20011A', name: 'Site 6 North', count: 180 },
  { code: 'S07', no: '22011A', name: 'Site 7 South', count: 160 },
  { code: 'S08', no: '63011A', name: 'Site 8 North', count: 140 },
  { code: 'S09', no: '66011A', name: 'Site 9 North', count: 150 },
  { code: 'S10', no: '10011A', name: 'Site 10 Asia', count: 120 },
  { code: 'S11', no: '16011A', name: 'Site 11 Asia', count: 130 },
  { code: 'S12', no: '21011A', name: 'Site 12 Americas', count: 170 },
  { code: 'S13', no: '23011A', name: 'Site 13 Asia', count: 110 },
  { code: 'S14', no: '24011A', name: 'Site 14 Europe', count: 90 },
  { code: 'S15', no: '11011A', name: 'Site 15 Americas', count: 100 },
]
ORGS.push(...SITE_ORGS)

function initials(en: string) { const a = en.split(' '); return ((a[0] || '').charAt(0) + (a[1] || '').charAt(0)).toUpperCase() }
type PRow = [string, string, string, string, string, string, string, string, string, string, number, number]
function mkP(a: PRow, i: number): Person {
  return { id: a[0], zh: a[1], en: a[2], nt: a[3], emp: a[4], org: a[5], title: a[6], mvpn: a[7] ? '88' + a[7] : '', co: a[8], pp: a[9], dev: !!a[10], desk: !!a[11], c: i % 8, ini: initials(a[2]) }
}
// every employee has a company mobile (2026-11-16); only some have registered a personal phone
export const PEOPLE: Person[] = ([
  ['p01','吳佳穎','Grace Wu','gywu','120588','PENG','Senior Engineer','61588','0918226588','0912337415',1,1],
  ['p02','陳志明','Jimmy Chen','cmchen','103217','PENG','Section Manager','60217','0918103217','',1,1],
  ['p03','林冠宇','Kevin Lin','kylin','118842','PDEV','Engineer','68842','0918118842','0933552019',1,1],
  ['p04','林家豪','Kevin Lin','chlinb','121905','FMFG','Shift Lead','61905','0918121905','0921660734',1,0],
  ['p05','陳怡君','Yi-Chun Chen','ycchenz','115630','PUX','UX Designer','65630','0918115630','0975218306',1,1],
  ['p06','陳怡君','Joyce Chen','ycchenq','109472','HRCB','HR Specialist','69472','0918109472','',1,1],
  ['p07','陳怡君','Erin Chen','ycchenm','124118','FESH','ESH Engineer','64118','0918124118','0910884261',0,1],
  ['p08','黃柏翰','Brian Huang','bhhuang','112306','PDEV','Senior Engineer','62306','0918112306','0988130557',1,1],
  ['p09','張雅婷','Tina Chang','ytchang','119774','PUX','Senior UX Designer','69774','0918119774','',1,1],
  ['p10','李承恩','Adrian Lee','celee','126031','PENG','Engineer','66031','0918126031','0937402118',1,1],
  ['p11','王思妤','Iris Wang','sywangd','122487','ITIS','IT Specialist','62487','0918122487','',1,1],
  ['p12','蔡宗翰','Leo Tsai','thtsai','110958','FMFG','Manufacturing Manager','60958','0918110958','0920775641',1,1],
  ['p13','楊佩珊','Peggy Yang','psyang','117263','FESH','Safety Officer','67263','0918117263','',1,0],
  ['p14','許俊宏','Allen Hsu','chhsu','108145','ITIS','Infrastructure Manager','68145','0918108145','',1,1],
  ['p15','鄭詩涵','Sandy Cheng','shcheng','125579','HRCB','HR Partner','65579','0918125579','0963219804',0,1],
  ['p16','謝彥廷','Ryan Hsieh','ythsieh','120113','FMFG','Equipment Engineer','60113','0918120113','',1,0],
  ['p17','郭欣怡','Cindy Kuo','hykuo','123640','PDEV','Product Manager','63640','0918123640','0912708392',1,1],
  ['p18','洪品睿','Sean Hung','prhung','127702','PUX','UX Designer','67702','0918127702','0958441276',1,1],
  ['p19','曾郁婷','Wendy Tseng','yttseng','114389','FESH','ESH Section Manager','64389','0918114389','',1,1],
  ['p20','邱建宏','Eric Chiu','chchiu','106821','FMFG','Shift Lead','66821','0918106821','0935692147',1,0],
  ['p21','廖宜蓁','Vivian Liao','ycliao','128356','ITIS','Security Analyst','68356','0918128356','',0,1],
  ['p22','賴書豪','Ivan Lai','shlai','116904','PENG','Senior Engineer','66904','0918116904','0927583920',1,1],
  ['p23','周芷寧','Yvonne Chou','cnchou','129017','HRCB','Recruiter','69017','0918129017','0971305468',1,1],
  ['p24','劉宗翰','Jason Liu','thliu','111472','FMFG','Section Manager','61472','0918111472','',1,1],
] as PRow[]).map(mkP)
export const PMAP: Record<string, Person> = {}
PEOPLE.forEach(p => { PMAP[p.id] = p })

export const GROUPS: Group[] = [
  { id: 'g1', name: 'Site 5 Shift Leads', desc: 'Shift leads across Site 5 phases, for handover and incident notices.', count: 86, updated: '2026/10/16 15:20', creator: 'p12', role: 'Editor' },
  { id: 'g2', name: 'Workspace On-call', desc: 'Primary and secondary on-call engineers for Workspace services.', count: 24, updated: '2026/10/15 09:12', creator: 'p01', role: 'Owner' },
  { id: 'g3', name: 'Workspace Pilot Users', desc: 'Early-access users who try new Workspace features first.', count: 312, updated: '2026/10/12 18:40', creator: 'p17', role: 'Editor' },
  { id: 'g4', name: 'ESH Emergency Response Team', desc: 'ERT members for chemical, gas and fire incidents at Site 4.', count: 45, updated: '2026/10/09 11:05', creator: 'p19', role: 'Viewer' },
  { id: 'g5', name: 'New Hires 2026 Q3', desc: 'Employees who joined between July and September 2026.', count: 128, updated: '2026/09/30 14:22', creator: 'p23', role: 'Viewer' },
  { id: 'g6', name: 'Design System Guild', desc: 'Designers and engineers who contribute to the design system.', count: 37, updated: '2026/09/26 10:48', creator: 'p09', role: 'Editor' },
  { id: 'g7', name: 'IT Major Incident Bridge', desc: 'Responders paged during P1 IT incidents.', count: 18, updated: '2026/09/18 16:03', creator: 'p14', role: 'Viewer' },
  { id: 'g8', name: 'UX Team', desc: 'UX designers and researchers on the platform team.', count: 9, updated: '2026/09/02 13:30', creator: 'p01', role: 'Owner' },
]
export const GSEED: Record<string, { m: string[]; fill: (string | null)[]; col: [string, string][] }> = {
  g1: { m: ['p12','p24','p04','p20','p16'], fill: ['FMFG'], col: [['p12','Owner'],['p01','Editor'],['p24','Editor'],['p20','Viewer']] },
  g2: { m: ['p01','p22','p02','p03','p08','p10','p11','p14','p17','p21'], fill: ['PENG','PDEV','ITIS'], col: [['p01','Owner'],['p22','Editor'],['p02','Viewer']] },
  g3: { m: ['p17','p03','p08','p09','p05','p10'], fill: ['PENG','PDEV','FMFG','ITIS','HRCB'], col: [['p17','Owner'],['p01','Editor'],['p08','Viewer']] },
  g4: { m: ['p19','p13','p07'], fill: ['FESH'], col: [['p19','Owner'],['p13','Editor'],['p01','Viewer']] },
  g5: { m: [], fill: ['PENG','PDEV','FMFG','FESH','ITIS','HRCB','PUX'], col: [['p23','Owner'],['p06','Editor'],['p01','Viewer']] },
  g6: { m: ['p09','p05','p18','p03','p01'], fill: ['PUX','PDEV'], col: [['p09','Owner'],['p01','Editor'],['p05','Editor']] },
  g7: { m: ['p14','p11','p21'], fill: ['ITIS'], col: [['p14','Owner'],['p11','Editor'],['p01','Viewer']] },
  g8: { m: ['p01','p05','p09','p18'], fill: ['PUX'], col: [['p01','Owner'],['p09','Editor']] },
}

// ---------- formatting ----------
const WD = ['Sun','Mon','Tue','Wed','Thu','Fri','Sat']
const MO = ['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec']
export function pad(n: number) { return (n < 10 ? '0' : '') + n }
export function fmtN(n: number) { return Number(n).toLocaleString('en-US') }
export function parseDT(s?: string | null) { const m = /^(\d{4})\/(\d{2})\/(\d{2}) (\d{2}):(\d{2})$/.exec(s || ''); return m ? new Date(+m[1], +m[2] - 1, +m[3], +m[4], +m[5]) : null }
export function fmtDT(d: Date) { return d.getFullYear() + '/' + pad(d.getMonth() + 1) + '/' + pad(d.getDate()) + ' ' + pad(d.getHours()) + ':' + pad(d.getMinutes()) }
export function niceDT(d: Date) { return WD[d.getDay()] + ', ' + MO[d.getMonth()] + ' ' + d.getDate() + ', ' + d.getFullYear() + ' at ' + pad(d.getHours()) + ':' + pad(d.getMinutes()) }
export function addMin(d: Date, m: number) { return new Date(d.getTime() + m * 60000) }
// The DS DatePicker reads and writes ISO-like local strings: "YYYY-MM-DDTHH:mm"
export function toIso(d: Date) { return d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate()) + 'T' + pad(d.getHours()) + ':' + pad(d.getMinutes()) }
export function fromIso(s?: string | null) { const m = /^(\d{4})-(\d{2})-(\d{2})[T ](\d{2}):(\d{2})/.exec(s || ''); return m ? new Date(+m[1], +m[2] - 1, +m[3], +m[4], +m[5]) : null }
export function fmtPhone(d: string) { return d ? d.slice(0, 4) + '-' + d.slice(4, 7) + '-' + d.slice(7) : '' }
export function maskPhone(d: string) { return d ? '09••-•••-' + d.slice(7) : '' }
export function plural(n: number, one: string, many?: string) { return fmtN(n) + ' ' + (n === 1 ? one : (many || one + 's')) }
export function joinList(a: string[], conj = 'and') { return a.length <= 1 ? (a[0] || '') : a.slice(0, -1).join(', ') + ' ' + conj + ' ' + a[a.length - 1] }
export function fmtSize(b: number) { return b < 1048576 ? Math.max(1, Math.round(b / 1024)) + ' KB' : (b / 1048576).toFixed(1) + ' MB' }
export function cap1(s: string) { return s.replace(/^./, x => x.toUpperCase()) }
function hsh(s: string) { let h = 2166136261; for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619) } return h >>> 0 }
export function reqIdFor(r: Row) { return 'MC-' + r.created.slice(0, 10).replace(/\//g, '') + '-' + (hsh(r.id) % 9000 + 1000) }
export function vwidth(s: string) { let n = 0; for (const ch of String(s || '')) n += /[ᄀ-ᅟ⺀-꓏가-힣豈-﫿︰-﹏＀-｠￠-￦]/.test(ch) ? 2 : 1; return n }
export function cutAt(s: string, w: number) { let n = 0, i = 0; const a = Array.from(String(s || '')); for (; i < a.length; i++) { n += vwidth(a[i]); if (n > w) break } return a.slice(0, i).join('') }
export function placeholders(s: string) { const out: string[] = []; (String(s || '').match(/\[[^\]\n]{1,40}\]/g) || []).forEach(x => { if (out.indexOf(x) < 0) out.push(x) }); return out }

// ---------- HTML helpers for the email editor ----------
export function escHtml(s: string) { return String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;') }
export function textToHtml(t: string) {
  const s = String(t || '').trim()
  return s ? s.split(/\n{2,}/).map(p => '<p>' + escHtml(p).replace(/\n/g, '<br>') + '</p>').join('') : ''
}
export function htmlToText(h?: string) {
  const d = document.createElement('div')
  d.innerHTML = String(h || '').replace(/<br\s*\/?>/gi, '\n').replace(/<li[^>]*>/gi, '• ').replace(/<\/(p|div|li|h\d)>/gi, '\n')
  return (d.textContent || '').replace(/ /g, ' ').replace(/[ \t]+\n/g, '\n').replace(/\n{3,}/g, '\n\n').trim()
}
export function cleanHtml(h?: string) {
  return String(h || '').replace(/<(script|style|iframe|object|embed)[\s\S]*?<\/\1>/gi, '').replace(/\son\w+\s*=\s*("[^"]*"|'[^']*')/gi, '').replace(/javascript:/gi, '')
}

// ---------- people, groups and orgs ----------
export function genPerson(key: string, org?: string | null): Person {
  const id = 'x' + key
  if (PMAP[id]) return PMAP[id]
  const h = hsh(key), su = SUR[h % SUR.length], gv = GIV[(h >>> 7) % GIV.length], hasCo = (h % 3) !== 0
  const p: Person = { id, zh: su[0] + gv[0], en: gv[1] + ' ' + su[1], nt: (gv[1].charAt(0) + su[1]).toLowerCase() + ((h >>> 13) % 90 + 10), emp: String(100000 + (h % 30000)), org: org || ORGS[(h >>> 3) % ORGS.length].code, title: TITLES[(h >>> 17) % TITLES.length], mvpn: hasCo ? '88' + String(60000 + (h % 9999)) : '', co: '0918' + String(100000 + (h % 899999)), pp: (h % 4) === 0 ? '09' + String(10000000 + (h % 89999999)) : '', dev: (h % 9) !== 0, desk: (h % 6) !== 0, c: h % 8, gen: true, ini: '' }
  p.ini = initials(p.en)
  PMAP[id] = p
  return p
}
// External contacts are stored like people so groups can hold them too
export function extPerson(value: string): Person {
  const id = 'xe:' + value
  if (!PMAP[id]) {
    const phone = value.indexOf('@') < 0
    PMAP[id] = { id, extKind: phone ? 'phone' : 'email', value, zh: '', en: value, nt: '', emp: '', org: 'External', title: phone ? 'External phone number' : 'External email', mvpn: '', co: phone ? value.replace(/\D/g, '') : '', pp: '', dev: false, desk: false, c: 7, ini: phone ? '#' : '@' }
  }
  return PMAP[id]
}
export function membersFor(g: Group, groups: Group[] = [], depth = 0): { pid: string }[] {
  if (g.aud) {
    const seen: Record<string, boolean> = {}, out: { pid: string }[] = []
    const push = (pid?: string) => { if (pid && !seen[pid]) { seen[pid] = true; out.push({ pid }) } }
    g.aud.forEach(t => {
      if (t.type === 'person') push(t.id)
      else if (t.type === 'org') orgMembers(t.id!).forEach(p => push(p.id))
      else if (t.type === 'ext') push(extPerson(t.email!).id)
      else if (t.type === 'group' && depth < 3) { const sub = groups.find(x => x.id === t.id); if (sub) membersFor(sub, groups, depth + 1).forEach(m => push(m.pid)) }
    })
    return out
  }
  if (g.members) return g.members
  const seed = GSEED[g.id] || { m: [], fill: [null] }
  const out = seed.m.map(pid => ({ pid }))
  let i = 0
  while (out.length < g.count) { const p = genPerson(g.id + '-m' + i, seed.fill[i % seed.fill.length]); out.push({ pid: p.id }); i++ }
  return out
}
export function orgMembers(code: string): Person[] {
  const o = ORGS.find(x => x.code === code)
  const out = PEOPLE.filter(p => p.org === code)
  let i = 0
  while (o && out.length < o.count) { out.push(genPerson('org-' + code + '-' + i, code)); i++ }
  return out
}
export function flatten(tags: Tag[], groups: Group[]): { pid: string }[] {
  const seen: Record<string, boolean> = {}, out: { pid: string }[] = []
  const push = (pid?: string) => { if (pid && !seen[pid]) { seen[pid] = true; out.push({ pid }) } }
  tags.forEach(t => {
    if (t.type === 'person') push(t.id)
    else if (t.type === 'group') { const g = groups.find(x => x.id === t.id); if (g) membersFor(g, groups).forEach(m => push(m.pid)) }
    else if (t.type === 'org') orgMembers(t.id!).forEach(p => push(p.id))
  })
  return out
}
export function audToTags(aud: [string, string][]): Tag[] {
  return (aud || []).map(a => a[0] === 'g' ? { key: 'g:' + a[1], type: 'group' as const, id: a[1] } : a[0] === 'o' ? { key: 'o:' + a[1], type: 'org' as const, id: a[1] } : a[0] === 'e' ? { key: 'e:' + a[1], type: 'ext' as const, email: a[1] } : { key: 'p:' + a[1], type: 'person' as const, id: a[1] })
}
export function tagsToAud(tags: Tag[]): [string, string][] { return tags.map(t => [t.type === 'group' ? 'g' : t.type === 'org' ? 'o' : t.type === 'ext' ? 'e' : 'p', (t.type === 'ext' ? t.email : t.id) as string]) }

// external receivers: an email address gets Email only; a phone number has no app, so it gets the SMS fallback
export function phoneDigits(s: string) { const t = String(s || '').trim(); if (!/^\+?[\d\s().-]{8,20}$/.test(t)) return ''; const d = t.replace(/[^\d+]/g, ''); return d.replace(/\+/g, '').length >= 8 ? d : '' }
export function fmtExtPhone(d: string) { return /^09\d{8}$/.test(d) ? d.slice(0, 4) + '-' + d.slice(4, 7) + '-' + d.slice(7) : d }
export function isExtPhone(t: Tag) { return t.type === 'ext' && (t.email || '').indexOf('@') < 0 }
// an MVPN no one uses (2026-11-23, engineering: some MVPNs aren't tied to a person): added as the MVPN itself, kept
// as "MVPN 1234567"; it gets SMS like an outside number, with its own icon
export function isExtMvpn(t: Tag) { return t.type === 'ext' && (t.email || '').indexOf('MVPN ') === 0 }
// SMS phone columns: a row that can't use this phone, shown as "—": an external contact, or a person with no
// personal phone on file (every employee has a company mobile, 2026-11-16; replaces the "No phone" tag)
export const noPhoneCell = (t: Tag, k: 'co' | 'pp') => t.type === 'ext' || (k === 'pp' && t.type === 'person' && !(PMAP[t.id!] && PMAP[t.id!].pp))

// ---------- list matching (batch import, group member paste) ----------
export type Match =
  | { kind: 'one'; p: Person; by: string; tok?: string }
  | { kind: 'org'; org: Org; by: string; tok?: string }
  | { kind: 'ext'; email: string; by: string; tok?: string }
  | { kind: 'amb'; cands: Person[]; by: string; tok?: string }
  | { kind: 'miss'; why: string; tok?: string }
export function splitTokens(text: string) { return String(text || '').split(/[\n,;，、；\t]+/).map(x => x.trim()).filter(Boolean) }
export function matchOne(tok: string, opts: { allowExt?: boolean; extWhy?: string; phoneBy?: string; noExtEmail?: boolean; noExtPhone?: boolean }): Match {
  const t = tok.trim(), low = t.toLowerCase(), digits = t.replace(/\D/g, '')
  const org = ORGS.find(o => o.code.toLowerCase() === low)
  if (org) return { kind: 'org', org, by: 'Org ID' }
  if (t.indexOf('@') > 0) {
    if (!EMAIL_RE.test(t)) return { kind: 'miss', why: 'Not a valid email address' }
    const parts = low.split('@')
    if (parts[1] === DOMAIN) { const p = PEOPLE.find(x => x.nt === parts[0]); return p ? { kind: 'one', p, by: 'Email' } : { kind: 'miss', why: 'No employee with this email' } }
    return opts.allowExt ? { kind: 'ext', email: low, by: 'External email' } : { kind: 'miss', why: opts.extWhy || 'External addresses can’t be group members' }
  }
  if (/^\d{6}$/.test(t)) { const p = PEOPLE.find(x => x.emp === t); return p ? { kind: 'one', p, by: 'Employee ID' } : { kind: 'miss', why: 'No employee with this ID' } }
  if (/^\d{7}$/.test(t)) { const p = PEOPLE.find(x => x.mvpn === t); return p ? { kind: 'one', p, by: 'MVPN' } : { kind: 'miss', why: 'No one uses this MVPN' } }
  if (/^[\d\s+()-]+$/.test(t) && /^09\d{8}$/.test(digits)) {
    const p = PEOPLE.find(x => x.co === digits || x.pp === digits)
    if (p) return { kind: 'one', p, by: opts.phoneBy || (p.co === digits ? 'Company mobile' : 'Personal phone') }
    if (opts.allowExt) return { kind: 'ext', email: fmtExtPhone(digits), by: 'External phone number' }
    return { kind: 'miss', why: 'No employee with this phone number' }
  }
  if (/^[a-z][a-z0-9._-]{1,19}$/i.test(t)) { const p = PEOPLE.find(x => x.nt === low); if (p) return { kind: 'one', p, by: 'NT account' } }
  let hits = PEOPLE.filter(x => x.zh === t || x.en.toLowerCase() === low)
  if (!hits.length) hits = PEOPLE.filter(x => x.en.split(' ')[0].toLowerCase() === low)
  if (hits.length === 1) return { kind: 'one', p: hits[0], by: 'Name' }
  if (hits.length > 1) return { kind: 'amb', cands: hits, by: 'Name' }
  if (opts.allowExt) { const d = phoneDigits(tok); if (d) return { kind: 'ext', email: fmtExtPhone(d), by: 'External phone number' } }
  return { kind: 'miss', why: 'No match in the employee directory' }
}
export function parseList(text: string, opts: { allowExt?: boolean; extWhy?: string; phoneBy?: string; noExtEmail?: boolean; noExtPhone?: boolean }): Match[] {
  const out: Match[] = []
  splitTokens(text).forEach(tok => {
    const m = matchOne(tok, opts)
    if (m.kind === 'miss' && /\s/.test(tok)) {
      const parts = tok.split(/\s+/).filter(Boolean)
      const ms = parts.map(x => matchOne(x, opts))
      if (parts.length > 1 && ms.every(x => x.kind !== 'miss')) { ms.forEach((x, i) => out.push(Object.assign({ tok: parts[i] }, x))); return }
    }
    out.push(Object.assign({ tok }, m))
  })
  return out
}
// A pasted list holds one kind of data, chosen before pasting: every entry is matched as that kind only,
// so "8861588" can't be read as an MVPN in one list and an employee ID in another.
export type ListKind = 'nt' | 'emp' | 'name' | 'email' | 'phone' | 'mvpn' | 'org'
// no Names: with over 100,000 employees, many share the exact same name
export const LIST_KINDS: ListKind[] = ['nt', 'emp', 'email', 'phone', 'mvpn', 'org']
export const LIST_SAMPLES: Record<ListKind, string> = {
  nt: 'gywu, cmchen, ytchang, celee\nsywangd, psyang, a19999',
  emp: '120588, 112306, 110958, 114389\n999999, 12345',
  name: '陳怡君\nKevin Lin\nGrace Wu\n王小明',
  email: 'gywu@company.com, cmchen@company.com\npartner@example.com\nnobody@company.com, not-an-email',
  phone: '0918-226-588\n0921660734\n0988-000-111\n0900-000-000',
  mvpn: '8861588, 8860217, 8868842\n8866904, 9999999',
  org: 'PUX\nFMFG\nXYZ/123',
}
export function matchAs(tok: string, kind: ListKind, opts: { allowExt?: boolean; extWhy?: string; phoneBy?: string; noExtEmail?: boolean; noExtPhone?: boolean }): Match {
  const t = tok.trim(), low = t.toLowerCase(), digits = t.replace(/\D/g, '')
  if (kind === 'org') { const org = ORGS.find(o => o.code.toLowerCase() === low); return org ? { kind: 'org', org, by: 'Org ID' } : { kind: 'miss', why: 'No org with this ID' } }
  if (kind === 'nt') {
    if (!/^[a-z][a-z0-9._-]{1,19}$/i.test(t)) return { kind: 'miss', why: 'Not an NT account' }
    const p = PEOPLE.find(x => x.nt === low); return p ? { kind: 'one', p, by: 'NT account' } : { kind: 'miss', why: 'No employee with this NT account' }
  }
  if (kind === 'emp') {
    if (!/^\d{6}$/.test(t)) return { kind: 'miss', why: 'Not a 6-digit employee ID' }
    const p = PEOPLE.find(x => x.emp === t); return p ? { kind: 'one', p, by: 'Employee ID' } : { kind: 'miss', why: 'No employee with this ID' }
  }
  if (kind === 'mvpn') {
    if (!/^\d{7}$/.test(t)) return { kind: 'miss', why: 'Not a 7-digit MVPN' }
    const p = PEOPLE.find(x => x.mvpn === t); return p ? { kind: 'one', p, by: 'MVPN' } : { kind: 'miss', why: 'No one uses this MVPN' }
  }
  if (kind === 'email') {
    if (!EMAIL_RE.test(t)) return { kind: 'miss', why: 'Not a valid email address' }
    const parts = low.split('@')
    if (parts[1] === DOMAIN) { const p = PEOPLE.find(x => x.nt === parts[0]); return p ? { kind: 'one', p, by: 'Email' } : { kind: 'miss', why: 'No employee with this email' } }
    if (opts.noExtEmail) return { kind: 'miss', why: 'Email isn’t a selected channel' }
    return opts.allowExt ? { kind: 'ext', email: low, by: 'External email' } : { kind: 'miss', why: opts.extWhy || 'External addresses can’t be group members' }
  }
  if (kind === 'phone') {
    const d = /^09\d{8}$/.test(digits) ? digits : phoneDigits(t)
    if (!d) return { kind: 'miss', why: 'Not a phone number' }
    const p = PEOPLE.find(x => x.co === d || x.pp === d)
    if (p) return { kind: 'one', p, by: opts.phoneBy || (p.co === d ? 'Company mobile' : 'Personal phone') }
    if (opts.noExtPhone) return { kind: 'miss', why: 'SMS fallback isn’t a selected channel' }
    return opts.allowExt ? { kind: 'ext', email: fmtExtPhone(d), by: 'External phone number' } : { kind: 'miss', why: 'No employee with this phone number' }
  }
  let hits = PEOPLE.filter(x => x.zh === t || x.en.toLowerCase() === low)
  if (!hits.length) hits = PEOPLE.filter(x => x.en.split(' ')[0].toLowerCase() === low)
  if (hits.length === 1) return { kind: 'one', p: hits[0], by: 'Name' }
  if (hits.length > 1) return { kind: 'amb', cands: hits, by: 'Name' }
  return { kind: 'miss', why: 'No employee with this name' }
}
export function parseListAs(text: string, kind: ListKind, opts: { allowExt?: boolean; extWhy?: string; phoneBy?: string; noExtEmail?: boolean; noExtPhone?: boolean }): Match[] {
  return splitTokens(text).map(tok => Object.assign({ tok }, matchAs(tok, kind, opts)))
}
export const SAMPLE_SEND = 'gywu, cmchen, 112306, ytchang, celee, sywangd, 110958, psyang, chhsu, shcheng\nythsieh; hykuo; prhung; 114389; chchiu; ycliao; shlai; cnchou; thliu\n陳怡君\nKevin Lin\nPUX\n0921660734\na19999\n0988-000-111'
export const SAMPLE_GROUP = 'ytchang, 115630, Kevin Lin\n0920-775-641; 66904\nPUX\npartner@example.com, a19999'

// ---------- templates ----------
// Templates store message text by format, not by channel: notification text (Mobile notifications and Desktop notifications),
// SMS text, and an optional separate email. They don't store receivers or attachments.
export const TEMPLATES: Template[] = [
  { id: 't1', name: 'Emergency drill notice', sender: 'S05 Facility', title: 'Fire drill at [time] today', content: 'A fire evacuation drill starts at [time] in [building]. Follow your area’s evacuation route and gather at [assembly point]. Do not use elevators.', dSender: 'S05 Facility', dTitle: 'Fire drill at [time]', dContent: 'Fire drill at [time] in [building]. Gather at [assembly point].', sms: 'Fire drill [time] today at [building]. Gather at [assembly point].', email: { mode: 'same' }, shared: [['o', 'FMFG'], ['o', 'FESH']], updated: '2026/09/12 09:12', owner: 'p12' },
  { id: 't2', name: 'Typhoon work arrangement', sender: 'ESH Emergency', title: 'Typhoon alert: work arrangement for [date]', content: 'Due to the typhoon warning, office staff should work from home on [date]. Production shift staff, follow your section manager’s arrangement. Check Workspace for updates.', dSender: 'ESH Emergency', dTitle: 'Typhoon: work home', dContent: 'Typhoon warning: office staff work from home on [date].', sms: 'Typhoon alert: office staff WFH on [date]. Production shifts as arranged.', email: { mode: 'own', subject: 'Typhoon alert: work arrangement for [date]', html: '<p>Due to the typhoon warning, work arrangements for <b>[date]</b> are as follows.</p><ul><li><b>Office staff:</b> work from home. Keep Workspace and Teams open during working hours.</li><li><b>Production shift staff:</b> follow your section manager’s arrangement.</li><li><b>Commuting:</b> don’t travel if your city announces a work and school closure.</li></ul><p>Updates are posted on the <a href="https://workspace.example.com/esh/typhoon">ESH typhoon page</a>.</p><p>ESH Emergency</p>' }, shared: [['o', 'FESH'], ['o', 'FMFG'], ['o', 'PENG'], ['o', 'ITIS']], updated: '2026/08/28 14:35', owner: 'p19' },
  { id: 't3', name: 'Shift change reminder', sender: 'S05 MFG3', title: 'Shift handover moves to [time]', content: 'Starting [date], the shift handover meeting moves to [time] in [room]. Shift leads, please update your handover notes before the meeting.', dSender: 'S05 MFG3', dTitle: 'Handover at [time]', dContent: 'From [date], shift handover is at [time] in [room].', sms: '', email: { mode: 'same' }, shared: [['o', 'FMFG']], updated: '2026/09/30 10:48', owner: 'p24' },
  { id: 't4', name: 'System maintenance window', sender: 'Platform Ops', title: '[System] maintenance: [date] [time]', content: '[System] will be unavailable on [date] from [start] to [end] (GMT+8). Save your work before the window starts.', dSender: 'Platform Ops', dTitle: '[System] downtime', dContent: '[System] is down on [date], [start]–[end] (GMT+8).', sms: '', email: { mode: 'own', subject: '[System] maintenance on [date], [start]–[end]', html: '<p>Hi all,</p><p><b>[System]</b> will be unavailable on <b>[date] from [start] to [end]</b> (GMT+8) while we [reason].</p><p>During the window:</p><ul><li>You can’t sign in to [System].</li><li>Unsaved work may be lost, so save before [start].</li></ul><p>Follow progress on the <a href="https://workspace.example.com/status">Workspace status page</a>.</p><p>Platform Ops</p>' }, shared: [['o', 'PENG'], ['o', 'PDEV'], ['p', 'p14']], updated: '2026/10/02 16:20', owner: 'p01' },
  { id: 't5', name: 'Password expiry reminder', sender: 'IT Service Desk', title: 'Your password expires in [n] days', content: 'Change your Windows password before [date] to keep access to Workspace and email. Press Ctrl+Alt+Del and choose Change a password.', dSender: 'IT Service Desk', dTitle: 'Password expiring', dContent: 'Change your Windows password before [date].', sms: '', email: { mode: 'same' }, shared: [['o', 'ITIS']], updated: '2026/07/19 11:05', owner: 'p11' },
  { id: 't6', name: 'Event invitation', sender: 'HR Benefits', title: '', content: '', sms: '', email: { mode: 'own', subject: 'You’re invited: [event] on [date]', html: '<p>Hi all,</p><p>Join us for <b>[event]</b> on [date] at [location]. [One sentence on why it matters.]</p><p>Sign up in <a href="https://workspace.example.com/hr">Workspace › HR Services</a> by [deadline].</p><p>[Team name]</p>' }, shared: [['o', 'HRCB']], updated: '2026/09/05 13:42', owner: 'p06' },
  { id: 't7', name: 'Training invitation', sender: 'HR Talent', title: 'Training on [date]: [course name]', content: 'You’re registered for [course name] on [date], [time] in [room]. Details are in your email.', dSender: 'HR Talent', dTitle: 'Training on [date]', dContent: '[course name] on [date], [time] in [room].', sms: '', email: { mode: 'own', subject: '[Course name]: your session on [date]', html: '<p>Hi,</p><p>You’re registered for <b>[course name]</b> on [date], [time] in [room].</p><ul><li>Bring your badge and laptop.</li><li>Can’t attend? Cancel in <a href="https://workspace.example.com/learning">Workspace › Learning</a> so someone on the waitlist can join.</li></ul><p>[Team name]</p>' }, shared: [['o', 'HRCB']], updated: '2026/08/14 15:18', owner: 'p23' },
  { id: 't8', name: 'Incident resolved', sender: 'Platform Ops', title: 'Resolved: [issue]', content: 'The [issue] reported at [start time] is resolved. [What users should do now, if anything.] Thanks for your patience.', dSender: 'Platform Ops', dTitle: 'Resolved: [issue]', dContent: '[issue] is resolved. [What users should do]', sms: '', email: { mode: 'same' }, shared: [['p', 'p22'], ['p', 'p02'], ['o', 'ITIS']], updated: '2026/10/16 08:56', owner: 'p01' },
  { id: 't9', name: 'Weekly release digest', sender: 'Platform Ops', title: '', content: '', sms: '', email: { mode: 'own', subject: 'Weekly release digest: [week]', html: '<p>This week in Workspace:</p><ul><li>[Change 1]</li><li>[Change 2]</li><li>[Change 3]</li></ul><p>Full changelog in <a href="https://workspace.example.com/whats-new">Workspace › What’s new</a>.</p>' }, shared: [], updated: '2026/10/09 17:03', owner: 'p01' },
]
export function tplHasNotif(t: Template) { return !!((t.title || '').trim() || (t.content || '').trim()) }
// the text a template gives Desktop notifications: its own, or (not set) the Mobile notifications text
export function tplDesk(t: Template) { return t.dTitle === undefined && t.dContent === undefined && t.dSender === undefined ? { sender: t.sender || '', title: t.title || '', content: t.content || '' } : { sender: t.dSender || '', title: t.dTitle || '', content: t.dContent || '' } }
export function tplHasDesk(t: Template) { const d = tplDesk(t); return !!(d.title.trim() || d.content.trim()) }
export function tplHasEmail(t: Template) { return !!(t.email && t.email.mode === 'own') }
export type Fmt = 'push' | 'desktop' | 'sms' | 'email' | 'workspace'
export function tplHasWs(t: Template) { return !!(t.ws && (t.ws.title.trim() || t.ws.html.trim())) }
export function tplFormats(t: Template): Fmt[] { const f: Fmt[] = []; if (tplHasWs(t)) f.push('workspace'); if (tplHasNotif(t)) f.push('push'); if (tplHasDesk(t)) f.push('desktop'); if ((t.sms || '').trim()) f.push('sms'); if (tplHasEmail(t)) f.push('email'); return f }

// ---------- messages ----------
const R = (r: Omit<Row, 'sms' | 'channels'> & { channel: string; smsText?: string }): Row => {
  const { channel, ...rest } = r
  const channels: Channel[] = channel === 'push_sms' ? ['push'] : [channel as Channel]
  return { ...rest, channels, sms: channel === 'push_sms' }
}
const ROWS_V1: Row[] = [
  R({ id: 'm017', sender: 'Platform Ops', tpl: 't4', title: 'Workspace maintenance: Sat 12/5 02:00–04:00', content: 'Workspace will be unavailable on Sat, Dec 5 from 02:00 to 04:00 (GMT+8) for a database upgrade. Save your work before 01:50.', channel: 'desktop', status: 'scheduled', created: '2026/10/19 10:42', sched: '2026/12/04 17:00', total: 312, ok: 0, creator: 'p01', aud: [['g','g3']] }),
  R({ id: 'm016', sender: 'S05 Facility', tpl: 't1', title: 'Fire drill today 14:00, S05 P5', content: 'A fire evacuation drill starts at 14:00 in Site 5 Phase 5, Building B. Follow your area’s evacuation route and gather at Assembly Point C. Do not use elevators.', smsText: 'Fire drill 14:00 today at S05 P5 Bldg B. Gather at Assembly Point C.', channel: 'push_sms', status: 'progress', created: '2026/10/19 10:05', sched: null, total: 412, ok: 268, creator: 'p12', aud: [['o','FMFG']] }),
  R({ id: 'm015', sender: 'S05 Facility', tpl: null, title: 'Badge reader upgrade', content: 'Badge readers at Site 5 gates 2 to 4 will be upgraded on Dec 1 between 06:00 and 07:00. If your badge isn’t accepted after 07:00, tap it twice and wait 3 seconds.', channel: 'push', status: 'scheduled', created: '2026/10/17 15:55', sched: '2026/12/01 05:30', total: 86, ok: 0, creator: 'p12', aud: [['g','g1']] }),
  R({ id: 'm014', sender: 'IT Service Desk', tpl: null, title: 'VPN client update required by Oct 23', content: 'Update your VPN client to version 6.2 before Oct 23. Open Software Center, search for VPN and select Update. Older versions will be blocked after the deadline.', channel: 'desktop', status: 'sent', created: '2026/10/18 16:30', sched: null, total: 140, ok: 138, creator: 'p14', aud: [['o','ITIS']], fr: [['Desktop agent offline for 7+ days'], ['Desktop agent not installed']], fo: 'ITIS' }),
  R({ id: 'm013', sender: 'HR Benefits', tpl: 't6', title: 'Annual health check sign-up opens Dec 2', content: 'Hi all,\n\nSign-up for the 2026 annual health check opens on Dec 2 at 09:00 in Workspace › HR Services. Slots at the on-site clinic fill quickly, so book early.\n\nIf you need a slot outside working hours, reply to this email.\n\nHR Benefits', channel: 'email', status: 'scheduled', created: '2026/10/18 11:15', sched: '2026/12/02 09:00', total: 152, ok: 0, creator: 'p06', aud: [['o','PENG'], ['o','PDEV'], ['o','PUX']] }),
  R({ id: 'm012', sender: 'ESH Emergency', tpl: 't2', title: 'Typhoon: work from home 10/17', content: 'Due to the typhoon warning, office staff at the northern sites should work from home on Oct 17. Production shift staff, follow your section manager’s arrangement. Check Workspace for updates.', smsText: 'Typhoon alert: office staff WFH on 10/17. Production shifts as arranged.', channel: 'push_sms', status: 'sent', created: '2026/10/16 18:20', sched: null, total: 96, ok: 93, creator: 'p19', aud: [['o','FESH']], fw: ['p07'], fr: [['App unregistered', 'SMS fallback: number not in service'], ['Device unreachable for 72+ hours', 'SMS fallback: carrier rejected the message'], ['App unregistered', 'SMS fallback: no phone number on file']], fo: 'FESH' }),
  R({ id: 'm011', sender: 'Platform Ops', tpl: null, title: 'Resolved: file sync delay', content: 'The file sync delay reported at 09:40 is resolved. Files uploaded between 09:40 and 10:25 are now available. Thanks for your patience.', channel: 'push', status: 'sent', created: '2026/10/16 10:31', sched: null, total: 24, ok: 24, creator: 'p01', aud: [['g','g2']] }),
  R({ id: 'm010', sender: 'S05 MFG3', tpl: 't3', title: 'Shift handover at 07:15 now', content: 'Starting Oct 20, the day-shift handover meeting moves to 07:15 in room 3F-07. Night-shift leads, please update your handover notes before 07:00.', channel: 'push', status: 'sent', created: '2026/10/15 17:48', sched: null, total: 86, ok: 86, creator: 'p24', aud: [['g','g1']] }),
  R({ id: 'm009', sender: 'S04 ESH', tpl: 't1', title: 'Gas detection drill 09:00', content: 'ERT members: the gas detection drill starts at 09:00 in Site 4 Phase 7. Report to the ERT room by 08:45 with your full kit.', smsText: 'Gas drill 09:00 at S04 P7. ERT report to the ERT room by 08:45.', channel: 'push_sms', status: 'error', created: '2026/10/15 08:12', sched: null, total: 45, ok: 0, creator: 'p13', aud: [['g','g4']], fr: [['Not dispatched (MC-5031)']], fo: 'FESH', err: { title: 'The dispatch service timed out at 08:36.', text: 'No one received this message. The platform team was alerted automatically, and you can resend now.' } }),
  R({ id: 'm008', sender: 'Design System Guild', tpl: null, title: 'Design system 3.2 release notes', content: 'Hi everyone,\n\nDesign system 3.2 is out. Highlights: a denser data table option, a new Stepper component, and status colors that now meet 4.5:1 contrast.\n\nFull notes and migration tips are on the design system site.\n\nDesign System Guild', channel: 'email', status: 'sent', created: '2026/10/14 15:02', sched: null, total: 39, ok: 38, creator: 'p09', aud: [['g','g6'], ['e','lena.ho@example.com'], ['e','mark.tan@example.com']], fx: [['mark.tan@example.com', 'Recipient address rejected (550)']] }),
  R({ id: 'm007', sender: 'HR Talent', tpl: 't7', title: 'New hire orientation: Day 2 agenda', content: 'Welcome to Day 2!\n\nWe start at 09:00 in Training Center Room 2A. Today covers information security, ESH basics and a tour of Workspace.\n\nBring your badge and laptop.\n\nHR Talent', channel: 'email', status: 'sent', created: '2026/10/12 17:40', sched: '2026/10/13 08:00', total: 128, ok: 128, creator: 'p23', aud: [['g','g5']] }),
  R({ id: 'm006', sender: 'IT Security', tpl: null, title: 'Phishing alert: fake payroll emails', content: 'Emails claiming to be from Payroll ask you to confirm bank details. Don’t click the links. Use Report Phishing in Outlook, then delete the email.', channel: 'desktop', status: 'sent', created: '2026/10/12 14:12', sched: null, total: 470, ok: 466, creator: 'p21', aud: [['g','g3'], ['o','PDEV'], ['o','HRCB'], ['o','PUX']], fr: [['Desktop agent not installed'], ['Desktop agent offline for 7+ days']] }),
  R({ id: 'm005', sender: 'Platform Ops', tpl: null, title: 'Weekly release digest: W41', content: 'This week in Workspace:\n\n• Search: faster results for people and documents\n• Calendar: room booking now shows equipment\n• Message Center: approval status for SMS fallback\n\nFull changelog in Workspace › What’s new.', channel: 'email', status: 'error', created: '2026/10/09 17:00', sched: '2026/10/10 09:00', total: 58, ok: 0, creator: 'p22', aud: [['o','PENG']], fr: [['Not delivered (MC-4102)']], fo: 'PENG', err: { title: 'The mail relay rejected this batch at 09:00 on Oct 10.', text: 'No one received this email. Resend once the relay is back to normal.' } }),
  R({ id: 'm004', sender: 'S05 Facility', tpl: null, title: 'Chiller maintenance tonight', content: 'Chiller #3 in Site 5 Phase 3 will be under maintenance from 18:00 to 22:00. Expect higher temperatures in the basement. Contact Facility at ext. 7788 with any issues.', channel: 'push', status: 'sent', created: '2026/10/08 13:26', sched: '2026/10/08 17:30', total: 412, ok: 405, creator: 'p20', aud: [['o','FMFG']], fr: [['App unregistered'], ['App unregistered'], ['Notifications turned off on the device'], ['App unregistered'], ['Device unreachable for 72+ hours'], ['App unregistered'], ['Notifications turned off on the device']], fo: 'FMFG' }),
  R({ id: 'm003', sender: 'UX Team', tpl: null, title: 'Looking for usability test volunteers', content: 'Hi,\n\nWe’re testing a new approval flow in Workspace and need 8 volunteers for 30-minute sessions on Oct 8 and 9. Sessions are remote, and there’s a small thank-you gift.\n\nReply to this email to sign up.\n\nUX Team', channel: 'email', status: 'sent', created: '2026/10/06 10:10', sched: null, total: 30, ok: 30, creator: 'p01', aud: [['g','g8'], ['o','PUX']] }),
  R({ id: 'm002', sender: 'IT Service Desk', tpl: null, title: 'Office suite update rolls out this week', content: 'An office suite update is rolling out to IT Infrastructure this week. Restart when prompted to finish installing. Questions? Open a ticket in Workspace.', channel: 'desktop', status: 'sent', created: '2026/10/02 11:45', sched: null, total: 140, ok: 140, creator: 'p11', aud: [['o','ITIS']] }),
  R({ id: 'm001', sender: 'ESH Emergency', tpl: null, title: 'Earthquake drill Oct 3 10:00', content: 'The quarterly earthquake drill starts Oct 3 at 10:00. When the alarm sounds: drop, cover and hold on, then follow your floor warden to the assembly point.', smsText: 'Quake drill Oct 3 10:00. Drop, cover, hold on. Follow your warden.', channel: 'push_sms', status: 'sent', created: '2026/09/30 16:20', sched: '2026/10/03 09:30', total: 96, ok: 96, creator: 'p19', aud: [['o','FESH']] }),
]
// v2 additions: multi-channel examples
function buildRows(): Row[] {
  const rows = ROWS_V1.map(r => ({ ...r }))
  const byId = (id: string) => rows.find(r => r.id === id)!
  rows.forEach(r => { if (r.channels.indexOf('email') >= 0 && !r.email) r.email = { mode: 'own', subject: r.title, html: textToHtml(r.content), atts: [] } })
  const hc = byId('m013')
  hc.email = { mode: 'own', subject: hc.title, html: textToHtml(hc.content), atts: [{ name: 'Health_check_2026_guide.pdf', size: 842000 }] }
  Object.assign(hc, { channels: ['push', 'email'], title: 'Health check sign-up opens at 09:00 today', content: 'Book your 2026 annual health check in Workspace › HR Services. Slots at the on-site clinic fill quickly.' })
  Object.assign(byId('m006'), { channels: ['desktop', 'email'], ok: 470, email: { mode: 'same' }, byCh: { desktop: [466, 470], email: [470, 470] } })
  Object.assign(byId('m012'), { byCh: { push: [90, 96], sms: [3, 6] } })
  rows.unshift(
    { id: 'm019', sender: 'ESH Emergency', tpl: 't2', title: 'Typhoon: work plan for 10/22', content: 'Due to the typhoon warning, office staff should work from home on Oct 22. Production shift staff, follow your section manager’s arrangement. Check Workspace for updates.', smsText: 'Typhoon alert: office staff WFH on 10/22. Production shifts as arranged.', channels: ['push', 'email'], sms: true, status: 'progress', created: '2026/10/21 08:40', sched: null, total: 292, ok: 241, creator: 'p19', aud: [['o', 'PENG'], ['o', 'PDEV'], ['o', 'ITIS'], ['o', 'PUX']], email: { mode: 'own', subject: 'Typhoon alert: work arrangement for Oct 22', html: (TEMPLATES[1].email.html || '').replace(/\[date\]/g, 'Oct 22'), atts: [] } },
    { id: 'm018', sender: 'S05 Facility', tpl: null, title: 'Power maintenance Sat 12/6', content: 'Planned power maintenance in Site 5 Phase 5 on Sat, Dec 6 from 08:00 to 12:00. Tools on UPS aren’t affected. Details are in your email.', channels: ['push', 'desktop', 'email'], sms: false, status: 'scheduled', created: '2026/10/20 16:12', sched: '2026/12/05 17:00', total: 412, ok: 0, creator: 'p20', aud: [['o', 'FMFG']], email: { mode: 'own', subject: 'Planned power maintenance: Site 5 Phase 5, Sat Dec 6 08:00–12:00', html: '<p>Hi all,</p><p>Planned power maintenance takes place in <b>Site 5 Phase 5</b> on <b>Sat, Dec 6 from 08:00 to 12:00</b>.</p><ul><li>Tools on UPS aren’t affected.</li><li>Non-UPS tools in zones B and C are powered down at 07:45.</li><li>Shift leads: confirm your tool list with Facility by Dec 4.</li></ul><p>The schedule and the affected tool list are attached.</p><p>S05 Facility · ext. 7788</p>', atts: [{ name: 'F18P5_power_maintenance_schedule.pdf', size: 1240000 }, { name: 'Affected_tools_zone_B_C.xlsx', size: 386000 }] } },
  )
  return rows
}
export const ROWS0 = buildRows()

// ---------- teams ----------
// A team is a set of people who send as one unit, open like a chat group: any member can add or remove
// members, and anyone can leave. A message belongs to one person or one team; a template or audience group
// belongs to one person and can be shared with any number of teams.
export interface Team { id: string; name: string; desc: string; created: string; members: { pid: string }[] }
const TM = (pids: string): Team['members'] => pids.split(' ').map(pid => ({ pid }))
export const TEAMS: Team[] = [
  // IT_Notice (2026-12-04): IT infrastructure and equipment notices; first in the sidebar
  { id: 'tm6', name: 'IT_Notice', desc: 'Notices about IT infrastructure, systems and equipment.', created: '2026/01/15', members: TM('p14 p11 p01 p21') },
  { id: 'tm4', name: 'UX Team', desc: 'Research recruiting and design system updates.', created: '2026/06/30', members: TM('p09 p01 p05 p18') },
  { id: 'tm1', name: 'Platform Ops', desc: 'Workspace operations: maintenance windows, incidents and release notes.', created: '2026/03/02', members: TM('p01 p22 p02 p10 p08 p17') },
  { id: 'tm2', name: 'Site 5 Communications', desc: 'Facility and shift notices for Site 5.', created: '2026/05/18', members: TM('p12 p20 p24 p04 p16 p01') },
  { id: 'tm3', name: 'ESH Emergency', desc: 'Emergency alerts and drills.', created: '2026/04/09', members: TM('p19 p13 p07 p01') },
  { id: 'tm5', name: 'IT Service Desk', desc: 'IT notices for employees.', created: '2026/02/11', members: TM('p14 p11 p21') },
]
// which space owns what in the sample data; anything not listed is in its creator's personal space
const ROW_TEAM: Record<string, string> = {
  m017: 'tm1', m005: 'tm1', m011: 'tm1', m016: 'tm2', m015: 'tm2', m018: 'tm2', m004: 'tm2', m010: 'tm2',
  m019: 'tm3', m012: 'tm3', m009: 'tm3', m001: 'tm3', m008: 'tm4', m003: 'tm4', m014: 'tm5', m002: 'tm5', m006: 'tm5',
}
ROWS0.forEach(r => { r.team = ROW_TEAM[r.id] || null })
// urgent messages that skipped ITSD approval keep who, when and why
Object.assign(ROWS0.find(r => r.id === 'm019')!, { bypass: { by: 'p19', at: '2026/10/21 08:38', reason: 'Typhoon warning issued at 07:30. Staff must know before they commute.' } })
TEMPLATES.push(
  { id: 't10', name: 'Personal reminder', sender: '', title: 'Reminder: [what] by [date]', content: 'Quick reminder: please [what] by [date]. Reply to me if anything blocks you.', dSender: '', dTitle: 'Reminder by [date]', dContent: 'Please [what] by [date].', sms: '', email: { mode: 'same' }, shared: [], updated: '2026/10/10 10:27', owner: 'p01' },
  { id: 't11', name: 'Out of office', sender: '', title: 'I’m out of office [dates]', content: 'I’m out of office [dates] with limited access to email. For urgent matters, contact [backup].', dSender: '', dTitle: 'Out of office', dContent: 'I’m out [dates]. For urgent matters, contact [name].', sms: '', email: { mode: 'same' }, shared: [], updated: '2026/08/21 12:14', owner: 'p01' },
  { id: 't12', name: 'Research recruiting', sender: 'UX Team', title: '', content: '', sms: '', email: { mode: 'own', subject: 'Help us test [feature]: [length] sessions on [dates]', html: '<p>Hi,</p><p>We’re testing <b>[feature]</b> and need [n] volunteers for [length] remote sessions on [dates].</p><p>Reply to this email to pick a slot.</p><p>UX Team</p>' }, shared: [], updated: '2026/09/29 09:40', owner: 'p09' },
)
GROUPS.push(
  { id: 'g9', name: 'Project Atlas core', desc: 'People I work with on Project Atlas.', count: 7, updated: '2026/10/18 11:20', creator: 'p01', role: 'Owner' },
)
GSEED.g9 = { m: ['p01', 'p02', 'p03', 'p08', 'p10', 'p17', 'p22'], fill: [], col: [['p01', 'Owner']] }
// Notices study (2026-11-24): a template with a formatted body (picture, table, quote) in UX Team
if (WS_ADD || WS_REPLACE) TEMPLATES.push({ id: 't13', name: 'Team event announcement', sender: 'UX Team', title: '', content: '', sms: '', email: { mode: 'own', subject: '[Event]: [date], [time]', html: '<figure><img src="' + IMG_FAMILY + '" alt="Event banner" /></figure><p>Join us for <b>[event]</b> on <b>[date]</b> at [place].</p><p><b>Program</b></p><table><thead><tr><th>Time</th><th>What</th></tr></thead><tbody><tr><td>[time]</td><td>[activity]</td></tr><tr><td>[time]</td><td>[activity]</td></tr></tbody></table><p>Sign up by <u>[deadline]</u> on the <a href="https://workspace.example.com/ux">UX Team page</a>.</p>' }, shared: [], updated: '2026/11/24 09:00', owner: 'p01' })
// Workspace announcement templates in both Workspace versions (2026-12-03, copy from the PM's Outlook Mobile App
// outage notice), Chinese and English, in IT_Notice (2026-12-04, were in UX Team) and first in its list; their only
// channel is Workspace announcement
if (WS_ADD || WS_REPLACE) TEMPLATES.push(
  { id: 't14', name: 'Service outage notice (中文)', sender: '', title: '', content: '', sms: '', email: { mode: 'same' }, ws: { title: 'Outlook Mobile App 異常公告', html: '<p>Outlook Mobile App 服務目前處於異常狀況。部分同仁可能會無法使用，請暫時改用 Mail on the web 或電腦操作。修復期間，若有任何其他問題，請聯絡 <a href="https://workspace.example.com/helpdesk">Service Desk</a> 協助，謝謝！</p><figure><img src="' + IMG_OUTAGE + '" alt="服務維修中示意圖" /></figure><p><b>原因</b></p><p>微軟後端服務異常，導致部分同仁 Outlook Mobile App 無法使用。</p><p><b>影響地區與使用者</b></p><p>全球 Outlook Mobile App 使用者。</p><p><b>協助</b></p><p>如有其它問題請聯繫 IT Helpdesk（<a href="https://workspace.example.com/helpdesk">Service Desk</a>）。</p>', a: { apps: ['__all__'], text: 'Outlook Mobile App 目前異常，請改用 Mail on the web 或電腦操作。' }, b: { text: 'Outlook Mobile App 異常公告' }, m: { title: 'Outlook Mobile App 異常公告', html: '<p>Outlook Mobile App 服務目前處於異常狀況。部分同仁可能會無法使用，請暫時改用 Mail on the web 或電腦操作。</p><p><a href="https://workspace.example.com/notices/outlook-mobile">查看完整公告</a></p>' } }, shared: [], updated: '2026/12/04 10:06', owner: 'p01' },
  { id: 't15', name: 'Service outage notice (English)', sender: '', title: '', content: '', sms: '', email: { mode: 'same' }, ws: { title: 'Outlook Mobile App Anomaly Notification', html: '<p>The Outlook Mobile App service is currently experiencing an outage. Some colleagues may temporarily be unable to use the app. Please switch to Mail on the web or use Outlook Desktop. During this maintenance period, if you have any other questions, please contact <a href="https://workspace.example.com/helpdesk">Service Desk</a> for assistance. Thank you!</p><figure><img src="' + IMG_OUTAGE + '" alt="Service under maintenance illustration" /></figure><p><b>Cause</b></p><p>An issue with Microsoft’s backend services has caused the Outlook Mobile App to be unavailable for some colleagues.</p><p><b>Impacted Regions and Users</b></p><p>Global Outlook Mobile App users.</p><p><b>Assistance</b></p><p>If you have any other issues, please contact the IT Helpdesk at <a href="https://workspace.example.com/helpdesk">Service Desk</a>.</p>', a: { apps: ['__all__'], text: 'Outlook Mobile App is down. Please use Mail on the web or Outlook Desktop.' }, b: { text: 'Outlook Mobile App Anomaly Notification' }, m: { title: 'Outlook Mobile App Anomaly Notification', html: '<p>The Outlook Mobile App service is currently experiencing an outage. Some colleagues may temporarily be unable to use the app. Please switch to Mail on the web or use Outlook Desktop.</p><p><a href="https://workspace.example.com/notices/outlook-mobile">View full notice</a></p>' } }, shared: [], updated: '2026/12/04 10:05', owner: 'p01' },
)
// more IT_Notice templates (2026-12-04): IT infrastructure notices for every version; Workspace text of their own
// in the Workspace versions
TEMPLATES.push(
  { id: 't16', name: 'Planned maintenance', sender: 'ITSD', title: '[System] maintenance: [date], [start]–[end]', content: '[System] will be unavailable on [date] from [start] to [end] (GMT+8) for [reason]. Save your work before the window starts.', dSender: 'ITSD', dTitle: '[System] maintenance [date]', dContent: '[System] is down on [date], [start]–[end] (GMT+8).', sms: '', email: { mode: 'same' },
    ws: WS_ADD || WS_REPLACE ? { title: '[System] maintenance: [date], [start]–[end]', html: '<p><b>[System]</b> will be unavailable on <b>[date] from [start] to [end]</b> (GMT+8) for [reason].</p><p><b>What to expect</b></p><ul><li>You can’t sign in to [System] during the window.</li><li>Save your work before [start].</li></ul><p><b>Assistance</b></p><p>Contact the IT Helpdesk at <a href="https://workspace.example.com/helpdesk">Service Desk</a>.</p>', b: { text: '[System] maintenance on [date], [start]–[end]' } } : null,
    shared: [], updated: '2026/12/02 14:20', owner: 'p14' },
  { id: 't17', name: 'Software update required', sender: 'ITSD', title: 'Update [software] by [date]', content: 'A new version of [software] is required from [date]. Install it from the Software Center; the old version stops working after that day.', dSender: 'ITSD', dTitle: 'Update [software] by [date]', dContent: 'Install the new [software] from the Software Center by [date].', sms: '', email: { mode: 'same' },
    ws: WS_ADD || WS_REPLACE ? { title: 'Update [software] by [date]', html: '<p>A new version of <b>[software]</b> is required from <b>[date]</b>.</p><ol><li>Open the Software Center.</li><li>Install “[software] [version]”.</li><li>Restart your computer.</li></ol><p>The old version stops working after that day.</p>', a: { apps: ['__all__'], text: 'Update [software] by [date] from the Software Center.' } } : null,
    shared: [], updated: '2026/11/28 11:40', owner: 'p11' },
  { id: 't18', name: 'Service restored', sender: 'ITSD', title: 'Restored: [service]', content: '[service] is working again since [time]. [What to do now, if anything.] Thanks for your patience.', dSender: 'ITSD', dTitle: 'Restored: [service]', dContent: '[service] works again since [time].', sms: '', email: { mode: 'same' },
    ws: WS_ADD || WS_REPLACE ? { title: 'Restored: [service]', html: '<p><b>[service]</b> is working again since <b>[time]</b>.</p><p><b>Cause</b></p><p>[cause]</p><p><b>What to do</b></p><p>[What to do now, if anything.]</p><p>Thanks for your patience.</p>' } : null,
    shared: [], updated: '2026/11/20 17:15', owner: 'p14' },
)
const TPL_TEAM: Record<string, string> = { t1: 'tm2', t3: 'tm2', t2: 'tm3', t4: 'tm1', t8: 'tm1', t9: 'tm1', t5: 'tm5', t12: 'tm4', t13: 'tm4', t14: 'tm6', t15: 'tm6', t16: 'tm6', t17: 'tm6', t18: 'tm6' }
TEMPLATES.forEach(t => { t.team = TPL_TEAM[t.id] || null })
// IT_Notice's recipient lists (2026-12-04): All sites, the two regions (each an org per site, kept as added), and
// three lists of people
GROUPS.push(
  { id: 'gi1', name: 'All sites', desc: 'Every site, at home and overseas.', count: 3460, updated: '2026/12/04 09:40', creator: 'p14', role: 'Editor', aud: [{ key: 'o:S01', type: 'org' as const, id: 'S01' }, { key: 'o:S02', type: 'org' as const, id: 'S02' }, { key: 'o:S03', type: 'org' as const, id: 'S03' }, { key: 'o:S04', type: 'org' as const, id: 'S04' }, { key: 'o:S05', type: 'org' as const, id: 'S05' }, { key: 'o:S06', type: 'org' as const, id: 'S06' }, { key: 'o:S07', type: 'org' as const, id: 'S07' }, { key: 'o:S08', type: 'org' as const, id: 'S08' }, { key: 'o:S09', type: 'org' as const, id: 'S09' }, { key: 'o:S10', type: 'org' as const, id: 'S10' }, { key: 'o:S11', type: 'org' as const, id: 'S11' }, { key: 'o:S12', type: 'org' as const, id: 'S12' }, { key: 'o:S13', type: 'org' as const, id: 'S13' }, { key: 'o:S14', type: 'org' as const, id: 'S14' }, { key: 'o:S15', type: 'org' as const, id: 'S15' }] },
  { id: 'gi2', name: 'Domestic sites', desc: 'Sites at home.', count: 2740, updated: '2026/12/02 16:10', creator: 'p14', role: 'Editor', aud: [{ key: 'o:S01', type: 'org' as const, id: 'S01' }, { key: 'o:S02', type: 'org' as const, id: 'S02' }, { key: 'o:S03', type: 'org' as const, id: 'S03' }, { key: 'o:S04', type: 'org' as const, id: 'S04' }, { key: 'o:S05', type: 'org' as const, id: 'S05' }, { key: 'o:S06', type: 'org' as const, id: 'S06' }, { key: 'o:S07', type: 'org' as const, id: 'S07' }, { key: 'o:S08', type: 'org' as const, id: 'S08' }, { key: 'o:S09', type: 'org' as const, id: 'S09' }] },
  { id: 'gi3', name: 'Overseas sites', desc: 'Sites in Asia, the Americas and Europe.', count: 720, updated: '2026/12/02 16:05', creator: 'p14', role: 'Editor', aud: [{ key: 'o:S10', type: 'org' as const, id: 'S10' }, { key: 'o:S11', type: 'org' as const, id: 'S11' }, { key: 'o:S12', type: 'org' as const, id: 'S12' }, { key: 'o:S13', type: 'org' as const, id: 'S13' }, { key: 'o:S14', type: 'org' as const, id: 'S14' }, { key: 'o:S15', type: 'org' as const, id: 'S15' }] },
  { id: 'gi4', name: 'IT site coordinators', desc: 'The IT contact at each site, for outages and maintenance.', count: 32, updated: '2026/11/27 10:30', creator: 'p11', role: 'Editor' },
  { id: 'gi5', name: 'Network on-call', desc: 'Network engineers on call this month.', count: 12, updated: '2026/11/20 08:50', creator: 'p21', role: 'Editor' },
)
GSEED.gi1 = { m: [], fill: [null], col: [['p14', 'Owner'], ['p11', 'Editor'], ['p01', 'Editor']] }
GSEED.gi2 = { m: [], fill: [null], col: [['p14', 'Owner'], ['p01', 'Editor']] }
GSEED.gi3 = { m: [], fill: [null], col: [['p14', 'Owner'], ['p01', 'Editor']] }
GSEED.gi4 = { m: ['p11', 'p14', 'p21'], fill: ['S01', 'S02', 'S03', 'S04', 'S05', 'S06', 'S07', 'S08', 'S09', 'S10', 'S11', 'S12', 'S13', 'S14', 'S15'], col: [['p11', 'Owner'], ['p14', 'Editor'], ['p01', 'Editor']] }
GSEED.gi5 = { m: ['p21', 'p14'], fill: ['ITIS'], col: [['p21', 'Owner'], ['p01', 'Viewer']] }
const GROUP_TEAM: Record<string, string> = { g1: 'tm2', g2: 'tm1', g3: 'tm1', g4: 'tm3', g6: 'tm4', g7: 'tm5', gi1: 'tm6', gi2: 'tm6', gi3: 'tm6', gi4: 'tm6', gi5: 'tm6' }
GROUPS.forEach(g => { g.team = GROUP_TEAM[g.id] || null })

// More of your own messages, covering each case: personal and team, every status, every channel mix,
// SMS fallback, external receivers, attachments and a blank sender name (sent as your NT account).
const em = (subject: string, text: string, atts: { name: string; size: number }[] = []): EmailBody => ({ mode: 'own', subject, html: textToHtml(text), atts })
const MINE: Row[] = [
  { id: 'm122', sender: 'Grace Wu', tpl: null, title: 'Team lunch moves to 12:30', content: 'Lunch with the Platform intern group moves to 12:30 today, same place: B1 cafeteria, table area C.', channels: ['push'], sms: false, status: 'sent', created: '2026/10/21 10:12', sched: null, total: 6, ok: 6, creator: 'p01', team: null, aud: [['p', 'p02'], ['p', 'p03'], ['p', 'p08'], ['p', 'p10'], ['p', 'p17'], ['p', 'p22']] },
  { id: 'm121', sender: 'Platform Ops', tpl: 't4', title: 'Search service maintenance: Fri 12/5 22:00–23:00', content: 'Workspace search will be unavailable on Fri, Dec 5 from 22:00 to 23:00 (GMT+8) while we rebuild the index. Everything else keeps working.', channels: ['desktop', 'email'], sms: false, status: 'scheduled', created: '2026/10/21 09:30', sched: '2026/12/05 12:00', total: 560, ok: 0, creator: 'p01', team: 'tm1', aud: [['o', 'PENG'], ['o', 'PDEV'], ['o', 'ITIS'], ['g', 'g3']], email: { mode: 'same' } },
  { id: 'm120', bypass: { by: 'p01', at: '2026/10/21 08:54', reason: 'Warning lifted at 08:30. Offices reopen tomorrow, and people plan tonight.' }, sender: 'ESH Emergency', tpl: 't2', title: 'Typhoon: offices reopen 10/23', content: 'The typhoon warning has been lifted. Offices at the northern sites reopen on Oct 23 at normal hours. Production shift staff, follow your section manager’s arrangement.', smsText: 'Typhoon lifted: offices reopen 10/23 at normal hours.', channels: ['push'], sms: true, status: 'progress', created: '2026/10/21 08:55', sched: null, total: 683, ok: 410, creator: 'p01', team: 'tm3', aud: [['o', 'PENG'], ['o', 'PDEV'], ['o', 'FMFG'], ['o', 'ITIS']] },
  { id: 'm119', sender: 'gywu', tpl: null, title: 'Reminder: submit your Q4 OKR draft by Friday', content: 'Please put your Q4 OKR draft in the team folder by Friday, Oct 24. We’ll go through them together on Monday.', channels: ['desktop'], sms: false, status: 'sent', created: '2026/10/20 18:05', sched: null, total: 9, ok: 9, creator: 'p01', team: null, aud: [['g', 'g8']] },
  { id: 'm118', sender: 'UX Team', tpl: null, title: 'Usability test: new approval flow, round 2', content: 'Hi,\n\nThanks to everyone who joined round 1. For round 2 we need 6 more people for 30-minute remote sessions on Dec 9 and 10. The consent form is attached.\n\nReply to this email to pick a slot.\n\nUX Team', channels: ['email'], sms: false, status: 'scheduled', created: '2026/10/20 15:40', sched: '2026/12/03 09:00', total: 132, ok: 0, creator: 'p01', team: 'tm4', aud: [['o', 'PENG'], ['o', 'PDEV'], ['e', 'lena.ho@example.com']], email: em('Usability test: new approval flow, round 2', 'Hi,\n\nThanks to everyone who joined round 1. For round 2 we need 6 more people for 30-minute remote sessions on Dec 9 and 10. The consent form is attached.\n\nReply to this email to pick a slot.\n\nUX Team', [{ name: 'Consent_form_round2.pdf', size: 214000 }, { name: 'Session_slots.xlsx', size: 38000 }]) },
  { id: 'm117', sender: 'Platform Ops', tpl: null, title: 'Login errors on Workspace', content: 'Some people can’t sign in to Workspace since 14:20. We’re investigating and will update you within 30 minutes. Mobile sign-in still works.', channels: ['push', 'desktop'], sms: false, status: 'error', created: '2026/10/20 14:31', sched: null, total: 560, ok: 0, creator: 'p01', team: 'tm1', aud: [['o', 'PENG'], ['o', 'PDEV'], ['o', 'ITIS'], ['g', 'g3']], fr: [['Not dispatched (MC-5107)']], fo: 'PDEV', err: { title: 'The push gateway returned an authentication error at 14:31.', text: 'No one received this message. The platform team was alerted automatically, and you can resend now.' } },
  { id: 'm116', sender: 'S05 Facility', tpl: 't1', title: 'Fire drill today 10:00, S05 P3', content: 'A fire evacuation drill starts at 10:00 in Site 5 Phase 3, Building A. Follow your area’s evacuation route and gather at Assembly Point A. Do not use elevators.', smsText: 'Fire drill 10:00 today at S05 P3 Bldg A. Gather at Assembly Point A.', channels: ['push'], sms: true, status: 'sent', created: '2026/10/20 08:20', sched: null, total: 412, ok: 405, creator: 'p01', team: 'tm2', aud: [['o', 'FMFG']], byCh: { push: [400, 412], sms: [5, 12] }, fr: [['App unregistered', 'SMS fallback: number not in service'], ['Device unreachable for 72+ hours', 'SMS fallback: carrier rejected the message'], ['App unregistered', 'SMS fallback: no phone number on file']], fo: 'FMFG' },
  { id: 'm115', sender: 'Grace Wu', tpl: null, title: 'Vendor visit Thu 10/23', content: 'Our vendor visits on Thu, Oct 23 from 13:30. Guest badges are at the B lobby. Guest Wi-Fi: Corp-Guest, code on your badge.', smsText: 'Vendor visit Thu 10/23 13:30. Badges at B lobby.', channels: ['push', 'email'], sms: true, status: 'sent', created: '2026/10/19 17:22', sched: null, total: 5, ok: 4, creator: 'p01', team: null, aud: [['p', 'p02'], ['p', 'p22'], ['e', 'ken.lu@vendor-example.com'], ['e', '0988-000-111'], ['e', 'amy.lai@vendor-example.com']], email: { mode: 'same' }, byCh: { push: [2, 2], email: [3, 4], sms: [1, 1] }, fx: [['amy.lai@vendor-example.com', 'Mailbox full (552)']] },
  { id: 'm114', sender: 'S05 MFG3', tpl: 't3', title: 'Shift handover at 19:15 now', content: 'Starting Dec 8, the night-shift handover meeting moves to 19:15 in room 3F-07. Day-shift leads, please update your handover notes before 19:00.', channels: ['push'], sms: false, status: 'scheduled', created: '2026/10/19 11:03', sched: '2026/12/07 18:00', total: 86, ok: 0, creator: 'p01', team: 'tm2', aud: [['g', 'g1']] },
  { id: 'm113', sender: 'Platform Ops', tpl: 't8', title: 'Resolved: slow page loads', content: 'The slow page loads reported at 08:50 are resolved. If pages still load slowly, clear your browser cache and sign in again. Thanks for your patience.', channels: ['push', 'desktop'], sms: false, status: 'sent', created: '2026/10/17 10:40', sched: null, total: 560, ok: 551, creator: 'p01', team: 'tm1', aud: [['o', 'PENG'], ['o', 'PDEV'], ['o', 'ITIS'], ['g', 'g3']], byCh: { push: [532, 560], desktop: [551, 560] }, fr: [['Desktop agent offline for 7+ days'], ['Notifications turned off on the device'], ['Desktop agent not installed']], fo: 'PDEV' },
  { id: 'm111', sender: 'UX Team', tpl: null, title: 'Design critique: bring one screen you’re stuck on', content: 'Design critique this Thursday, 15:00–16:00 in 5F-Ocean. Bring one screen you’re stuck on; 10 minutes each.', channels: ['desktop'], sms: false, status: 'sent', created: '2026/10/15 16:10', sched: null, total: 37, ok: 37, creator: 'p01', team: 'tm4', aud: [['g', 'g6']] },
  { id: 'm110', sender: 'Platform Ops', tpl: 't9', title: 'Weekly release digest: W42', content: 'This week in Workspace:\n\n• Profile: pronouns and working hours\n• Message Center: send for a team\n• Search: filter by file type\n\nFull changelog in Workspace › What’s new.', channels: ['email'], sms: false, status: 'error', created: '2026/10/16 17:00', sched: '2026/10/17 09:00', total: 560, ok: 290, creator: 'p01', team: 'tm1', aud: [['o', 'PENG'], ['o', 'PDEV'], ['o', 'ITIS'], ['g', 'g3']], email: em('Weekly release digest: W42', 'This week in Workspace:\n\n• Profile: pronouns and working hours\n• Message Center: send for a team\n• Search: filter by file type\n\nFull changelog in Workspace › What’s new.'), fr: [['Not delivered (MC-4188)']], fo: 'PDEV', err: { title: 'The mail relay stopped accepting this batch halfway at 09:12.', text: '290 people received the email; 270 didn’t. Resend goes only to the people who didn’t get it.' } },
  { id: 'm109', sender: 'ESH Emergency', tpl: null, title: 'Chemical spill drill Wed 10:30', content: 'ERT members: a chemical spill drill starts Wed, Oct 15 at 10:30 in Site 4 Phase 7, basement level. Report to the ERT room by 10:15 with full PPE.', smsText: 'Spill drill Wed 10:30 S04 P7 basement. ERT room by 10:15, full PPE.', channels: ['push'], sms: true, status: 'sent', created: '2026/10/14 16:45', sched: '2026/10/15 07:30', total: 45, ok: 45, creator: 'p01', team: 'tm3', aud: [['g', 'g4']], byCh: { push: [42, 45], sms: [3, 3] } },
  { id: 'm108', sender: 'Grace Wu', tpl: null, title: 'Notes from the Q4 planning workshop with the Platform, IT Infrastructure and Site 5 teams, plus next steps for the notification rollout', content: 'Thanks for joining. Notes and the decision log are attached. Next steps: confirm owners by Oct 17, then a pilot in Site 5 from Nov 3.', channels: ['email'], sms: false, status: 'sent', created: '2026/10/13 18:30', sched: null, total: 24, ok: 24, creator: 'p01', team: null, aud: [['p', 'p02'], ['p', 'p12'], ['p', 'p14'], ['o', 'PUX']], email: em('Q4 planning workshop: notes and next steps', 'Thanks for joining. Notes and the decision log are attached.\n\nNext steps: confirm owners by Oct 17, then a pilot in Site 5 from Nov 3.', [{ name: 'Q4_workshop_notes.pdf', size: 1260000 }, { name: 'Decision_log.xlsx', size: 54000 }, { name: 'Rollout_timeline.png', size: 418000 }]) },
  { id: 'm105', sender: 'Grace Wu', tpl: null, title: 'On-call swap: Oct 11–12', content: 'Heads-up: I’m swapping on-call with Jimmy and covering Oct 11–12. Page me as primary for those two days.', channels: ['push', 'desktop'], sms: false, status: 'error', created: '2026/10/08 09:40', sched: null, total: 4, ok: 0, creator: 'p01', team: null, aud: [['p', 'p02'], ['p', 'p22'], ['p', 'p10'], ['p', 'p08']], fr: [['Not dispatched (MC-5022)']], fo: 'PENG', err: { title: 'Sending was interrupted by a platform restart at 09:41.', text: 'No one received this message. You can resend now.' } },
  { id: 'm104', sender: 'UX Team', tpl: null, title: 'Design system 3.1: migration office hours', content: 'Hi all,\n\nWe’re holding office hours for the 3.1 migration every Tuesday in October, 14:00–15:00, in 5F-Ocean or on Teams.\n\nBring your questions and a screen you’re migrating.\n\nUX Team', channels: ['email'], sms: false, status: 'sent', created: '2026/09/30 10:00', sched: null, total: 39, ok: 38, creator: 'p01', team: 'tm4', aud: [['g', 'g6'], ['e', 'mark.tan@example.com'], ['e', 'lena.ho@example.com']], email: em('Design system 3.1: migration office hours', 'Hi all,\n\nWe’re holding office hours for the 3.1 migration every Tuesday in October, 14:00–15:00, in 5F-Ocean or on Teams.\n\nBring your questions and a screen you’re migrating.\n\nUX Team'), fx: [['mark.tan@example.com', 'Recipient address rejected (550)']] },
  { id: 'm103', sender: 'Platform Ops', tpl: 't4', title: 'Workspace maintenance 9/27', content: 'Workspace will be unavailable on Sat, Sep 27 from 01:00 to 03:00 (GMT+8) for a storage upgrade. Save your work before 00:50.', channels: ['push', 'desktop', 'email'], sms: false, status: 'sent', created: '2026/09/24 15:30', sched: '2026/09/26 17:00', total: 560, ok: 560, creator: 'p01', team: 'tm1', aud: [['o', 'PENG'], ['o', 'PDEV'], ['o', 'ITIS'], ['g', 'g3']], email: em('Workspace maintenance on Sep 27, 01:00–03:00', 'Hi all,\n\nWorkspace will be unavailable on Sat, Sep 27 from 01:00 to 03:00 (GMT+8) for a storage upgrade. Save your work before 00:50.\n\nPlatform Ops'), byCh: { push: [560, 560], desktop: [560, 560], email: [560, 560] } },
  { id: 'm102', sender: 'S05 Facility', tpl: null, title: 'Water outage S05 P5 on 9/20', content: 'Tap water in the Phase 5 office building is off on Sat, Sep 20 from 09:00 to 15:00. Restrooms on 1F stay open.', channels: ['push'], sms: false, status: 'sent', created: '2026/09/18 13:00', sched: null, total: 412, ok: 398, creator: 'p01', team: 'tm2', aud: [['o', 'FMFG']], fr: [['App unregistered'], ['Device unreachable for 72+ hours'], ['Notifications turned off on the device']], fo: 'FMFG' },
  { id: 'm101', sender: 'Grace Wu', tpl: null, title: 'Welcome to the team, Kevin!', content: 'Please welcome Kevin Lin, who joins Platform Engineering 2 today. Say hi at desk 5F-B12.', channels: ['push'], sms: false, status: 'sent', created: '2026/09/01 09:05', sched: null, total: 73, ok: 73, creator: 'p01', team: null, aud: [['o', 'PDEV']] },
]
// Platform Ops is a busy team: routine notices from several members, so its list fills two pages
const OPS: [string, string, string, string, Channel[], Status, string, number, number, string | null][] = [
  ['m140', 'p22', 'Deploy freeze starts Fri 18:00', 'No production deploys from Fri 18:00 to Mon 09:00. Hotfixes need approval in #platform-ops.', ['desktop'], 'sent', '2026/10/17 16:20', 131, 131, null],
  ['m139', 'p02', 'On-call handover: week 43', 'Week 43 on-call: primary Kevin Lin, secondary Grace Wu. The runbook link is pinned in the channel.', ['push'], 'sent', '2026/10/17 09:00', 24, 24, null],
  ['m138', 'p10', 'Resolved: calendar sync delay', 'The calendar sync delay reported at 13:10 is resolved. Events created during the delay now show up.', ['push', 'desktop'], 'sent', '2026/10/14 14:05', 560, 552, 't8'],
  ['m137', 'p08', 'Weekly release digest: W41', 'This week in Workspace: faster people search, room equipment in Calendar, Message Center approval status.', ['email'], 'sent', '2026/10/10 09:00', 560, 560, 't9'],
  ['m136', 'p22', 'Database failover test tonight 23:00', 'We test database failover tonight at 23:00. Workspace may pause for up to 2 minutes.', ['desktop'], 'sent', '2026/10/09 15:40', 560, 548, 't4'],
  ['m135', 'p17', 'Pilot: new search beta opens Monday', 'Pilot users: the new search beta opens Monday. Turn it on in Settings › Labs and tell us what breaks.', ['push', 'email'], 'sent', '2026/10/08 10:30', 312, 309, null],
  ['m134', 'p02', 'On-call handover: week 42', 'Week 42 on-call: primary Marcus Huang, secondary Vivian Lin.', ['push'], 'sent', '2026/10/10 09:00', 24, 24, null],
  ['m133', 'p10', 'Resolved: login loop on Safari', 'The login loop on Safari is fixed. If you still see it, clear cookies for workspace and sign in again.', ['push', 'desktop'], 'sent', '2026/10/06 11:15', 560, 557, 't8'],
  ['m132', 'p08', 'Weekly release digest: W40', 'This week in Workspace: profile working hours, Message Center drafts, faster file preview.', ['email'], 'sent', '2026/10/03 09:00', 560, 560, 't9'],
  ['m131', 'p22', 'Workspace maintenance: Sat 10/4 01:00–02:00', 'Workspace will be unavailable on Sat, Oct 4 from 01:00 to 02:00 (GMT+8) for a network upgrade.', ['desktop', 'email'], 'sent', '2026/10/01 16:00', 560, 560, 't4'],
  ['m130', 'p02', 'On-call handover: week 41', 'Week 41 on-call: primary Grace Wu, secondary Kevin Lin.', ['push'], 'sent', '2026/10/03 09:00', 24, 24, null],
  ['m129', 'p17', 'Pilot feedback survey closes Friday', 'Pilot users: 3 minutes, 5 questions. The survey closes Friday 18:00.', ['email'], 'sent', '2026/09/29 14:00', 312, 305, null],
  ['m128', 'p10', 'Resolved: notification badges stuck', 'Unread badges that stayed after reading are fixed. Restart the app if you still see them.', ['push'], 'sent', '2026/09/25 17:30', 560, 541, 't8'],
  ['m127', 'p08', 'Weekly release digest: W39', 'This week in Workspace: dark mode for Calendar, bulk file move, Message Center templates by format.', ['email'], 'sent', '2026/09/26 09:00', 560, 560, 't9'],
]
OPS.forEach(([id, creator, title, content, channels, status, created, total, ok, tpl]) => {
  const email = channels.indexOf('email') >= 0 ? (channels.length > 1 ? { mode: 'same' as const } : { mode: 'own' as const, subject: title, html: textToHtml(content), atts: [] }) : null
  MINE.push({ id, sender: 'Platform Ops', tpl, title, content, channels, sms: false, status, created, sched: null, total, ok, creator, team: 'tm1', aud: total === 24 ? [['g', 'g2']] : total === 312 ? [['g', 'g3']] : [['o', 'PENG'], ['o', 'PDEV'], ['o', 'ITIS'], ['g', 'g3']], email, fr: [['App unregistered'], ['Desktop agent offline for 7+ days']], fo: 'PDEV' })
})
// a few personal test sends: the personal space is also where you try things out
MINE.push(
  { id: 'm126', sender: '', tpl: 't10', title: 'Test: reminder layout on desktop', content: 'Quick reminder: please check how this looks on your desktop by Friday.', channels: ['desktop'], sms: false, status: 'sent', created: '2026/10/16 11:02', sched: null, total: 1, ok: 1, creator: 'p01', team: null, aud: [['p', 'p01']] },
  { id: 'm125', sender: 'Grace Wu', tpl: 't11', title: 'I’m out of office 12/8–12/10', content: 'I’m out of office Dec 8–29 with limited access to email. For urgent matters, contact Jimmy Chen.', channels: ['push', 'email'], sms: false, status: 'scheduled', created: '2026/10/20 17:40', sched: '2026/12/05 17:30', total: 9, ok: 0, creator: 'p01', team: null, aud: [['g', 'g8']], email: { mode: 'same' } },
  { id: 'm124', sender: 'Grace Wu', tpl: null, title: 'Project Atlas: kickoff notes', content: 'Kickoff notes are in the Atlas folder. Owners: please confirm your milestones by Oct 22.', channels: ['email'], sms: false, status: 'sent', created: '2026/10/18 11:30', sched: null, total: 7, ok: 7, creator: 'p01', team: null, aud: [['g', 'g9']], email: { mode: 'own', subject: 'Project Atlas: kickoff notes', html: textToHtml('Kickoff notes are in the Atlas folder. Owners: please confirm your milestones by Oct 22.'), atts: [{ name: 'Atlas_kickoff.pdf', size: 520000 }] } },
)
// messages still in approval, or stopped by it: one waiting with a schedule, one rejected, one approved too
// late for its schedule (scheduled expired) and one waiting for the supervisor because it goes outside
MINE.push(
  { id: 'm153', sender: 'Platform Ops', tpl: null, title: 'Vendor maintenance window: Sat 11/8 01:00–03:00', content: 'Our hosting vendor will patch the load balancers on Sat, Nov 8 from 01:00 to 03:00. Expect brief reconnects.', channels: ['email'], sms: false, status: 'pending', created: '2026/11/03 08:50', sched: null, total: 562, ok: 0, creator: 'p01', team: 'tm1', aud: [['o', 'PENG'], ['o', 'PDEV'], ['o', 'ITIS'], ['g', 'g3'], ['e', 'noc@vendor-example.com'], ['e', 'ops@vendor-example.com']], email: { mode: 'own', subject: 'Vendor maintenance window: Sat 11/8 01:00–03:00', html: textToHtml('Our hosting vendor will patch the load balancers on Sat, Nov 8 from 01:00 to 03:00. Expect brief reconnects.'), atts: [] }, review: { by: 'mgr' } },
  { id: 'm152', sender: 'Platform Ops', tpl: 't4', title: 'Workspace maintenance 10/31', content: 'Workspace will be unavailable on Fri, Oct 31 from 22:00 to 23:00 (GMT+8) for a security patch.', smsText: 'Workspace down Fri 10/31 22:00-23:00 for a patch.', channels: ['push'], sms: true, status: 'expired', created: '2026/10/27 10:00', sched: '2026/10/30 09:00', total: 560, ok: 0, creator: 'p22', team: 'tm1', aud: [['o', 'PENG'], ['o', 'PDEV'], ['o', 'ITIS'], ['g', 'g3']], review: { by: 'itsd', at: '2026/11/02 14:10' } },
  { id: 'm151', sender: 'Grace Wu', tpl: null, title: 'Badge photo update by 11/7', content: 'Please upload a new badge photo in Workspace › Profile by Nov 7. Questions? Call me at 0912-337-415.', smsText: 'Upload a new badge photo by 11/7. Call 0912-337-415.', channels: ['push'], sms: true, status: 'rejected', created: '2026/10/31 15:40', sched: null, total: 9, ok: 0, creator: 'p01', team: null, aud: [['g', 'g8']], review: { by: 'itsd', at: '2026/11/01 10:05', reason: 'The SMS text includes a personal phone number. Remove it and submit again.' } },
  { id: 'm150', sender: 'Grace Wu', tpl: null, title: 'Atlas demo moves to 11/10', content: 'The Atlas demo moves to Mon, Nov 10 at 09:00 in 5F-Ocean. Bring your laptop.', smsText: 'Atlas demo moves to Mon 11/10 09:00, 5F-Ocean.', channels: ['push'], sms: true, status: 'pending', created: '2026/11/02 16:20', sched: '2026/11/10 08:30', total: 7, ok: 0, creator: 'p01', team: null, aud: [['g', 'g9']], review: { by: 'itsd' } },
)
// one message that uses every kind of audience: an org, a group, two colleagues and two external vendors
{
  const aud: [string, string][] = [['o', 'PUX'], ['g', 'g6'], ['p', 'p02'], ['p', 'p22'], ['e', 'lisa.ho@vendor-example.com'], ['e', '0988-000-222']]
  const total = flatten(audToTags(aud), GROUPS).length + 2
  MINE.push({ id: 'm154', sender: 'Grace Wu', tpl: null, title: 'Design review with Northwind Studio: Thu 11/6 14:00', content: 'Design review with Northwind Studio on Thu, Nov 6 at 14:00 in 5F-Ocean. Guests get badges at the B lobby.', smsText: 'Design review Thu 11/6 14:00, 5F-Ocean. Badges at B lobby.',
    channels: ['push', 'email'], sms: true, status: 'sent', created: '2026/11/03 11:20', sched: null, total, ok: total - 2, creator: 'p01', team: null, aud,
    email: { mode: 'own', subject: 'Design review with Northwind Studio: Thu, Nov 6, 14:00', html: textToHtml('Hi all,\n\nOur design review with Northwind Studio is on Thu, Nov 6 at 14:00 in 5F-Ocean. Guests get badges at the B lobby.\n\nGrace'), atts: [] },
    byCh: { push: [total - 6, total - 2], email: [total - 3, total], sms: [3, 4] }, fr: [['App unregistered', 'SMS fallback: number not in service']], fx: [['lisa.ho@vendor-example.com', 'Mailbox full (552)']] })
}
// still going out: Mobile notifications has finished, Email and SMS fallback are still sending
MINE.push({ id: 'm155', sender: 'Grace Wu', tpl: null, title: 'Fire alarm test in Building B today at 15:00', content: 'The fire alarm in Building B will be tested today at 15:00 for about 10 minutes. No need to evacuate.', smsText: 'Fire alarm test in Bldg B today 15:00, about 10 min. No need to evacuate.',
  channels: ['push', 'email'], sms: true, status: 'progress', created: '2026/11/05 14:30', sched: null, total: 21, ok: 19, creator: 'p01', team: null, aud: [['o', 'PUX']], email: { mode: 'same' },
  byCh: { push: [19, 21], email: [15, 21], sms: [1, 2] }, chSt: { push: 'sent' } })
// One-record-per-channel version only: every status in every space you're in, and channels whose status
// differs from the rest of their message (one still sending, or one that failed while the others went out)
if (SPLIT) {
  const ESH = 'ESH Emergency', S05 = 'S05 Facility', OPS = 'Platform Ops', UX = 'UX Team'
  MINE.push(
    // personal
    { id: 'm160', sender: 'Grace Wu', tpl: null, title: 'UX sync moves to Tue 11/4', content: 'Our weekly UX sync moves to Tue, Nov 4 at 10:00 in 5F-Ocean.', smsText: 'UX sync moves to Tue 11/4 10:00, 5F-Ocean.', channels: ['push'], sms: true, status: 'expired', created: '2026/11/03 17:10', sched: '2026/11/04 09:00', total: 9, ok: 0, creator: 'p01', team: null, aud: [['g', 'g8']], review: { by: 'itsd', at: '2026/11/04 11:25' } },
    { id: 'm161', sender: 'Grace Wu', tpl: null, title: 'Team lunch Fri 11/7: order now', content: 'Team lunch is on Fri, Nov 7 at 12:00. Pick your order in the shared sheet by Thu.', channels: ['push', 'email'], sms: false, status: 'sent', created: '2026/11/04 10:02', sched: null, total: 9, ok: 9, creator: 'p01', team: null, aud: [['g', 'g8']], email: { mode: 'same' },
      byCh: { push: [9, 9], email: [0, 9] }, chSt: { email: 'error' }, err: { title: 'The mail server rejected the batch at 10:02.', text: 'No one got this by Email. Mobile notifications went out as usual.' } },
    // personal: urgent sends (SMS approval skipped, with the reason written at send time) in every status.
    // An outside contact still needs the supervisor, so pending / expired / rejected are the supervisor's.
    { id: 'm180', sender: 'Grace Wu', tpl: null, title: 'Parking lot A closed at 15:00', content: 'Parking lot A is closed from 15:00 today for an emergency water-pipe repair. Please use lot C.', smsText: 'Lot A closed from 15:00 today (pipe repair). Use lot C.', channels: ['push', 'email'], sms: true, status: 'pending', created: '2026/11/06 13:10', sched: null, total: 10, ok: 0, creator: 'p01', team: null, aud: [['g', 'g8'], ['e', 'joy.wu@vendor-example.com']], email: { mode: 'same' }, review: { by: 'mgr' }, bypass: { by: 'p01', at: '2026/11/06 13:10', reason: 'The repair crew starts at 15:00 and staff park from 14:30, so this can’t wait for SMS approval.' } },
    { id: 'm181', sender: 'Grace Wu', tpl: null, title: 'B lobby badge reader outage', content: 'The badge readers at the B lobby are down until 12:00. Use the side entrance and show your badge to security.', smsText: 'B lobby badge readers down until 12:00. Use the side entrance.', channels: ['push', 'email'], sms: true, status: 'expired', chSt: { email: 'canceled' }, created: '2026/11/05 17:40', sched: '2026/11/06 07:30', total: 10, ok: 0, creator: 'p01', team: null, aud: [['g', 'g8'], ['e', 'joy.wu@vendor-example.com']], email: { mode: 'same' }, review: { by: 'mgr', at: '2026/11/06 09:20' }, bypass: { by: 'p01', at: '2026/11/05 17:40', reason: 'People start arriving at 07:30; the outage was found after SMS reviewers left.' } },
    { id: 'm182', sender: 'Grace Wu', tpl: null, title: 'Fire drill moved to 14:00', content: 'The fire drill in Building A moves up to 14:00 today. Follow your floor warden to the assembly point.', smsText: 'Fire drill moved to 14:00 today. Follow your floor warden.', channels: ['push', 'email'], sms: true, status: 'rejected', created: '2026/11/05 09:05', sched: null, total: 10, ok: 0, creator: 'p01', team: null, aud: [['g', 'g8'], ['e', 'joy.wu@vendor-example.com']], email: { mode: 'same' }, review: { by: 'mgr', at: '2026/11/05 09:40', reason: 'A drill time change goes through the facility team first. Ask them to confirm, then submit again.' }, bypass: { by: 'p01', at: '2026/11/05 09:05', reason: 'The time changed an hour ago and some staff have already planned around the old one.' } },
    { id: 'm183', sender: 'Grace Wu', tpl: null, title: 'Network maintenance Fri 12/18', content: 'The office network restarts on Fri, Dec 18 at 22:00 for about 10 minutes. Save your work before then.', smsText: 'Office network restarts Fri 12/18 22:00, about 10 min. Save your work.', channels: ['push'], sms: true, status: 'scheduled', created: '2026/11/06 10:30', sched: '2026/12/18 21:30', total: 9, ok: 0, creator: 'p01', team: null, aud: [['g', 'g8']], bypass: { by: 'p01', at: '2026/12/18 10:30', reason: 'The vendor moved the window to Fri 12/18 this morning; SMS approval would not finish before then.' } },
    { id: 'm184', sender: 'Grace Wu', tpl: null, title: 'Water leak on 5F', content: 'There is a water leak on 5F near the east corridor. Please avoid the area until facility staff clear it.', smsText: 'Water leak on 5F east corridor. Avoid the area.', channels: ['push', 'desktop'], sms: true, status: 'progress', created: '2026/11/06 11:50', sched: null, total: 9, ok: 6, creator: 'p01', team: null, aud: [['g', 'g8']], byCh: { push: [6, 9], desktop: [4, 9] }, bypass: { by: 'p01', at: '2026/11/06 11:50', reason: 'People are walking through the leak area right now.' } },
    { id: 'm185', sender: 'Grace Wu', tpl: null, title: 'Elevator 3 out until 16:00', content: 'Elevator 3 is out of service until 16:00 for an emergency repair. Please use elevators 1 and 2 or the stairs.', smsText: 'Elevator 3 out of service until 16:00. Use 1, 2 or the stairs.', channels: ['push'], sms: true, status: 'sent', created: '2026/11/06 09:15', sched: null, total: 9, ok: 8, creator: 'p01', team: null, aud: [['g', 'g8']], byCh: { push: [8, 9], sms: [1, 1] }, fr: [['App unregistered', 'SMS fallback: number not in service']], bypass: { by: 'p01', at: '2026/11/06 09:15', reason: 'An elderly visitor was stuck this morning; people need to know before the next meeting block.' } },
    { id: 'm186', sender: 'Grace Wu', tpl: null, title: 'Power dip in Building C', content: 'There was a short power dip in Building C at 08:20. Please check that your equipment restarted correctly.', smsText: 'Power dip in Bldg C at 08:20. Check your equipment.', channels: ['push'], sms: true, status: 'error', created: '2026/11/06 08:25', sched: null, total: 9, ok: 0, creator: 'p01', team: null, aud: [['g', 'g8']], fr: [['Not dispatched (MC-5307)']], fo: 'PUX', err: { title: 'The push gateway returned an authentication error at 08:25.', text: 'No one received this message. You can resend now.' }, bypass: { by: 'p01', at: '2026/11/06 08:25', reason: 'Equipment can be damaged if it restarts wrongly; people need to check right away.' } },
    // Platform Ops
    { id: 'm162', sender: OPS, tpl: 't4', title: 'Workspace upgrade tonight', content: 'Workspace will restart for an upgrade tonight at 23:00 (GMT+8). Save your work before then; it takes about 15 minutes.', smsText: 'Workspace restarts tonight 23:00 for an upgrade, about 15 min. Save your work before then. Details in Workspace.', channels: ['push'], sms: true, status: 'rejected', created: '2026/11/04 15:30', sched: null, total: 312, ok: 0, creator: 'p22', team: 'tm1', aud: [['g', 'g3']], review: { by: 'itsd', at: '2026/11/04 16:40', reason: 'The SMS text is longer than one message. Shorten it to 70 characters.' } },
    { id: 'm163', sender: OPS, tpl: null, title: 'Workspace 5.2 is live', content: 'Workspace 5.2 is live: faster search, a new files panel and dark mode on desktop. Release notes are in the Help center.', channels: ['push', 'desktop', 'email'], sms: false, status: 'progress', created: '2026/11/05 14:10', sched: null, total: 586, ok: 520, creator: 'p10', team: 'tm1', aud: [['o', 'PENG'], ['o', 'PDEV'], ['o', 'ITIS'], ['g', 'g3'], ['p', 'p17'], ['e', 'alex.chen@vendor-example.com']], email: { mode: 'same' },
      review: { by: 'mgr', at: '2026/11/05 14:05' }, byCh: { push: [570, 585], desktop: [410, 585], email: [520, 586] }, chSt: { push: 'sent' } },
    // Site 5 Communications
    { id: 'm164', sender: S05, tpl: null, title: 'Water shutdown S05 P3 Sat 11/8', content: 'Water supply in Site 5 Phase 3, Building A is shut off on Sat, Nov 8 from 08:00 to 12:00 for pipe repairs. Restrooms on 1F stay open.', smsText: 'Water off S05 P3 Bldg A Sat 11/8 08:00-12:00. 1F restrooms open.', channels: ['push'], sms: true, status: 'pending', created: '2026/11/05 11:40', sched: '2026/11/07 17:00', total: 500, ok: 0, creator: 'p24', team: 'tm2', aud: [['o', 'FMFG'], ['g', 'g1'], ['p', 'p02'], ['e', '0933-200-415']], review: { by: 'both' } },
    { id: 'm165', sender: S05, tpl: null, title: 'Parking lot B closed on 11/4', content: 'Parking lot B is closed all day on Tue, Nov 4 for resurfacing. Please use lot D; shuttles run every 10 minutes.', smsText: 'Lot B closed Tue 11/4. Use lot D, shuttle every 10 min.', channels: ['push'], sms: true, status: 'expired', created: '2026/11/02 16:00', sched: '2026/11/03 07:30', total: 86, ok: 0, creator: 'p20', team: 'tm2', aud: [['g', 'g1']], review: { by: 'itsd', at: '2026/11/03 09:15' } },
    { id: 'm166', sender: S05, tpl: null, title: 'Shuttle route change 11/10', content: 'From Mon, Nov 10 the Site 5 shuttle also stops at Gate 3. The new timetable is on Workspace.', smsText: 'S05 shuttle stops at Gate 3 from 11/10. Timetable: workspace.example.com/shuttle', channels: ['push'], sms: true, status: 'rejected', created: '2026/11/04 09:50', sched: null, total: 412, ok: 0, creator: 'p12', team: 'tm2', aud: [['o', 'FMFG']], review: { by: 'itsd', at: '2026/11/04 10:20', reason: 'The SMS includes a link. Links aren’t allowed in SMS; remove it and submit again.' } },
    { id: 'm167', sender: S05, tpl: 't3', title: 'Shift handover at 07:40 now', content: 'From Mon, Nov 10 the morning shift handover starts at 07:40 instead of 07:30, in the same room.', channels: ['push'], sms: false, status: 'error', created: '2026/11/03 08:12', sched: null, total: 86, ok: 0, creator: 'p16', team: 'tm2', aud: [['g', 'g1']], fr: [['Not dispatched (MC-5233)']], fo: 'FMFG', err: { title: 'The push gateway timed out at 08:12.', text: 'No one received this message. You can resend now.' } },
    // ESH Emergency
    { id: 'm168', sender: ESH, tpl: null, title: 'Gas leak drill Mon 11/10', content: 'ERT members: a gas leak drill starts Mon, Nov 10 at 10:00 in Site 4 Phase 6. Report to the ERT room by 09:45.', smsText: 'Gas leak drill Mon 11/10 10:00 S04 P6. ERT room by 09:45.', channels: ['push'], sms: true, status: 'pending', created: '2026/11/05 10:15', sched: '2026/11/09 18:00', total: 45, ok: 0, creator: 'p13', team: 'tm3', aud: [['g', 'g4']], review: { by: 'itsd' } },
    { id: 'm169', sender: ESH, tpl: null, title: 'Earthquake drill Tue 11/4', content: 'Reminder: the quarterly earthquake drill starts Tue, Nov 4 at 10:00. Drop, cover and hold on, then follow your area’s route.', smsText: 'Quake drill Tue 11/4 10:00. Drop, cover, hold on.', channels: ['push'], sms: true, status: 'expired', created: '2026/11/03 15:20', sched: '2026/11/04 08:00', total: 96, ok: 0, creator: 'p19', team: 'tm3', aud: [['o', 'FESH']], review: { by: 'itsd', at: '2026/11/04 09:40' } },
    { id: 'm170', sender: ESH, tpl: null, title: 'Air quality alert today', content: 'Air quality is poor today (AQI 160). Limit outdoor work, and wear an N95 mask if you must work outside.', smsText: 'Poor air today (AQI 160). Limit outdoor work, wear N95 outside.', channels: ['push'], sms: true, status: 'rejected', created: '2026/11/03 12:40', sched: null, total: 96, ok: 0, creator: 'p07', team: 'tm3', aud: [['o', 'FESH']], review: { by: 'itsd', at: '2026/11/03 13:05', reason: 'Alerts need the ESH duty officer’s contact in the text. Add it and submit again.' } },
    { id: 'm171', sender: ESH, tpl: null, title: 'ERT training Thu 12/25 14:00', content: 'ERT members: quarterly training is on Thu, Dec 25 at 14:00 in the Site 4 training room. Bring your PPE.', channels: ['push', 'email'], sms: false, status: 'scheduled', created: '2026/11/05 09:05', sched: '2026/12/24 09:00', total: 45, ok: 0, creator: 'p19', team: 'tm3', aud: [['g', 'g4']], email: { mode: 'same' } },
    // UX Team (2026-11-16): one Mobile notifications (SMS) send with a real spread, so every case in Sent details is
    // there to try in the default project: PNS not sent, SMS (fallback) to company and personal phones, a carrier note
    // on a Sent SMS, Service unavailable, an outside number, and Resend to not sent
    { id: 'm190', sender: 'UX Team', tpl: null, title: 'Fire drill: Building A, 11/14', content: 'There is a fire evacuation drill in Building A on Fri, Nov 14 at 15:00. When the alarm sounds, leave by the nearest stairs and gather at assembly point A2.', smsText: 'Fire drill Bldg A Fri 11/14 15:00. Leave by stairs to point A2.', channels: ['push'], sms: true, status: 'sent', created: '2026/11/14 14:30', sched: '2026/11/14 14:45', total: 32, ok: 26, byCh: { push: [26, 32], sms: [4, 6] }, creator: 'p01', team: 'tm4', aud: [['o', 'PUX'], ['g', 'g8'], ['p', 'p03'], ['e', '0912-555-018']], chPhones: { co: { 'p:p03': false }, pp: { 'p:p03': true } } },
    // UX Team: the same kind of send, still going out (only what has gone out so far is listed)
    { id: 'm191', sender: 'UX Team', tpl: null, title: 'Network switch reboot in 5 min', content: 'The network switch on 7F reboots in 5 minutes. Save your work; the network is back within 10 minutes.', smsText: '7F network reboot in 5 min. Save your work.', channels: ['push'], sms: true, status: 'progress', created: '2026/11/15 10:20', sched: null, total: 30, ok: 14, creator: 'p01', team: 'tm4', aud: [['o', 'PUX'], ['g', 'g8']] },
    { id: 'm172', sender: ESH, tpl: null, title: 'Chemical delivery at Dock 2', content: 'A chemical delivery arrives at Dock 2 today from 13:00 to 14:00. Keep the dock area clear and follow the ESH staff’s directions.', smsText: 'Chemical delivery Dock 2 today 13:00-14:00. Keep the area clear.', channels: ['push'], sms: true, status: 'sent', created: '2026/11/04 12:30', sched: null, total: 143, ok: 133, creator: 'p13', team: 'tm3', aud: [['o', 'FESH'], ['g', 'g4'], ['p', 'p11'], ['e', '0912-555-018']], review: { by: 'both', at: '2026/11/04 12:20' },
      byCh: { push: [133, 142], sms: [0, 10] }, chSt: { sms: 'error' }, err: { title: 'The SMS gateway was unavailable at 12:31.', text: 'The SMS fallback didn’t go out. Mobile notifications reached everyone else as usual.' } },
    // UX Team
    { id: 'm173', sender: UX, tpl: 't12', title: 'Usability study invitation: Workspace search', content: 'We’re testing the new Workspace search. Join a 30-minute session next week; pick a slot in the sign-up sheet.', channels: ['email'], sms: false, status: 'pending', created: '2026/11/05 09:30', sched: null, total: 61, ok: 0, creator: 'p05', team: 'tm4', aud: [['o', 'PUX'], ['g', 'g6'], ['p', 'p02'], ['e', 'pat.lin@research-example.com'], ['e', 'joy.wu@research-example.com']], review: { by: 'mgr' },
      email: { mode: 'own', subject: 'Invitation: 30-minute usability study on Workspace search', html: textToHtml('Hi,\n\nWe’re testing the new Workspace search and would love your help. Sessions are 30 minutes, next week. Pick a slot in the sign-up sheet.\n\nThanks,\nUX Team'), atts: [] } },
    // scheduled Mobile notifications (SMS), already approved by ITSD: changing its audience sends it for approval again (2026-11-19)
    { id: 'm192', sender: UX, tpl: null, title: 'Office move: 7F to 9F, 12/12', content: 'The UX team moves from 7F to 9F on Fri, Dec 12. Pack your desk by Thu 17:00; movers start at 18:00.', smsText: 'UX moves 7F to 9F Fri 12/12. Pack your desk by Thu 17:00.', channels: ['push'], sms: true, status: 'scheduled', created: '2026/11/18 10:20', sched: '2026/12/11 09:00', total: 37, ok: 0, creator: 'p01', updater: 'p09', team: 'tm4', aud: [['g', 'g6']], review: { by: 'itsd', at: '2026/11/18 15:40' } },
    { id: 'm174', sender: UX, tpl: null, title: 'Design critique moves to 11/4', content: 'This week’s design critique moves to Tue, Nov 4 at 15:00 in 7F-Forest.', smsText: 'Design critique moves to Tue 11/4 15:00, 7F-Forest.', channels: ['push'], sms: true, status: 'expired', created: '2026/11/03 18:00', sched: '2026/11/04 13:00', total: 37, ok: 0, creator: 'p09', updater: 'p01', team: 'tm4', aud: [['g', 'g6']], review: { by: 'itsd', at: '2026/11/04 15:30' } },
    { id: 'm175', sender: UX, tpl: null, title: 'DS office hours Wed 15:00', content: 'Design System office hours are on Wed at 15:00 in 7F-Forest. Bring your questions about components and tokens.', smsText: 'DS office hours Wed 15:00, 7F-Forest.', channels: ['push'], sms: true, status: 'rejected', created: '2026/11/02 10:30', sched: null, total: 37, ok: 0, creator: 'p18', team: 'tm4', aud: [['g', 'g6']], review: { by: 'itsd', at: '2026/11/02 11:10', reason: 'SMS is for urgent or time-critical notices. Send this by Mobile notifications or Email instead.' } },
    { id: 'm176', sender: UX, tpl: null, title: 'Figma library update', content: 'The Figma library has new table components and updated tokens. Update your files from the Assets panel.', channels: ['push', 'desktop'], sms: false, status: 'progress', created: '2026/11/05 14:40', sched: null, total: 37, ok: 30, creator: 'p09', team: 'tm4', aud: [['g', 'g6']],
      byCh: { push: [35, 37], desktop: [24, 37] }, chSt: { push: 'sent' } },
    { id: 'm177', sender: UX, tpl: null, title: 'Reminder: send design review topics by Thu', content: 'Please send your topics for next week’s design review by Thu, Nov 6.', channels: ['desktop'], sms: false, status: 'error', created: '2026/11/03 16:02', sched: null, total: 37, ok: 0, creator: 'p01', team: 'tm4', aud: [['g', 'g6']], fr: [['Not dispatched (MC-5241)']], fo: 'PUX', err: { title: 'Sending was interrupted by a platform restart at 16:02.', text: 'No one received this message. You can resend now.' } },
  )
}
// Notices study (2026-11-24): two UX Team notices on Notices, one sent and one scheduled (editable), so its details can be
// opened without sending one first. ?ch=add: their own channel; ?ch=replace: Desktop notifications' slot.
if (WS_ADD || WS_REPLACE) {
  const k: Channel = WS_ADD ? 'workspace' : 'desktop'
  MINE.push(
    { id: 'm193', sender: '', tpl: null, title: 'Design review topics due Thu', content: 'Please send your topics for next week’s design review by Thu, Nov 27.', channels: [k], sms: false, status: 'sent', created: '2026/11/23 14:10', sched: null, total: 37, ok: 37, creator: 'p01', team: 'tm4', aud: [['g', 'g6']],
      ws: { title: 'Design review topics due Thu', html: '<p>Please send your topics for next week’s design review by <b>Thu, Nov 27</b>.</p><p><b>How to add a topic</b></p><ol><li>Open the <a href="https://workspace.example.com/ux/review-board">review board</a>.</li><li>Add a card with a link to your file.</li><li>Write <i>one line</i> on what feedback you need.</li></ol><p><b>Agenda</b></p><table><thead><tr><th>Time</th><th>Topic</th><th>Owner</th></tr></thead><tbody><tr><td>14:00</td><td>Notices inbox</td><td>Grace</td></tr><tr><td>14:30</td><td>Batch import tags</td><td>Kevin</td></tr><tr><td>15:00</td><td>Open slot</td><td>—</td></tr></tbody></table><p>Bring work in progress. Rough is fine; that’s the point.</p>' } },
    { id: 'm194', sender: '', tpl: null, title: 'UX research sessions: volunteers wanted', content: 'We’re testing the new Message Center send flow with 6 people who send notices for their team.', channels: [k], sms: false, status: 'scheduled', created: '2026/11/24 09:30', sched: '2026/11/26 10:00', total: 37, ok: 0, creator: 'p01', team: 'tm4', aud: [['g', 'g6']],
      ws: { title: 'UX research sessions: volunteers wanted', html: '<figure><img src="' + IMG_RELEASE + '" alt="A Workspace screen used in the sessions" /><figcaption>What you’ll try: booking a room from a meeting invite.</figcaption></figure><p>We’re testing the new Message Center send flow with <b>6 people</b> who send notices for their team. Sessions are 45 minutes, on Teams, <u>Dec 2–4</u>.</p><p><b>What to expect</b></p><ul><li>No preparation needed</li><li>We’ll record the screen, <i>not</i> your camera</li><li>A NT$500 coffee voucher as thanks</li></ul><p>Reply on the <a href="https://workspace.example.com/ux">UX Team page</a> if you’d like to join.</p>' } },
  )
}
// IT_Notice (2026-12-04): IT infrastructure and equipment notices. In the Workspace versions most go out as Workspace
// announcements (with their priority, in-app notice, banner and modal); without the study they use Mobile notifications
{
  const WS = WS_ADD || WS_REPLACE, wk: Channel = WS_ADD ? 'workspace' : 'desktop'
  const html = (t: string) => textToHtml(t)
  const mail = (subject: string, t: string) => ({ mode: 'own' as const, subject, html: textToHtml(t), atts: [] })
  const all = { apps: [WS_ALL_APPS], text: '' }
  MINE.push(
    { id: 'm201', sender: 'ITSD', tpl: null, title: 'Outlook Mobile App outage', content: 'The Outlook Mobile App is down for some colleagues because of a Microsoft backend issue. Please use Mail on the web or Outlook Desktop until it is fixed.', channels: WS ? [wk, 'email'] : ['push', 'email'], sms: false, status: 'sent', created: '2026/12/04 15:58', sched: null, total: 640, ok: 640, creator: 'p14', team: 'tm6', aud: [['o', 'PENG'], ['o', 'PDEV'], ['o', 'ITIS'], ['o', 'PUX']],
      email: mail('Outlook Mobile App outage', 'The Outlook Mobile App is down for some colleagues because of a Microsoft backend issue. Please use Mail on the web or Outlook Desktop until it is fixed.'),
      ws: WS ? { title: 'Outlook Mobile App Anomaly Notification', html: html('The Outlook Mobile App service is currently experiencing an outage. Some colleagues may temporarily be unable to use the app. Please switch to Mail on the web or use Outlook Desktop.'), prio: 'urgent', banner: true, modal: true, app: true,
        a: { ...all, text: 'Outlook Mobile App is down. Please use Mail on the web or Outlook Desktop.' }, b: { text: 'Outlook Mobile App Anomaly Notification' }, m: { title: 'Outlook Mobile App Anomaly Notification', html: '<p>The Outlook Mobile App service is currently experiencing an outage. Please switch to Mail on the web or use Outlook Desktop.</p>' } } : null },
    { id: 'm202', sender: 'ITSD', tpl: null, title: 'Core network maintenance: Sat 12/13, 22:00–02:00', content: 'The core network at the northern sites will be down for maintenance on Sat, Dec 13, 22:00–02:00. VPN, Wi-Fi and wired connections will drop for up to 30 minutes.', channels: WS ? [wk, 'email'] : ['push', 'email'], sms: false, status: 'scheduled', created: '2026/12/03 10:20', sched: '2026/12/10 09:00', total: 640, ok: 0, creator: 'p11', team: 'tm6', aud: [['o', 'PENG'], ['o', 'PDEV'], ['o', 'ITIS'], ['o', 'PUX']],
      email: mail('Core network maintenance: Sat 12/13, 22:00–02:00', 'The core network at the northern sites will be down for maintenance on Sat, Dec 13, 22:00–02:00. VPN, Wi-Fi and wired connections will drop for up to 30 minutes.'),
      ws: WS ? { title: 'Core network maintenance: Sat 12/13, 22:00–02:00', html: '<p>The core network at the northern sites will be down for maintenance on <b>Sat, Dec 13, 22:00–02:00</b>.</p><ul><li>VPN, Wi-Fi and wired connections drop for up to 30 minutes.</li><li>Save your work and close remote sessions before 22:00.</li></ul>', prio: 'important', banner: true,
        b: { text: 'Core network maintenance on Sat 12/13, 22:00–02:00' } } : null },
    { id: 'm203', sender: 'ITSD', tpl: null, title: 'Update your VPN client by Mon 12/15', content: 'A new VPN client is required from Mon, Dec 15. Install it from the Software Center; the old client stops connecting after that day.', channels: WS ? [wk] : ['push'], sms: false, status: 'sent', created: '2026/12/01 09:30', sched: null, total: 640, ok: 612, creator: 'p14', team: 'tm6', aud: [['o', 'PENG'], ['o', 'PDEV'], ['o', 'ITIS'], ['o', 'PUX']],
      ws: WS ? { title: 'Update your VPN client by Mon 12/15', html: '<p>A new VPN client is required from <b>Mon, Dec 15</b>.</p><ol><li>Open the Software Center.</li><li>Install “VPN Client 6.2”.</li><li>Restart your computer.</li></ol><p>The old client stops connecting after that day.</p>', prio: 'important', app: true,
        a: { apps: ['Wiki', 'Tasks'], text: 'Update your VPN client by Mon 12/15.' } } : null },
    { id: 'm204', sender: 'ITSD', tpl: null, title: 'New printer driver for Building B', content: 'Printers in Building B moved to a new print server. If printing fails, reinstall the driver from the Software Center.', channels: WS ? [wk] : ['email'], sms: false, status: 'sent', created: '2026/11/27 14:00', sched: null, total: 230, ok: 230, creator: 'p21', team: 'tm6', aud: [['o', 'ITIS'], ['o', 'PUX']],
      email: WS ? undefined : mail('New printer driver for Building B', 'Printers in Building B moved to a new print server. If printing fails, reinstall the driver from the Software Center.'),
      ws: WS ? { title: 'New printer driver for Building B', html: html('Printers in Building B moved to a new print server. If printing fails, reinstall the driver from the Software Center.'), prio: 'general' } : null },
    { id: 'm205', sender: 'ITSD', tpl: null, title: 'Wi-Fi upgrade in Site 1 offices', content: 'Wi-Fi access points in the Site 1 offices will be replaced Nov 24–28, one floor a day. Expect short drops on the floor being worked on.', channels: ['push'], sms: false, status: 'sent', created: '2026/11/21 16:40', sched: null, total: 180, ok: 171, creator: 'p11', team: 'tm6', aud: [['o', 'PENG']] },
    { id: 'm206', sender: 'ITSD', tpl: null, title: 'Your password expires in 7 days', content: 'Some account passwords expire on Dec 11. Change yours in Workspace › Account before then to avoid being locked out.', channels: ['email'], sms: false, status: 'sent', created: '2026/12/04 08:00', sched: null, total: 96, ok: 96, creator: 'p14', team: 'tm6', aud: [['o', 'ITIS']],
      email: mail('Your password expires in 7 days', 'Some account passwords expire on Dec 11. Change yours in Workspace › Account before then to avoid being locked out.') },
    { id: 'm207', sender: 'ITSD', tpl: null, title: 'Data center power test: Sun 12/14, 06:00', content: 'The data center runs its yearly generator test on Sun, Dec 14 at 06:00. Some internal systems may restart; no action is needed.', channels: WS ? [wk, 'push'] : ['push'], sms: false, status: 'pending', created: '2026/12/04 11:10', sched: '2026/12/12 09:00', total: 640, ok: 0, creator: 'p01', team: 'tm6', aud: [['o', 'PENG'], ['o', 'PDEV'], ['o', 'ITIS'], ['o', 'PUX']], review: { by: 'mgr' },
      ws: WS ? { title: 'Data center power test: Sun 12/14, 06:00', html: html('The data center runs its yearly generator test on Sun, Dec 14 at 06:00. Some internal systems may restart; no action is needed.'), prio: 'general', app: true, a: { ...all, text: 'Data center power test on Sun 12/14, 06:00.' } } : null },
  )
}
MINE.forEach(r => { if (r.sender === '' && !r.ws) r.sender = 'gywu' })
ROWS0.push(...MINE)
ROWS0.sort((a, b) => b.created.localeCompare(a.created))


// channels of a sent message, with SMS fallback listed after Mobile notifications
export function rowChs(r: Row): Channel[] { return CH_ORDER.filter(k => k === 'sms' ? !!r.sms : r.channels.indexOf(k) >= 0) }

export function failList(r: Row): Fail[] {
  if (r._f) return r._f
  const n = (r.status === 'sent' || r.status === 'error') ? r.total - r.ok : 0
  const out: Fail[] = [], fx = r.fx || [], fr = r.fr || [['Not delivered']]
  for (let i = 0; i < n; i++) {
    if (i < fx.length) { out.push({ ext: fx[i][0], reason: fx[i][1], fallback: '' }); continue }
    const who = r.fw && r.fw[i]
    const p = who ? PMAP[who] : genPerson(r.id + '-' + i, r.fo)
    const rs = fr[i % fr.length]
    out.push({ p, reason: rs[0], fallback: rs[1] || '' })
  }
  r._f = out
  return out
}

// Who a single channel missed: the people no channel reached come first (they missed every channel),
// then made-up people this channel missed but another channel reached
const CH_WHY: Record<Channel, string[]> = {
  push: ['App unregistered'],
  desktop: ['Desktop agent not installed', 'Desktop agent offline for 7+ days'],
  sms: ['Number not in service', 'Carrier rejected the message', 'No phone number on file'],
  email: ['Mailbox full (552)', 'Address not found (550)'],
  workspace: ['No Workspace account'],
}
const chFailCache: Record<string, Fail[]> = {}
export function chFailList(r: Row, k: Channel, n: number): Fail[] {
  const key = r.id + '|' + k + '|' + n
  if (chFailCache[key]) return chFailCache[key]
  const all = failList(r), out: Fail[] = []
  const fits = (f: Fail) => f.ext ? (k === 'email' ? f.ext.indexOf('@') >= 0 : k === 'sms' ? f.ext.indexOf('@') < 0 : false) : true
  all.filter(fits).forEach(f => {
    if (out.length >= n) return
    // the person's recorded reason when it belongs to this channel, otherwise a typical one for it
    const sms = (f.fallback || '').replace(/^SMS fallback: /, '').replace(/^./, x => x.toUpperCase())
    const own = k === 'sms' ? sms : f.reason, why = f.ext || CH_WHY[k].indexOf(own) >= 0 ? own : CH_WHY[k][out.length % CH_WHY[k].length]
    // on Mobile notifications with SMS fallback on, these people's SMS failed too: say why
    out.push({ p: f.p, ext: f.ext, reason: why, fallback: k === 'push' && r.sms ? f.fallback || 'SMS fallback: no phone number on file' : '', via: null })
  })
  // another channel that reached the rest; SMS only goes to people Mobile notifications missed
  const other = rowChs(r).find(x => x !== k && x !== 'sms' && !(k === 'sms' && x === 'push')) || null
  // with SMS fallback on, the people Mobile notifications missed first get it by SMS
  let bySms = k === 'push' && r.sms ? ((r.byCh && r.byCh.sms) ? r.byCh.sms[0] : 0) : 0
  for (let i = 0; out.length < n; i++) out.push({ p: genPerson(r.id + '-' + k + '-' + i, r.fo), reason: CH_WHY[k][i % CH_WHY[k].length], fallback: '', via: bySms-- > 0 ? 'sms' : other })
  chFailCache[key] = out
  return out
}

// How a person was added to an audience group: by NT account, email, mobile number or employee ID. Contractors
// are always their own address or number. Sample data: picked from the person, so it stays the same.
export type AddedAs = { type: 'nt' | 'email' | 'phone' | 'emp'; value: string }
export function addedAs(groupId: string, p: Person): AddedAs {
  if (p.extKind) return { type: p.extKind === 'phone' ? 'phone' : 'email', value: p.value || '' }
  const h = hsh(groupId + p.id) % 10
  if (h < 6 || !p.nt) return { type: 'nt', value: p.nt }
  if (h < 8) return { type: 'email', value: p.nt + '@' + DOMAIN }
  if (h === 8 && (p.co || p.pp)) return { type: 'phone', value: (p.co || p.pp).replace(/^(\d{4})(\d{3})(\d{3})$/, '$1-$2-$3') }
  return { type: 'emp', value: p.emp }
}
