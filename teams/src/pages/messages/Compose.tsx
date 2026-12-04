// Send flow: 1 Receivers & channels, 2 Message, 3 Review, plus the approval result
import * as React from 'react'
import {
  Button, Checkbox, Combobox, DataTable, DatePicker, Dialog, DialogBody, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, Empty, FileItem, FileUpload, Input, Pagination, PersonDisplay, RadioGroup, RadioGroupItem, SegmentedControl, Select,
  SegmentedControlItem, StepItem, StepLabel, Steps, Tag, Textarea, cn, useIsNarrowViewport,
} from '@qijenchen/design-system'
import { NO_HIDE, Tip } from '../../components/ui'
import { groupInSpace, spaceName, tplInSpace } from '../../lib/teams'
import { scopeLabel } from './ctl'
import { } from '../../lib/store'
import { createColumnHelper } from '@tanstack/react-table'
import {
  AlertTriangle, AppWindow, LayoutPanelTop, PanelTop, Building2, CalendarClock, ChevronLeft, ChevronRight, FlaskConical, Globe, LayoutTemplate, Mail,
  CircleCheck, Clock, Calculator, ArrowLeft, ArrowRight, FileText, Hash, MessageSquareText, Monitor, Phone, Plus, Save, Search, Send, ShieldAlert, ShieldCheck, Smartphone, Upload, UserPlus, Users, X, Zap, BookUser, UserRound, UsersRound } from 'lucide-react'
import {
  CAP, CH_CARDS, WS_ALL_APPS, WS_APPS, DESK, ICSD, LIM, ORGS, PMAP, SUPERVISOR, noPhoneCell, smsMax, cleanHtml, cutAt, flatten, fmtN, fmtSize, fromIso, isExtMvpn, isExtPhone,
  pad, placeholders, toIso, tplFormats, tplHasNotif, vwidth, type WsPrio, type Channel, type Person, type Template, type Tag as RTag,
  ME,
} from '../../lib/data'
import {
  SENDER_RE, approval, effEmailMode, emailTooBig, hasNotif, multiPeople, noNumber, reachNote, smsCoverText, smsOn, smsPhones, stepOk, unresolved,
  notCovered, wsOn, wsModalOn, type Compose, type CoverCh, type Errs, type NotCovered, type Reach,
} from '../../lib/compose'
import { useApp } from '../../lib/store'
import { WS_ADD, WS_REPLACE } from '../../lib/variant'
import { L, P, joinL, niceDT , AUD, AUDS } from '../../lib/i18n'
import { PlaceThumb, PrioText } from '../../components/ui'
import { Banner, CHN, ChIcons, ErrText, FmtChips, FormatBlock, FormField, IconBox, KV, Meter, PAvatar, Section, Two, personVal } from '../../components/ui'
import { RecvInput, riKey } from '../../components/RecvInput'
import { RichText } from '../../components/RichText'
import { ChannelPreview, type PreviewChannel } from '../../components/ChannelPreview'
import { MembersDialog, type MemberSet } from '../../components/MembersDialog'
import { PageHeader } from '../../components/shell'
import type { SendCtl } from './ctl'

const title = (mode: string) => ({
  new: L('New message', '新訊息'), edit: L('Edit message', '編輯訊息'),
  duplicate: L('Duplicate message', '複製訊息'), resend: (WS_ADD ? L('Resend to missed recipients', '重寄給未送達的人') : L('Resend to missed audiences', '重寄給未送達的人')),
} as Record<string, string>)[mode] || L('New message', '新訊息')

export function ComposeView({ m }: { m: SendCtl }) {
  useApp()
  const c = m.s.c, ap = approval(c), e = m.errs()
  return (
    <div data-compose className="flex min-h-full flex-col">
      <PageHeader
        crumbs={[{ label: scopeLabel(), onClick: () => m.goList() }, { label: c.only ? L('Edit content', '編輯內容') : title(c.mode) }]}
      />
      {c.result ? <ResultView m={m} /> : (
        <>
          <div data-layout-space="lg" className="mx-auto flex w-full max-w-[1120px] flex-1 flex-col gap-[calc(var(--layout-space-loose)*2)] p-[var(--layout-space-loose)] pb-[var(--layout-space-bottom)]">
            {c.only ? null : <StepBar m={m} e={e} />}
            {c.only ? <Step2 m={m} e={e} /> : c.step === 1 ? <Step1 m={m} e={e} /> : c.step === 2 ? <Step2 m={m} e={e} /> : <Step3 m={m} e={e} />}
          </div>
          <FootBar m={m} />
        </>
      )}
    </div>
  )
}

function StepBar({ m, e }: { m: SendCtl; e: Errs }) {
  const c = m.s.c, narrow = useIsNarrowViewport()
  const steps = [(WS_ADD ? L('Channels & recipients', '通道與收件人') : L('Channels & audience', '通道與收件人')), L('Message', '訊息內容'), L('Schedule & preview', '排程與預覽')]
  const done = [1, 2, 3].filter(n => n !== c.step && n <= c.maxStep && stepOk(n, e)).map(n => 's' + n)
  // on a phone the three steps don't fit side by side
  if (narrow) return (
    <div className="flex items-center gap-3">
      <span className="inline-flex size-7 shrink-0 items-center justify-center rounded-full bg-primary text-body font-medium text-on-emphasis">{c.step}</span>
      <Two a={steps[c.step - 1]} b={L('Step ' + c.step + ' of 3', '第 ' + c.step + ' 步，共 3 步')} strong />
    </div>
  )
  return (
    <div className="py-[var(--layout-space-tight)]">
      <Steps orientation="horizontal" value={'s' + c.step} completedValues={done} onValueChange={v => m.goStep(+v.slice(1))}>
        {steps.map((x, i) => {
          const n = i + 1, can = n === c.step || n <= Math.max(c.maxStep, c.step + 1)
          return <StepItem key={n} value={'s' + n} disabled={!can}><StepLabel>{x}</StepLabel></StepItem>
        })}
      </Steps>
    </div>
  )
}

// ---------- step 1 ----------
type RRow = { t: RTag; label: string; sub: string; kind: string; cnt: number; can: { k: Channel; n: number; of: number }[]; warn: boolean; badge: string; badgeBtn: boolean; ppl: Person[] }
const rcol = createColumnHelper<RRow>()

function recvKind(t: RTag) {
  return t.type === 'person' ? L('Person', '人員') : t.type === 'org' ? L('Org', '組織') : t.type === 'group' ? (WS_ADD ? L('Recipient list', '收件人清單') : L('Group', '群組')) : isExtMvpn(t) ? 'MVPN' : isExtPhone(t) ? L('Phone', '電話') : L('Email', 'Email')
}

// the phone ticks of one audience row; external contacts don't have them (a phone number gets the SMS itself)
const phoneOn = (c: Compose, key: string, k: 'co' | 'pp') => k === 'co' ? c.smsCO[key] !== false : !!c.smsPP[key]
function PhoneCell({ m, t, k }: { m: SendCtl; t: RTag; k: 'co' | 'pp' }) {
  const c = m.s.c
  if (noPhoneCell(t, k)) return <span className="text-fg-muted">—</span>
  const set = (v: boolean) => m.setC(k === 'co' ? { smsCO: { ...c.smsCO, [t.key]: v } } : { smsPP: { ...c.smsPP, [t.key]: v } })
  return <Checkbox checked={phoneOn(c, t.key, k)} onCheckedChange={v => set(!!v)} aria-label={(k === 'co' ? L('Company phone', '公務手機') : L('Personal phone', '私人手機'))} />
}
function PhoneHead({ m, k, label }: { m: SendCtl; k: 'co' | 'pp'; label: string }) {
  const c = m.s.c, rows = c.receivers.filter(t => !noPhoneCell(t, k)), on = rows.filter(t => phoneOn(c, t.key, k)).length
  const all = !!rows.length && on === rows.length
  const setAll = () => { const v = Object.fromEntries(rows.map(t => [t.key, !all])); m.setC(k === 'co' ? { smsCO: v } : { smsPP: v }) }
  return <span className="inline-flex items-center gap-2"><Checkbox checked={all ? true : on ? 'indeterminate' : false} disabled={!rows.length} onCheckedChange={setAll} aria-label={L('All: ', '全部：') + label} />{label}</span>
}

function RecvTable({ m }: { m: SendCtl }) {
  const app = useApp(), s = m.s, c = s.c, sms = smsOn(c)
  const [mem, setMem] = React.useState<MemberSet | null>(null)
  // no pages (2026-11-20, tried and taken back): the list is a field in the form, so past 8 rows it scrolls in its own box
  // and the rest of the form stays where it is. Adding scrolls to the first new row (one person: the end; a batch: where
  // it starts).
  const n = c.receivers.length, prevN = React.useRef(n), wrapRef = React.useRef<HTMLDivElement>(null)
  React.useEffect(() => {
    const from = prevN.current; prevN.current = n
    if (n <= from) return
    requestAnimationFrame(() => {
      const box = wrapRef.current; if (!box) return
      // the DS table scrolls its own box (overflow hidden, with its own scrollbar): the first one that's taller inside
      const sc = [...box.querySelectorAll<HTMLElement>('*')].find(e => e.clientHeight > 100 && e.scrollHeight > e.clientHeight + 1)
      const row = [...box.querySelectorAll<HTMLElement>('[role="row"]')].filter(r => r.querySelector('[aria-label^="' + L('Remove ', '移除 ') + '"]'))[from]
      if (sc && row) sc.scrollTop += row.getBoundingClientRect().top - sc.getBoundingClientRect().top - 40
    })
  }, [n])
  const rows: RRow[] = c.receivers.map(t => {
    let label = '', sub = '', ppl: any[] = [], cnt = 1, warn = false, badge = '', badgeBtn = false
    if (t.type === 'person') {
      const p = PMAP[t.id!]; ppl = [p].filter(Boolean)
      label = p ? p.en + ' ' + p.zh : t.id!; sub = p ? [p.org, p.nt, p.emp].filter(Boolean).join(' · ') : ''
      // no "No phone" tag (2026-11-16): a missing personal phone shows as "—" in the Personal phone column
    } else if (t.type === 'group' || t.type === 'org') {
      ppl = flatten([t], app.groups).map(x => PMAP[x.pid]).filter(Boolean); cnt = ppl.length
      if (t.type === 'group') { const g = app.groups.find(x => x.id === t.id); label = g ? g.name : t.id!; sub = g ? g.desc : '' }
      else { const o = ORGS.find(x => x.code === t.id); label = t.id!; sub = o ? o.no : '' }
    } else {
      const ph = isExtPhone(t), on = ph ? c.ch.sms : c.ch.email
      label = t.email!; sub = ph ? L('SMS only', '只收 SMS') : L('Email only', '只收 Email'); warn = !on
    }
    const internal = ppl.filter(p => !p.extKind), xe = ppl.filter(p => p.extKind === 'email').length, xp = ppl.filter(p => p.extKind === 'phone').length
    const can = t.type === 'ext'
      ? [{ k: (isExtPhone(t) ? 'sms' : 'email') as Channel, n: 1, of: 1 }]
      : [{ k: 'push' as Channel, n: internal.filter(p => p.dev).length, of: cnt }, { k: 'desktop' as Channel, n: internal.filter(p => p.desk).length, of: cnt }, { k: 'email' as Channel, n: internal.length + xe, of: cnt }, { k: 'sms' as Channel, n: internal.filter(p => p.co || p.pp).length + xp, of: cnt }]
    return { t, label, sub, kind: recvKind(t), cnt, can, warn, badge, badgeBtn, ppl }
  })

  // the audience list only answers "who did I pick": one column, with the type and (for orgs and groups) the
  // head count beside the name; what each channel reaches is shown on the channel cards below
  const cols = React.useMemo(() => [
    rcol.display({ id: 'who', header: (WS_ADD ? L('Recipient', '收件人') : L('Audience', '收件人')), meta: { width: 320 }, cell: i => {
      const x = i.row.original, t = x.t, p = t.type === 'person' ? PMAP[t.id!] : null
      const Icon = t.type === 'group' ? Users : t.type === 'org' ? Building2 : isExtMvpn(t) ? Hash : isExtPhone(t) ? Phone : Mail
      const many = t.type === 'group' || t.type === 'org'
      // one line per cell (DS table rule): people use the DS person display (org · NT · ID in its hover card)
      return (
        <span className="flex min-w-0 items-center gap-2">
          {p ? <PersonDisplay value={personVal(p)} />
            : <>
              <span className="inline-flex size-6 shrink-0 items-center justify-center rounded-full bg-muted"><Icon className="size-3.5 text-fg-secondary" aria-hidden /></span>
              <span className="truncate text-body">{x.label}</span>
              <Tag size="sm" color="neutral">{x.kind}</Tag>
            </>}
          {/* an org or group's head count opens its member list */}
          {many ? <Button variant="link" size="sm" className="!h-auto !min-w-0 shrink-0 !p-0 tabular-nums" aria-label={L('See the ' + fmtN(x.cnt) + ' members of ', '查看成員：') + x.label} onClick={() => setMem({ name: x.label, kind: x.kind, people: x.ppl, group: t.type === 'group' ? t.id : undefined })}>{P(x.cnt, AUD, '人', AUDS)}</Button> : null}
          {x.badgeBtn ? <Button size="xs" variant="secondary" onClick={() => m.openNumbers()}>{x.badge}</Button> : x.badge ? <Tag size="sm">{x.badge}</Tag> : null}
        </span>
      )
    } }),
    // SMS fallback on: per row, which phone gets the SMS (company ticked by default), with a select-all in the header
    ...(sms ? [
      rcol.display({ id: 'co', header: () => <PhoneHead m={m} k="co" label={L('Company phone', '公務手機')} />, meta: { width: 176, maxWidth: 176 }, cell: i => <PhoneCell m={m} t={i.row.original.t} k="co" /> }),
      rcol.display({ id: 'pp', header: () => <PhoneHead m={m} k="pp" label={L('Personal phone', '私人手機')} />, meta: { width: 176, maxWidth: 176 }, cell: i => <PhoneCell m={m} t={i.row.original.t} k="pp" /> }),
    ] : []),
  ], [m, app.lang, sms, c.smsCO, c.smsPP, c.receivers])

  if (!c.receivers.length) return <Empty icon={Users} title={(WS_ADD ? L('No recipients yet', '還沒有收件人') : L('No audience yet', '還沒有收件人'))} description={L('Search above, or use Batch import.', '在上方搜尋，或使用批次匯入。')} />
  return (
    <div ref={wrapRef} className="flex flex-col gap-2">
      <DataTable tableOptions={NO_HIDE} columns={cols as any} data={rows} bordered height={rows.length > 8 ? '360px' : 'auto'} getRowId={x => x.t.key}
        rowActions={(x: RRow) => <Button variant="text" size="xs" iconOnly startIcon={X} aria-label={L('Remove ', '移除 ') + x.label} onClick={() => m.removeRecv(x.t.key)} />} />
      <MembersDialog set={mem} onClose={() => setMem(null)} />
    </div>
  )
}

// Channels only picks channels; what each reaches is in Message Coverage by Channel below the audiences
function ChCard({ m, k }: { m: SendCtl; k: Channel }) {
  const c = m.s.c, on = !!c.ch[k], meta = CHN[k], id = 'ch-' + k
  return (
    <label htmlFor={id} className={cn('flex cursor-pointer flex-col gap-3 rounded-lg border p-[var(--layout-space-tight)] transition-colors', on ? 'border-primary bg-primary-subtle/40' : 'border-border hover:border-border-hover')}>
      <span className="flex items-start gap-3">
        <IconBox icon={meta.icon} tone={on ? 'info' : 'neutral'} />
        <Two a={meta.name} b={k === 'push' ? <>{L('Push to the ', '推播到公務 iPhone 上的')}<span className="font-medium">{L('"Device Notifications" App', '「Device Notifications」App')}</span>{L(' on company iPhones, with optional SMS fallback.', '，可加 SMS 備援。')}</> : meta.desc} strong className="flex-1 [&>span:first-child]:font-semibold [&>span:first-child]:whitespace-normal [&>span:last-child]:whitespace-normal" />
        <Checkbox id={id} checked={on} onCheckedChange={() => m.pickChannel(k)} aria-label={meta.name} />
      </span>
    </label>
  )
}

// the tWorkspace versions list the channels one per row (comparison layout B, 2026-12-04); the original keeps the cards
const ROWS = WS_ADD || WS_REPLACE
const OptFrame = ({ children }: { children: React.ReactNode }) => (
  <div className="flex flex-col gap-3 rounded-lg border border-divider bg-[var(--color-neutral-1)] p-[var(--layout-space-tight)]">{children}</div>
)
function ChRow({ m, k }: { m: SendCtl; k: Channel }) {
  const c = m.s.c, on = !!c.ch[k], meta = CHN[k], id = 'ch-' + k
  const isWs = k === 'workspace' || (k === 'desktop' && WS_REPLACE)
  const opts = isWs ? <WsOptions m={m} /> : k === 'push' ? <MobileOptions m={m} /> : null
  return (
    <div>
      <label htmlFor={id} className="flex cursor-pointer items-start gap-3 rounded-md px-3 py-3 hover:bg-neutral-hover/50">
        <Checkbox id={id} checked={on} onCheckedChange={() => m.pickChannel(k)} aria-label={meta.name} className="mt-0.5" />
        <IconBox icon={meta.icon} tone="neutral" />
        <Two a={meta.name} b={k === 'push' ? <>{L('Push to the ', '推播到公務 iPhone 上的')}<span className="font-medium">{L('"Device Notifications" App', '「Device Notifications」App')}</span>{L(' on company iPhones, with optional SMS fallback.', '，可加 SMS 備援。')}</> : meta.desc} strong className="flex-1 [&>span:first-child]:font-semibold [&>span:last-child]:whitespace-normal" />
      </label>
      {/* its options, indented under its name */}
      {on && opts ? <div className="pb-[var(--layout-space-tight)] pl-[80px] pr-3"><OptFrame>{opts}</OptFrame></div> : null}
    </div>
  )
}
// Mobile notifications' delivery method: one of two, SMS fallback being the second (2026-11-11)
function MobileOptions({ m }: { m: SendCtl }) {
  const c = m.s.c
  return (
    <>
      <span className="text-body font-semibold">{L('Delivery method', '傳送方式')}</span>
      <RadioGroup value={c.ch.sms ? 'sms' : 'pns'} onValueChange={v => { if ((v === 'sms') !== !!c.ch.sms) m.pickChannel('sms') }} aria-label={L('Mobile notifications delivery method', 'Mobile notifications 傳送方式')} className="flex flex-col gap-3">
        <RadioGroupItem value="pns" label={<span className="font-semibold">{L('PNS only', '只用 PNS')}</span>}
          description={L('Send a push notification via PNS only. No SMS if the device is unreachable.', '只透過 PNS 傳送推播通知；裝置收不到時不改發 SMS。')} />
        <RadioGroupItem value="sms"
          label={<span className="inline-flex items-center gap-2"><span className="font-semibold">{L('PNS + SMS fallback', 'PNS + SMS 備援')}</span>{ICSD ? <Tag size="sm" color="amber">{L('Need ICSD approval', '需 ICSD 核准')}</Tag> : null}</span>}
          description={L('PNS is prioritized, with SMS as a backup if the device is unreachable via PNS. (Requires ICSD approval upon submission — takes 3 working days.)', '優先使用 PNS；裝置無法透過 PNS 收到時，改以 SMS 備援。（送出後需經 ICSD 核准，約 3 個工作天。）')} />
      </RadioGroup>
      {/* urgent send belongs to SMS fallback: one indented checkbox under the second option, no reason to fill in */}
      {ICSD && c.ch.sms ? (
        <div className="ml-7">
          <Checkbox checked={c.urgent} onCheckedChange={() => m.setC({ urgent: !c.urgent })}
            label={L('It’s urgent: send without waiting for SMS approval', '這是緊急訊息，不等 SMS 核准直接傳送')} />
        </div>
      ) : null}
    </>
  )
}
// tWorkspace announcement's options (2026-12-04; wording cut down the same day): its priority (plain text, a coloured dot
// for Important and Urgent), then where else it shows, each with a thumbnail in the priority's colour; Modal is for
// urgent announcements only
function WsOptions({ m }: { m: SendCtl }) {
  const c = m.s.c
  const place = (k: 'app' | 'banner' | 'modal', checked: boolean, set: (v: boolean) => void, label: React.ReactNode, desc: string) => (
    <div className="flex items-start gap-4">
      <div className="min-w-0 flex-1"><Checkbox checked={checked} onCheckedChange={v => set(!!v)} label={label} description={desc} /></div>
      <PlaceThumb kind={k} p={c.wsPrio} />
    </div>
  )
  return (
    <>
      <span className="text-body font-semibold">{L('Priority', '優先程度')}</span>
      <RadioGroup value={c.wsPrio} onValueChange={v => m.setC({ wsPrio: v as WsPrio, ...(v === 'urgent' ? {} : { wsModal: false }) })} aria-label={L('Priority', '優先程度')} className="flex flex-wrap gap-x-6 gap-y-2">
        <RadioGroupItem value="general" label={<PrioText p="general" />} />
        <RadioGroupItem value="important" label={<PrioText p="important" />} />
        <RadioGroupItem value="urgent" label={<PrioText p="urgent" />} />
      </RadioGroup>
      <div className="border-t border-divider" />
      <span className="text-body font-semibold">{L('Also show in tWorkspace', '同時顯示在 tWorkspace')}</span>
      <div className="flex flex-col gap-3">
        {place('app', c.wsApp, v => m.setC({ wsApp: v }), <span className="font-semibold">{L('In-app notice', 'AP 內嵌公告')}</span>, L('Inside the apps you pick.', '顯示在你指定的 AP 裡。'))}
        {place('banner', c.wsBanner, v => m.setC({ wsBanner: v }), <span className="font-semibold">{L('Global top banner', '全域置頂橫幅')}</span>, L('Across the top of every page.', '每個頁面的最上方。'))}
        {c.wsPrio === 'urgent' ? place('modal', c.wsModal, v => m.setC({ wsModal: v }), <span><span className="font-semibold">{L('Modal', '彈出視窗')}</span> <span className="text-fg-secondary">{L('(urgent only)', '（僅限緊急）')}</span></span>,
          L('Stays until acknowledged.', '直到使用者確認才關閉。')) : null}
      </div>
    </>
  )
}

// Channels first (so the audience table can offer the SMS phone columns when SMS fallback is on), then audiences,
// then Message Coverage by Channel, which needs both.
function Step1({ m, e }: { m: SendCtl; e: Errs }) {
  const app = useApp(), s = m.s, c = s.c, tried = c.tried || {}, rc = m.reach(), total = rc.total, hasR = c.receivers.length > 0
  const ap = approval(c), sms = smsOn(c), noNum = noNumber(c), anyCh = c.ch.push || c.ch.desktop || c.ch.email || !!c.ch.workspace
  return (
    <>
      <Section title={L('Channels', '通道')}>
        <div className="flex flex-col gap-[var(--layout-space-tight)]">
          {ROWS ? (
            // tWorkspace study (2026-12-04, layout B of the comparison): one channel per row, its options opened right
            // under it; no frame, no dividers, no tint on picked rows
            <div className="flex flex-col gap-1">
              {CH_CARDS.map(k => <ChRow key={k} m={m} k={k} />)}
            </div>
          ) : (
            <>
              <div className={cn('grid gap-[var(--layout-space-tight)]', CH_CARDS.length > 3 ? 'md:grid-cols-2 lg:grid-cols-4' : 'md:grid-cols-3')}>{CH_CARDS.map(k => <ChCard key={k} m={m} k={k} />)}</div>
              {c.ch.push ? <OptFrame><MobileOptions m={m} /></OptFrame> : null}
            </>
          )}
          {tried[1] && e.ch ? <ErrText>{e.ch}</ErrText> : null}
        </div>
      </Section>

      <Section title={(WS_ADD ? L('Recipients', '收件人') : L('Audience', '收件人'))}>
        <div className="flex flex-col gap-[var(--layout-space-tight)]">
          <RecvInput
            id="ri-send" ri={s.ri} setRi={ri => m.set({ ri })} groups={app.groups.filter(g => groupInSpace(g))}
            isAdded={it => c.receivers.some(t => t.key === riKey(it))} noExtEmail={!c.ch.email} noExtPhone={!smsOn(c)}
            onAdd={it => { const k = riKey(it); if (it.kind === 'ext') m.addRecv({ key: k, type: 'ext', email: it.value }); else m.addRecv({ key: k, type: it.kind, id: it.id }) }}
            extra={<Button variant="tertiary" startIcon={Upload} onClick={() => m.openImport()}>{L('Batch import', '批次匯入')}</Button>}
          />
          <RecvTable m={m} />
          {tried[1] && !hasR ? <ErrText>{(WS_ADD ? L('Add at least one recipient.', '請加入至少一位收件人。') : L('Add at least one audience.', '請加入至少一位收件人。'))}</ErrText> : null}
          {tried[1] && e.phone ? <ErrText>{e.phone}</ErrText> : null}
          {tried[1] && e.ext ? <ErrText>{e.ext}</ErrText> : null}
          {tried[1] && e.extp ? <ErrText>{e.extp}</ErrText> : null}
        </div>
      </Section>

      {hasR && anyCh ? <ReachByChannel m={m} rc={rc} /> : null}
    </>
  )
}

// Message Coverage by Channel: how many of everyone picked each chosen channel covers (green: all of them). With
// SMS fallback on, Mobile notifications and its SMS are one row, counted together. A row that misses people has
// "n messages can't be sent" on its right, opening that channel's list.
// what coverage depends on: the audience, the channels and the SMS phones
export const coverageKey = (c: Compose) => JSON.stringify([c.receivers.map(t => t.key), c.ch, smsOn(c), c.smsCO, c.smsPP])
function ReachByChannel({ m, rc }: { m: SendCtl; rc: Reach }) {
  const app = useApp(), c = m.s.c, sms = smsOn(c)
  const [open, setOpen] = React.useState<CoverCh | null>(null), [busy, setBusy] = React.useState(false)
  // worked out on request (2026-11-19): Check coverage asks the server once; the numbers stay until something they
  // depend on changes, then the section asks to check again
  const key = coverageKey(c), checked = c.covKey === key, stale = !!c.covKey && !checked
  const check = () => { setBusy(true); setTimeout(() => { setBusy(false); m.setC({ covKey: coverageKey(m.s.c) }, true) }, 900) }
  const line = (k: CoverCh) => {
    const merged = k === 'push' && sms
    const I = CHN[merged ? 'sms' : k].icon, miss = notCovered(c, app.groups, k).length, got = rc.total - miss, all = !miss
    return (
      // one line: icon, name, n / total right after it (like an org's head count in the audience table), then on
      // the right the link to who can't get it
      <div key={k} className="flex flex-wrap items-center gap-x-3 gap-y-1 px-3 py-2">
        <I className="size-4 shrink-0 text-fg-secondary" aria-hidden />
        <span className="text-body">{merged ? L('Mobile notifications (SMS)', 'Mobile notifications（SMS）') : CHN[k].name}</span>
        <span className={cn('text-body tabular-nums', all ? 'text-success-text' : 'text-fg-secondary')}>{fmtN(got)}</span>
        <span className="flex-1" />
        {miss ? (
          <Button variant="link" size="sm" className="!h-auto !min-w-0 !p-0" onClick={() => setOpen(k)}>{L(P(miss, 'message', '', 'messages') + ' can’t be sent', miss + ' 則訊息無法送出')}</Button>
        ) : null}
      </div>
    )
  }
  return (
    <Section title={L('Message Coverage by Channel', '各通道訊息涵蓋')} sub={L('Estimated reach across selected channels.', '所選通道預估可觸及的人數。')}>
      {checked ? (
        <div className="flex flex-col divide-y divide-divider rounded-md border border-divider">
          {/* in the channels' order (tNotice first in the study, 2026-11-24) */}
          {CH_CARDS.filter(k => c.ch[k]).map(k => line(k as CoverCh))}
        </div>
      ) : (
        <div className="flex flex-wrap items-center gap-3 rounded-md border border-divider px-3 py-2">
          <span className={cn('flex-1 text-body', stale ? 'text-warning-text' : 'text-fg-secondary')}>
            {stale ? (WS_ADD ? L('Recipients or channels updated. Check again to refresh coverage.', '收件人或通道已更新，請重新檢查以更新涵蓋範圍。') : L('Audience or channels updated. Check again to refresh coverage.', '收件人或通道已更新，請重新檢查以更新涵蓋範圍。'))
              : L('Check reachable and undeliverable messages for each channel.', '查看每個通道可送達與無法送達的訊息。')}
          </span>
          <Button variant="secondary" size="sm" startIcon={Calculator} loading={busy} disabled={busy} onClick={check}>{stale ? L('Check again', '重新檢查') : L('Check coverage', '檢查涵蓋')}</Button>
        </div>
      )}
      <NotCoveredDialog k={open} name={open === 'push' && sms ? L('Mobile notifications (SMS)', 'Mobile notifications（SMS）') : open ? CHN[open].name : ''} list={open ? notCovered(c, app.groups, open) : []} onClose={() => setOpen(null)} />
    </Section>
  )
}

// one channel's people not covered: read-only, searchable by name, paged
const ncol = createColumnHelper<NotCovered>()
const NC_PER = 10
function NotCoveredDialog({ k, name, list, onClose }: { k: CoverCh | null; name: string; list: NotCovered[]; onClose: () => void }) {
  const [q, setQ] = React.useState(''), [page, setPage] = React.useState(1)
  React.useEffect(() => { setQ(''); setPage(1) }, [k])
  const t = q.trim().toLowerCase(), rows = list.filter(x => !t || x.name.toLowerCase().indexOf(t) >= 0)
  const shown = rows.slice((page - 1) * NC_PER, page * NC_PER)
  const cols = React.useMemo(() => [
    ncol.display({ id: 'n', header: (WS_ADD ? L('Recipient', '收件人') : L('Audience', '收件人')), meta: { width: 280 }, cell: i => { const x = i.row.original; return x.p ? <PersonDisplay value={personVal(x.p)} /> : <span className="flex min-w-0 items-center gap-2"><span className="inline-flex size-6 shrink-0 items-center justify-center rounded-full bg-muted">{x.name.indexOf('@') >= 0 ? <Mail className="size-3.5 text-fg-secondary" aria-hidden /> : <Phone className="size-3.5 text-fg-secondary" aria-hidden />}</span><span className="truncate text-body">{x.name}</span></span> } }),
    // how they were added: Person, Org or Group (someone added more than one way shows each), or Phone / Email for external contacts
    // where they came from: the org or group's name and its type tag; a type tag alone when added on their own
    ncol.display({ id: 't', header: L('Source', '來源'), meta: { width: 220 }, cell: i => <span className="flex flex-col gap-1">{i.row.original.srcs.map(x => <span key={(x.name || '') + x.tag} className="flex min-w-0 items-center gap-1.5">{x.name ? <span className="truncate text-body">{x.name}</span> : null}<Tag size="sm" color="neutral">{x.tag}</Tag></span>)}</span> }),
    ncol.display({ id: 'r', header: L('Reason', '原因'), meta: { width: 160 }, cell: i => i.row.original.reason }),
  ], [])
  return (
    <Dialog open={!!k} onOpenChange={o => { if (!o) onClose() }}>
      {k ? (
        <DialogContent maxWidth={720} height="hug">
          <DialogHeader>
            <DialogTitle>{L(name + ': ' + P(list.length, 'message', '', 'messages') + ' can’t be sent', name + '：' + list.length + ' 則訊息無法送出')}</DialogTitle>
            <DialogDescription className="sr-only">{L('People this channel doesn’t cover', '這個通道涵蓋不到的人')}</DialogDescription>
          </DialogHeader>
          <DialogBody>
            <div className="flex flex-col gap-[var(--layout-space-tight)]">
              <div className="w-72 max-w-full"><Input size="sm" type="search" startIcon={Search} value={q} onChange={ev => { setQ(ev.target.value); setPage(1) }} placeholder={L('Search name', '搜尋姓名')} aria-label={L('Search name', '搜尋姓名')} /></div>
              <DataTable tableOptions={NO_HIDE} columns={cols as any} data={shown} bordered getRowId={x => x.id}
                emptyState={<Empty title={L('No matching people', '找不到符合的人')} description={L('Try another name.', '換個姓名試試。')} />} />
              {rows.length > NC_PER ? <div className="flex justify-end"><Pagination total={rows.length} pageSize={NC_PER} page={page} onPageChange={setPage} showTotal={false} prevAriaLabel={L('Previous page', '上一頁')} nextAriaLabel={L('Next page', '下一頁')} /></div> : null}
            </div>
          </DialogBody>
          <DialogFooter><Button variant="tertiary" onClick={onClose}>{L('Close', '關閉')}</Button></DialogFooter>
        </DialogContent>
      ) : null}
    </Dialog>
  )
}

// ---------- step 2 ----------

// New or from a template: the template is picked from a list of this space's templates
function TplChoice({ m }: { m: SendCtl }) {
  const app = useApp(), c = m.s.c
  const [useTpl, setUseTpl] = React.useState(!!c.tplId)
  const list = app.templates.filter(t => tplInSpace(t))
  const chsOf = (t: Template): Channel[] => { const f = tplFormats(t), l: Channel[] = []; if (f.indexOf('workspace') >= 0) l.push('workspace'); if (f.indexOf('push') >= 0) l.push('push'); if (f.indexOf('desktop') >= 0) l.push('desktop'); if (f.indexOf('email') >= 0) l.push('email'); if (f.indexOf('sms') >= 0) l.push('sms'); return l }
  const pick = (v: string) => { if (v === 'new') { setUseTpl(false); if (c.tplId) m.clearTemplate() } else setUseTpl(true) }
  return (
    // the template field sits right after its radio and stays disabled until "Use template" is picked
    <div className="flex flex-wrap items-center gap-x-3 gap-y-2">
      <RadioGroup value={useTpl ? 'tpl' : 'new'} onValueChange={pick} aria-label={L('Start from', '內容來源')} className="flex flex-wrap gap-x-6 gap-y-2">
        <RadioGroupItem value="new" label={L('New', '新訊息')} />
        <RadioGroupItem value="tpl" label={L('Use template', '使用模板')} />
      </RadioGroup>
      <div className="w-80 max-w-full">
        <Select id="f-tpl" searchable disabled={!useTpl} aria-label={L('Template', '模板')} placeholder={L('Choose a template', '選擇模板')} emptyText={L('No matching templates', '找不到符合的模板')}
          value={c.tplId || ''} onChange={v => { const t = list.find(x => x.id === v); if (t) m.askTemplate(t) }}
          options={list.map(t => ({ value: t.id, label: t.name, description: chsOf(t).map(k => CHN[k].short).join(' · ') }))} />
      </div>
    </div>
  )
}

function Step2({ m, e }: { m: SendCtl; e: Errs }) {
  const c = m.s.c, tried = c.tried || {}, hasN = hasNotif(c), lim = LIM.push, tpl = c.tplId ? m.tplById(c.tplId) : null
  const show = (k: keyof Errs, v: string, n: number) => (e[k] && (tried[2] || (v && v.length > n))) ? e[k]! : ''
  const eSender = e.sender && (tried[2] || !SENDER_RE.test(c.sender) || c.sender.length > LIM.sender) ? e.sender : '', eContent = show('content', c.content, lim), eSms = show('sms', c.smsText, smsMax(c.smsText)), eTitle = show('title', c.title, LIM.title)
  const edSender = e.dsender && (tried[2] || !SENDER_RE.test(c.dSender) || c.dSender.length > LIM.sender) ? e.dsender : '', edTitle = show('dtitle', c.dTitle, LIM.dTitle), edContent = show('dcontent', c.dContent, LIM.desktop)
  const noNotif = tpl && hasN && !tplHasNotif(tpl) ? <Banner tone="neutral">{L('This template has no notification text.', '這個模板沒有通知內容。')}</Banner> : null
  return (
    <Section title={c.only ? L('Edit content', '編輯內容') : L('Message details', '訊息詳情')} sub={c.only ? L('Changes apply to ' + CHN[c.only].name + ' only. ' + (WS_ADD ? 'Recipients' : 'Audiences') + ' and other channels stay the same.', '只會改到 ' + CHN[c.only].name + '，收件人和其他通道不變。') : (WS_ADD ? L('Compose the message title and body to be sent to your recipients.', '撰寫要傳送給收件人的訊息標題和內容。') : L('Compose the message title and body to be sent to your audience.', '撰寫要傳送給收件人的訊息標題和內容。'))}>
      <div className="flex flex-col gap-[calc(var(--layout-space-loose)*2)]">
        {c.only ? null : <TplChoice m={m} />}
        {/* tNotice first, as in step 1 (study, 2026-11-24) */}
        {wsOn(c) ? <WorkspaceBlock m={m} e={e} show={show} /> : null}
        {/* its top banner and modal, each with its own text, like SMS fallback under Mobile notifications (2026-12-04) */}
        {wsOn(c) && c.wsApp ? <WsAppBlock m={m} e={e} show={show} /> : null}
        {wsOn(c) && c.wsBanner ? <WsBannerBlock m={m} show={show} /> : null}
        {wsOn(c) && wsModalOn(c) ? <WsModalBlock m={m} show={show} /> : null}
        {c.ch.push ? (
          <FormatBlock title={CHN.push.name} icon={CHN.push.icon}>
            {noNotif}
            <FormField id="f-sender" label={L('Sender', '寄件人')} required count={c.sender.length + ' / ' + LIM.sender} over={c.sender.length > LIM.sender} hint={<><span className="font-medium text-foreground">{L('English only.', '只能輸入英文。')}</span>{L(' Recipients see this name as the notification source in the Mobile notifications app (PNS).', '收件人會在 Mobile notifications App（PNS）看到這個名稱作為通知來源。')}</>} error={eSender}>
              <Input id="f-sender" value={c.sender} error={!!eSender} onChange={ev => m.setC({ sender: ev.target.value })} placeholder={L('e.g. ESH Emergency', '例如：ESH Emergency')} />
            </FormField>
            {/* its own title (PM, 2026-11-18): 30 characters, full- or half-width alike */}
            <FormField id="f-title" label={L('Title', '標題')} required count={c.title.length + ' / ' + LIM.title} over={c.title.length > LIM.title} error={eTitle}>
              <Input id="f-title" value={c.title} error={!!eTitle} onChange={ev => m.setC({ title: ev.target.value })} />
            </FormField>
            <FormField id="f-content" label={L('Content', '內容')} required count={fmtN(c.content.length) + ' / ' + lim} over={c.content.length > lim} error={eContent}>
              <Textarea id="f-content" rows={4} value={c.content} error={!!eContent} onChange={ev => m.setC({ content: ev.target.value })} />
            </FormField>
          </FormatBlock>
        ) : null}
        {smsOn(c) ? (
          <FormatBlock title="SMS" icon={CHN.sms.icon} desc={L('Sent as a backup via SMS only if the push notification can’t be sent.', '只有推播未送出時，才會用 SMS 補送。')}>
            {/* 534 half-width characters, 267 as soon as any character is full-width */}
            <FormField id="f-sms" label={L('SMS content', 'SMS 內容')} required count={c.smsText.length + ' / ' + smsMax(c.smsText)} over={c.smsText.length > smsMax(c.smsText)} hint={L('Up to 534 half-width characters, or 267 if any character is full-width.', '半形最多 534 字；只要有任一個全形字元，最多 267 字。')} error={eSms}>
              <Textarea id="f-sms" rows={2} value={c.smsText} error={!!eSms} onChange={ev => m.setC({ smsText: ev.target.value })} />
            </FormField>
          </FormatBlock>
        ) : null}
        {c.ch.desktop && !WS_REPLACE ? (
          <FormatBlock title={CHN.desktop.name} icon={CHN.desktop.icon}>
            {c.ch.push ? null : noNotif}
            <FormField id="f-dsender" label={L('Sender (Optional)', '寄件人（選填）')} count={c.dSender.length + ' / ' + LIM.sender} over={c.dSender.length > LIM.sender} error={edSender}>
              <Input id="f-dsender" value={c.dSender} error={!!edSender} onChange={ev => m.setC({ dSender: ev.target.value })} />
            </FormField>
            <FormField id="f-dtitle" label={L('Title', '標題')} required count={c.dTitle.length + ' / ' + LIM.dTitle} over={c.dTitle.length > LIM.dTitle} error={edTitle}>
              <Input id="f-dtitle" value={c.dTitle} error={!!edTitle} onChange={ev => m.setC({ dTitle: ev.target.value })} />
            </FormField>
            <FormField id="f-dcontent" label={L('Content', '內容')} required count={fmtN(c.dContent.length) + ' / ' + LIM.desktop} over={c.dContent.length > LIM.desktop} hint={L('Supports Chinese, English, and numbers only.', '僅支援中文、英文、數字。')} error={edContent}>
              <Textarea id="f-dcontent" rows={3} value={c.dContent} error={!!edContent} onChange={ev => m.setC({ dContent: ev.target.value })} />
            </FormField>
          </FormatBlock>
        ) : null}
        {c.ch.email ? <EmailBlock m={m} e={e} show={show} /> : null}
      </div>
    </Section>
  )
}

// tNotice (study, 2026-11-24): a title and formatted content, read in tNotice like a page, so no sender and no short limits
function WorkspaceBlock({ m, e, show }: { m: SendCtl; e: Errs; show: (k: keyof Errs, v: string, n: number) => string }) {
  const c = m.s.c, tried2 = !!(c.tried || {})[2], k: Channel = WS_REPLACE ? 'desktop' : 'workspace'
  const eTitle = show('wtitle', c.wTitle, LIM.wTitle), eBody = e.wbody && tried2 ? e.wbody : ''
  return (
    <FormatBlock title={CHN[k].name} icon={CHN[k].icon}>
      <FormField id="f-wtitle" label={L('Title', '標題')} required count={c.wTitle.length + ' / ' + LIM.wTitle} over={c.wTitle.length > LIM.wTitle} error={eTitle}>
        <Input id="f-wtitle" value={c.wTitle} error={!!eTitle} onChange={ev => m.setC({ wTitle: ev.target.value })} />
      </FormField>
      <FormField id="f-wbody" label={L('Content', '內容')} required hint={L('Supports links, lists, tables, and pictures.', '支援連結、清單、表格、圖片。')} error={eBody}>
        <RichText id="f-wbody" rich seedKey={'ws-' + c.htmlKey} html={c.wHtml} label={L('Content', '內容')} error={!!eBody} onInput={(h, t) => m.setC({ wHtml: h, wText: t.trim() ? t : '' })} />
      </FormField>
    </FormatBlock>
  )
}

// a one-line field with its count, required (the banner's and modal's fields)
function WsField({ m, id, label, k, v, lim, err, hint, area }: { m: SendCtl; id: string; label: string; k: keyof Compose; v: string; lim: number; err: string; hint?: string; area?: boolean }) {
  return (
    <FormField id={id} label={label} required count={v.length + ' / ' + lim} over={v.length > lim} hint={hint} error={err}>
      {area ? <Textarea id={id} rows={3} value={v} error={!!err} onChange={ev => m.setC({ [k]: ev.target.value } as Partial<Compose>)} />
        : <Input id={id} value={v} error={!!err} onChange={ev => m.setC({ [k]: ev.target.value } as Partial<Compose>)} />}
    </FormField>
  )
}
// the in-app notice (2026-12-04): which apps show it (all of them, or the ones picked) and its own short text
function WsAppBlock({ m, e, show }: { m: SendCtl; e: Errs; show: (k: keyof Errs, v: string, n: number) => string }) {
  const c = m.s.c, tried2 = !!(c.tried || {})[2], eApps = e.waapps && tried2 ? e.waapps : ''
  return (
    <FormatBlock title={L('In-app notice', 'AP 內嵌公告')} icon={LayoutPanelTop} desc={L('Shown inside the apps you pick. Its View details button, always there, opens the full announcement.', '顯示在你指定的 AP 裡。固定會有「View details」按鈕，點擊後開啟完整公告。')}>
      <FormField id="f-waapps" label={L('Apps', '顯示的 AP')} required error={eApps}>
        <Combobox aria-label={L('Apps', '顯示的 AP')} searchable unrestricted unrestrictedLabel={L('All apps', '所有 AP')} unrestrictedValue={WS_ALL_APPS}
          options={WS_APPS.map(a => ({ value: a, label: a }))} value={c.waApps} error={!!eApps} placeholder={L('Pick apps', '選擇 AP')}
          onChange={v => m.setC({ waApps: v.indexOf(WS_ALL_APPS) >= 0 && v[v.length - 1] === WS_ALL_APPS ? [WS_ALL_APPS] : v.filter(x => x !== WS_ALL_APPS) })} />
      </FormField>
      <WsField m={m} id="f-watext" label={L('Notice text', '公告文字')} k="waText" v={c.waText} lim={LIM.waText} err={show('watext', c.waText, LIM.waText)} />
    </FormatBlock>
  )
}
function WsBannerBlock({ m, show }: { m: SendCtl; show: (k: keyof Errs, v: string, n: number) => string }) {
  const c = m.s.c
  return (
    <FormatBlock title={L('Global top banner', '全域置頂橫幅')} icon={PanelTop} desc={L('Pinned across the top of every tWorkspace page. Its View details button, always there, opens the full announcement.', '置頂在 tWorkspace 每個頁面的最上方。固定會有「View details」按鈕，點擊後開啟完整公告。')}>
      <WsField m={m} id="f-wbtext" label={L('Banner text', '橫幅文字')} k="wbText" v={c.wbText} lim={LIM.wbText} err={show('wbtext', c.wbText, LIM.wbText)} />
    </FormatBlock>
  )
}
function WsModalBlock({ m, show }: { m: SendCtl; show: (k: keyof Errs, v: string, n: number) => string }) {
  const c = m.s.c
  return (
    <FormatBlock title={L('Modal', '彈出視窗')} icon={AppWindow} desc={L('Opens when people open tWorkspace, until they acknowledge it.', '使用者開啟 tWorkspace 時彈出，直到按下確認。')}>
      <WsField m={m} id="f-wmtitle" label={L('Title', '標題')} k="wmTitle" v={c.wmTitle} lim={LIM.wmTitle} err={show('wmtitle', c.wmTitle, LIM.wmTitle)} />
      {/* short formatted content: links and lists (2026-12-04); the Acknowledge button is always there, so it isn't written */}
      <FormField id="f-wmbody" label={L('Content', '內容')} required count={c.wmText.trim().length + ' / ' + LIM.wmContent} over={c.wmText.trim().length > LIM.wmContent} hint={L('Supports links and lists. The Acknowledge button is always there.', '支援連結和清單。「Acknowledge」按鈕固定會有。')} error={show('wmcontent', c.wmText, LIM.wmContent)}>
        <RichText id="f-wmbody" mini seedKey={'wm-' + c.htmlKey} html={c.wmHtml} label={L('Content', '內容')} error={!!show('wmcontent', c.wmText, LIM.wmContent)} onInput={(h, t) => m.setC({ wmHtml: h, wmText: t.trim() ? t : '' })} />
      </FormField>
    </FormatBlock>
  )
}

function EmailBlock({ m, e, show }: { m: SendCtl; e: Errs; show: (k: keyof Errs, v: string, n: number) => string }) {
  const c = m.s.c
  const tried2 = !!(c.tried || {})[2]
  const eSub = show('subject', c.subject, LIM.subject), bodyN = c.bodyText.trim().length, eBody = e.body && (tried2 || emailTooBig(c)) ? e.body : ''
  return (
    <FormatBlock title="Email" icon={CHN.email.icon}>
      <FormField id="f-subject" label={L('Subject', '主旨')} required count={c.subject.length + ' / ' + LIM.subject} over={c.subject.length > LIM.subject} error={eSub}>
        <Input id="f-subject" value={c.subject} error={!!eSub} onChange={ev => m.setC({ subject: ev.target.value })} />
      </FormField>
      <FormField id="f-body" label={L('Content', '內容')} required hint={L('Supports text, tables, and images.', '支援文字、表格、圖片。')} error={eBody}>
        <RichText id="f-body" seedKey={'rte-' + c.htmlKey} html={c.html} label={L('Content', '內容')} error={!!eBody} onInput={(h, t) => m.onEmailInput(h, t)} />
      </FormField>
    </FormatBlock>
  )
}

// ---------- step 3 ----------
function RvRow({ icon, k, v, q, warn, edit }: { icon: typeof Mail; k: string; v: string; q?: string; warn?: boolean; edit?: () => void }) {
  return (
    <div className="flex items-start gap-3 px-3 py-3">
      <IconBox icon={icon} tone={warn ? 'warn' : 'neutral'} />
      <span className="flex min-w-0 flex-1 flex-col gap-0.5">
        <span className="text-body font-medium">{k}</span>
        <span className={cn('text-body', warn ? 'text-warning-text' : 'text-fg-secondary')}>{v}</span>
        {q ? <span className="mt-1 border-l-2 border-divider pl-2 text-caption text-fg-secondary">{q}</span> : null}
      </span>
      {edit ? <Button size="sm" variant="text" onClick={edit}>{L('Edit', '修改')}</Button> : null}
    </div>
  )
}

// what each audience will see, on a close-to-real device, one channel at a time
function Preview({ c, counts }: { c: Compose; counts: Partial<Record<PreviewChannel, number>> }) {
  // tNotice first (study): its own preview, also in Desktop notifications' slot in ?ch=replace
  const chs = ([...(wsOn(c) ? ['workspace'] : []), ...(wsOn(c) && c.wsApp ? ['wsapp'] : []), ...(wsOn(c) && c.wsBanner ? ['wsbanner'] : []), ...(wsOn(c) && wsModalOn(c) ? ['wsmodal'] : []), 'push', ...(WS_REPLACE ? [] : ['desktop']), 'sms', 'email'] as PreviewChannel[]).filter(k => k === 'workspace' || k === 'wsapp' || k === 'wsbanner' || k === 'wsmodal' || c.ch[k as Channel])
  const [cur, setCur] = React.useState<PreviewChannel>(chs[0])
  const k = chs.indexOf(cur) >= 0 ? cur : chs[0]
  if (!k) return null
  const d = k === 'desktop', msg = { sender: (d ? c.dSender : c.sender).trim(), title: d ? c.dTitle.trim() : c.title.trim(), content: (d ? c.dContent : c.content).trim(), smsText: c.smsText.trim(), subject: c.subject.trim(), html: cleanHtml(c.html), wTitle: c.wTitle.trim(), wHtml: cleanHtml(c.wHtml), a: { apps: c.waApps, text: c.waText.trim() }, b: { text: c.wbText.trim() }, m: { title: c.wmTitle.trim(), html: cleanHtml(c.wmHtml) }, prio: wsOn(c) ? c.wsPrio : 'general' as WsPrio }
  const nameOf = (x: PreviewChannel) => x === 'sms' ? 'SMS' : x === 'wsapp' ? L('In-app notice', 'AP 內嵌公告') : x === 'wsbanner' ? L('Global top banner', '全域置頂橫幅') : x === 'wsmodal' ? L('Modal', '彈出視窗') : x === 'workspace' ? CHN[WS_REPLACE ? 'desktop' : 'workspace'].name : CHN[x].name
  return (
    <div className="flex flex-col gap-[var(--layout-space-tight)] rounded-md border border-divider p-[var(--layout-space-tight)]">
      <div className="flex flex-wrap items-center justify-end gap-2">
        {chs.length > 1 ? (
          <SegmentedControl size="sm" value={k} onValueChange={v => v && setCur(v as PreviewChannel)} aria-label={L('Preview channel', '預覽通道')}>
            {chs.map(x => <SegmentedControlItem key={x} value={x}>{nameOf(x)}</SegmentedControlItem>)}
          </SegmentedControl>
        ) : <span className="text-body text-fg-secondary">{nameOf(k)}</span>}
      </div>
      <div className="rounded-md bg-neutral-1 p-[var(--layout-space-loose)]"><ChannelPreview ch={k} msg={msg} zh={L('en', 'zh') === 'zh'} /></div>
    </div>
  )
}

function Step3({ m, e }: { m: SendCtl; e: Errs }) {
  const c = m.s.c, tried = c.tried || {}, rc = m.reach(), ap = approval(c), mode = effEmailMode(c)
  const schedD = fromIso(c.schedAt), nowD = new Date(), schedErr = (e.sched && (tried[3] || c.schedAt)) ? e.sched : ''
  const rows: React.ReactNode[] = []
  // the audience of each channel sits with its preview
  const counts: Partial<Record<PreviewChannel, number>> = { push: rc.push, sms: rc.smsable + rc.extP, desktop: rc.desktop, email: rc.email, workspace: rc.workspace }
  const tomorrow9 = toIso(new Date(nowD.getFullYear(), nowD.getMonth(), nowD.getDate() + 1, 9, 0))
  const opts = [
    ['now', Zap, L('Send now', '立即傳送'), undefined],
    ['schedule', CalendarClock, L('Scheduled send', '排程傳送'), L('Up to 3 months ahead', '3 個月內任一時間')],
  ] as const
  return (
    <>
      <p className="text-body text-fg-secondary">{L('Choose when to send and review all settings before submission.', '選擇傳送時間，並在送出前確認所有設定。')}</p>
      <Section title={L('Schedule', '排程')} sub={L('Taipei time (GMT+8)', '台北時間（GMT+8）')}>
        <div className="flex flex-col gap-[var(--layout-space-tight)]">
          <RadioGroup value={c.sendMode} onValueChange={v => v === 'now' ? m.setC({ sendMode: 'now' }) : m.setC({ sendMode: 'schedule', schedAt: c.schedAt || tomorrow9 })} className="grid gap-[var(--layout-space-tight)] md:grid-cols-2">
            {opts.map(x => (
              <label key={x[0]} className={cn('flex cursor-pointer rounded-lg border p-[var(--layout-space-tight)]', c.sendMode === x[0] ? 'border-primary bg-primary-subtle/40' : 'border-border hover:border-border-hover')}>
                <RadioGroupItem value={x[0]} icon={x[1]} label={x[2]} description={x[3]} />
              </label>
            ))}
          </RadioGroup>
          {/* needs approval (SMS fallback not urgent, or outside contacts): Send now waits for it. One small yellow line
              under the options, like the step's other notes (2026-11-19; was an info Alert, too big) */}
          {c.sendMode === 'now' && ap.need ? (
            <p className="flex items-center gap-1 text-body text-warning-text"><Clock className="size-4 shrink-0" aria-hidden />{L('Not sent right away: it goes out once ' + ap.who.join(' and ') + ' approves it.', '不會立即傳送：' + ap.who.join('與') + '核准後才會送出。')}</p>
          ) : null}
          {c.sendMode === 'schedule' ? (
            <FormField id="f-sched" label={L('Date and time', '日期和時間')} hint={schedD && !e.sched ? L('Sends ', '將於 ') + niceDT(schedD) + L(ap.need ? ' if approved by then' : '', ap.need ? ' 傳送（需先核准）' : ' 傳送') : undefined} error={schedErr} className="max-w-sm">
              <DatePicker id="f-sched" showTime typeable locale={L('en-US', 'zh-TW')} value={c.schedAt || null} error={!!schedErr} onChange={v => m.setC({ schedAt: v })} placeholder="YYYY/MM/DD HH:MM" />
            </FormField>
          ) : null}
        </div>
      </Section>
      <Section title={L('Preview', '預覽')} sub={L('For reference only. Actual appearance may vary depending on recipient’s device and settings.', '僅供參考。實際呈現會因收件人的裝置與設定而不同。')}>
        <Preview c={c} counts={counts} />
      </Section>
    </>
  )
}

// ---------- footer and result ----------
function FootBar({ m }: { m: SendCtl }) {
  const c = m.s.c, ap = approval(c)
  // one label whatever the send time or approval: the review step already says what happens next
  const primary = L('Create message', '建立訊息')
  return (
    <div className="sticky bottom-0 z-10 border-t border-divider bg-surface">
      <div className="mx-auto flex w-full max-w-[1120px] flex-wrap items-center gap-2 px-[var(--layout-space-loose)] py-[var(--layout-space-tight)]">
        {/* left: leave or go back (Cancel, Back); right: what this step can do, and the way forward (2026-11-18).
            Every button has an icon except Cancel (2026-11-18) */}
        <div className="flex flex-wrap gap-2">
          <Button variant="tertiary" onClick={() => m.goList()}>{L('Cancel', '取消')}</Button>
          {!c.only && c.step > 1 ? <Button variant="tertiary" startIcon={ArrowLeft} onClick={() => m.goStep(c.step - 1)}>{L('Back', '上一步')}</Button> : null}
        </div>
        <div className="ml-auto flex flex-wrap gap-2">
          {c.only ? <Button variant="primary" startIcon={Save} onClick={() => m.saveContent()}>{L('Save', '儲存')}</Button> : <>
            {/* this step's own action, secondary, next to the primary one */}
            {c.step === 1 ? <Button variant="secondary" startIcon={UsersRound} disabled={!c.receivers.length} onClick={() => m.set({ sg: { name: '', desc: '', tried: false } })}>{(WS_ADD ? L('Save as recipient list', '存成收件人清單') : L('Save as group', '存成群組'))}</Button> : null}
            {c.step === 2 ? <Button variant="secondary" startIcon={FileText} onClick={() => m.openSaveTpl()}>{L('Save as template', '存成模板')}</Button> : null}
            {c.step === 3 ? <Button variant="secondary" startIcon={FlaskConical} onClick={() => m.sendTest()}>{L('Send me a test', '寄測試給我')}</Button> : null}
            {c.step < 3
              ? <Button variant="primary" endIcon={ArrowRight} onClick={() => m.goStep(c.step + 1)}>{L('Next', '下一步')}</Button>
              : <Button variant="primary" startIcon={Send} onClick={() => m.submit()}>{primary}</Button>}
          </>}
        </div>
      </div>
    </div>
  )
}

function ResultView({ m }: { m: SendCtl }) {
  const r = m.s.c.result!, ap = r.ap, both = ap.mgr && ap.icsd
  const rows = [
    { k: L('Request ID', '申請編號'), v: r.reqId },
    { k: L('Approver', '審核人'), v: both ? SUPERVISOR + L(', then the SMS reviewer', '，再由 SMS 審核人員') : ap.icsd ? L('SMS reviewer', 'SMS 審核人員') : SUPERVISOR },
    { k: L('Channels', '通道'), v: r.chs.map(k => CHN[k].name).join(L(', ', '、')) },
    { k: L('Submitted', '送出時間'), v: r.when },
    { k: L('Sends', '傳送時間'), v: r.sends },
    { k: (WS_ADD ? L('Recipients', '收件人') : L('Audience', '收件人')), v: fmtN(r.total) },
  ]
  const text = both ? L('Your supervisor reviews it first, then the SMS reviewer. We’ll notify you at each step.', '先由主管審核，再由 SMS 審核人員審核，每一步都會通知你。')
    : ap.icsd ? L('The SMS reviewer will review it. We’ll notify you when it’s approved.', 'SMS 審核人員審核後會通知你。')
    : L('Your supervisor will review it. We’ll notify you when it’s approved.', '主管審核後會通知你。')
  return (
    <div className="mx-auto flex w-full max-w-[640px] flex-col items-center gap-[var(--layout-space-loose)] p-[var(--layout-space-loose)] pt-12 text-center">
      <span className="inline-flex size-12 items-center justify-center rounded-full bg-warning-subtle text-warning-text"><ShieldCheck className="size-6" aria-hidden /></span>
      <h2 className="text-h3">{L('Sent for approval', '已送出審核')}</h2>
      <p className="text-body text-fg-secondary">{text}</p>
      <div className="w-full text-left"><KV rows={rows} /></div>
      <div className="flex gap-2">
        <Button variant="tertiary" onClick={() => m.startCompose('new')}>{L('New message', '再發一則')}</Button>
        <Button variant="primary" onClick={() => m.toList()}>{L('Back to messages', '回到訊息列表')}</Button>
      </div>
    </div>
  )
}
