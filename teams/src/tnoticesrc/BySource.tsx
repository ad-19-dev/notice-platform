// tNotice, grouped by source (design proposal, 2026-12-03; second pass the same day, following the proposal's mock-up).
// A separate prototype; tNotice itself (src/tnotice/) is unchanged.
//   left:  All / Unread tabs (Unread with a count), search with Mark all as read beside it, a Pinned area (ESH Emergency)
//          and the other sources under Notices. Each source: name, APP tag for app integrations (tKMS, tTask, eHR),
//          the latest notice's time, its title, then "n notices" and the unread count.
//   right: the source's name with who runs it and how many notices / unread, Mark all as read at the top right; urgent
//          notices pinned on top (red card, solid Urgent tag), then the rest grouped by date, each a card with title,
//          time, an AI summary line (sparkles icon) and, while unread, a blue edge and dot. A card opens in place to show
//          the full content and is then read.
// Under 768px one panel at a time.
import * as React from 'react'
import {
  Avatar, Badge, Button, Empty, Input, ResizeHandle, Tabs, TabsList, TabsTrigger, Tag, Toaster, Tooltip, TooltipContent, TooltipTrigger, cn, toast,
  useIsNarrowViewport,
} from '@qijenchen/design-system'
import { ArrowLeft, CheckCheck, MailOpen, Pin, Search, SearchX, Sparkles, type LucideIcon } from 'lucide-react'
import '../components/richtext.css'
import { NOTICES, SOURCES, TODAY, YESTERDAY, srcById, type Notice, type Source } from './data'

type Show = 'all' | 'unread'
const say = (title: string) => toast({ variant: 'success', title })
const MON = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']
const day = (at: string) => at.slice(0, 10)
const dateOf = (at: string) => { const [y, m, d] = day(at).split('/').map(Number); return new Date(y, m - 1, d) }
const daysAgo = (at: string) => Math.round((dateOf(TODAY).getTime() - dateOf(at).getTime()) / 864e5)
// on a source: the time today, "Yesterday", then the date
const srcWhen = (at: string) => day(at) === TODAY ? at.slice(11) : day(at) === YESTERDAY ? 'Yesterday' : MON[+at.slice(5, 7) - 1] + ' ' + +at.slice(8, 10)
// on a notice card: the time today, otherwise 11/21
const cardWhen = (at: string) => day(at) === TODAY ? at.slice(11) : +at.slice(5, 7) + '/' + +at.slice(8, 10)
function bucket(at: string) {
  if (day(at) === TODAY) return 'Today'
  if (day(at) === YESTERDAY) return 'Yesterday'
  if (daysAgo(at) < 7) return 'Earlier this week'
  if (at.slice(0, 7) === TODAY.slice(0, 7)) return 'Earlier this month'
  return MON[+at.slice(5, 7) - 1] + ' ' + at.slice(0, 4)
}
const plural = (n: number, w: string) => n + ' ' + w + (n === 1 ? '' : 's')

// decorative: the name is always written next to it
const SrcAvatar = ({ s, size = 32 }: { s: Source; size?: number }) => <Avatar size={size} shape="square" alt={s.name} color={s.color} aria-hidden />
const AppTag = () => <Tag size="sm" color="blue" className="shrink-0">APP</Tag>

// tertiary: outlined (Mark all as read, 2026-12-03); otherwise a plain text button (Back)
function IconBtn({ icon, label, onClick, disabled, tertiary }: { icon: LucideIcon; label: string; onClick?: () => void; disabled?: boolean; tertiary?: boolean }) {
  return (
    <Tooltip>
      <TooltipTrigger asChild><Button variant={tertiary ? 'tertiary' : 'text'} size="sm" iconOnly startIcon={icon} aria-label={label} disabled={disabled} onClick={onClick} /></TooltipTrigger>
      <TooltipContent>{label}</TooltipContent>
    </Tooltip>
  )
}

export default function BySource() {
  const [list, setList] = React.useState<Notice[]>(NOTICES)
  const [show, setShow] = React.useState<Show>('all')
  const [srcId, setSrcId] = React.useState<string | null>('tm3')
  const [q, setQ] = React.useState('')
  const [width, setWidth] = React.useState(380)
  const narrow = useIsNarrowViewport()
  const [phoneOpen, setPhoneOpen] = React.useState(false)

  const t = q.trim().toLowerCase()
  const notesOf = (id: string) => list.filter(n => n.src === id).sort((a, b) => b.at.localeCompare(a.at))
  const unreadAll = list.filter(n => !n.read).length
  // sources by their latest notice; Unread keeps the sources with something unread (and the one that's open);
  // search matches a source's name or any of its notice titles
  const rows = SOURCES
    .map(s => ({ s, notes: notesOf(s.id) }))
    .filter(x => x.notes.length && (show === 'all' || x.s.id === srcId || x.notes.some(n => !n.read)))
    .filter(x => !t || x.s.name.toLowerCase().indexOf(t) >= 0 || x.notes.some(n => n.title.toLowerCase().indexOf(t) >= 0))
    .sort((a, b) => b.notes[0].at.localeCompare(a.notes[0].at))
  const pinned = rows.filter(x => x.s.pinned), others = rows.filter(x => !x.s.pinned)
  const src = srcId ? srcById(srcId) : null

  const pick = (id: string) => { setSrcId(id); setPhoneOpen(true) }
  const read = (id: string) => setList(l => l.map(n => n.id === id ? { ...n, read: true } : n))
  const readSrc = (id: string) => { setList(l => l.map(n => n.src === id ? { ...n, read: true } : n)); say('All marked as read') }
  const readEverything = () => { setList(l => l.map(n => ({ ...n, read: true }))); say('All marked as read') }

  const left = (
    <section aria-label="Sources" className="flex h-full min-h-0 flex-col">
      <div className="shrink-0 px-[var(--layout-space-loose)] pt-2">
        <Tabs value={show} onValueChange={v => setShow(v as Show)}>
          <TabsList aria-label="Show">
            <TabsTrigger value="all">All</TabsTrigger>
            <TabsTrigger value="unread" badge={unreadAll ? <Badge count={unreadAll} variant="critical" /> : undefined}>Unread</TabsTrigger>
          </TabsList>
        </Tabs>
      </div>
      <div className="flex shrink-0 items-center gap-2 px-[var(--layout-space-loose)] py-[var(--layout-space-tight)]">
        <Input size="sm" type="search" startIcon={Search} value={q} onChange={e => setQ(e.target.value)} placeholder="Search sources or notices" aria-label="Search sources or notices" className="min-w-0 flex-1" />
        <IconBtn tertiary icon={CheckCheck} label="Mark all as read" disabled={!unreadAll} onClick={readEverything} />
      </div>
      <div className="min-h-0 flex-1 overflow-y-auto pb-[var(--layout-space-loose)]">
        {rows.length ? (
          <>
            {pinned.length ? (
              <>
                <GroupLabel icon={Pin}>Pinned</GroupLabel>
                <SourceList rows={pinned} cur={srcId} onPick={pick} />
              </>
            ) : null}
            {others.length ? (
              <>
                <GroupLabel>Notices</GroupLabel>
                <SourceList rows={others} cur={srcId} onPick={pick} />
              </>
            ) : null}
          </>
        ) : (
          <div className="p-[var(--layout-space-loose)] pt-12">
            {t ? <Empty icon={SearchX} title="No matching sources" description="Try another word." action={<Button variant="secondary" size="sm" onClick={() => setQ('')}>Clear search</Button>} />
              : <Empty icon={MailOpen} title="All caught up" description="You’ve read every notice." action={<Button variant="secondary" size="sm" onClick={() => setShow('all')}>Show all</Button>} />}
          </div>
        )}
      </div>
    </section>
  )

  const right = src
    ? <SourceNotices s={src} notes={notesOf(src.id)} onRead={read} onReadAll={() => readSrc(src.id)} narrow={narrow}
      lead={narrow ? <IconBtn icon={ArrowLeft} label="Back to sources" onClick={() => setPhoneOpen(false)} /> : null} />
    : <div className="flex h-full items-center justify-center p-[var(--layout-space-loose)]"><Empty icon={MailOpen} title="Pick a source" description="Its notices show here." /></div>

  return (
    <div className="flex h-dvh min-h-0 overflow-hidden bg-surface text-foreground">
      {narrow ? (
        <div className="h-full min-w-0 flex-1">{phoneOpen && src ? right : left}</div>
      ) : (
        <>
          <div id="tn-src" className="relative h-full shrink-0 border-r border-divider" style={{ width }}>
            {left}
            <div className="absolute inset-y-0 right-0">
              <ResizeHandle direction="horizontal" position="end" value={width} min={320} max={520} ariaLabel="Resize the source list" ariaControls="tn-src" showLine={false} onValueChange={setWidth} />
            </div>
          </div>
          <main className="h-full min-w-0 flex-1 bg-canvas">{right}</main>
        </>
      )}
      <Toaster position="bottom-center" {...({ offset: 48 } as object)} />
    </div>
  )
}

function GroupLabel({ icon: I, children }: { icon?: LucideIcon; children: React.ReactNode }) {
  return (
    <div role="presentation" className="flex items-center gap-1.5 px-[var(--layout-space-loose)] pb-1 pt-3 text-caption font-medium text-fg-secondary">
      {I ? <I className="size-3.5" aria-hidden /> : null}{children}
    </div>
  )
}

// one row per source: name (APP) and the latest time; the latest title; "n notices" and the unread count
function SourceList({ rows, cur, onPick }: { rows: { s: Source; notes: Notice[] }[]; cur: string | null; onPick: (id: string) => void }) {
  return (
    <ul className="flex flex-col">
      {rows.map(({ s, notes }) => {
        // an urgent notice stays the one shown, as it's pinned at the top of the source
        const latest = notes.find(n => n.urgent) || notes[0], unread = notes.filter(n => !n.read).length, on = s.id === cur
        return (
          <li key={s.id}>
            <button type="button" aria-current={on ? 'true' : undefined} onClick={() => onPick(s.id)}
              aria-label={s.name + (s.app ? ', app' : '') + ', ' + plural(notes.length, 'notice') + (unread ? ', ' + unread + ' unread' : '') + '. Latest: ' + latest.title}
              className={cn('flex w-full gap-3 px-[var(--layout-space-loose)] py-3 text-left outline-none hover:bg-neutral-hover focus-visible:focus-ring-inset', on && 'bg-neutral-selected hover:bg-neutral-selected')}>
              <SrcAvatar s={s} size={32} />
              <span className="flex min-w-0 flex-1 flex-col gap-0.5">
                <span className="flex items-center gap-1.5">
                  <span className={cn('min-w-0 flex-1 truncate text-body', unread ? 'font-semibold' : 'font-medium')}>{s.name}</span>
                  {s.app ? <AppTag /> : null}
                  <span className="shrink-0 text-caption tabular-nums text-fg-secondary">{srcWhen(latest.at)}</span>
                  {s.pinned ? <Pin className="size-3.5 shrink-0 text-fg-secondary" aria-hidden /> : null}
                </span>
                <span className={cn('truncate text-caption', unread ? 'text-foreground' : 'text-fg-secondary')}>{latest.title}</span>
                <span className="flex items-center gap-2 text-caption text-fg-secondary">
                  {plural(notes.length, 'notice')}
                  {unread ? <Badge count={unread} variant="critical" /> : null}
                </span>
              </span>
            </button>
          </li>
        )
      })}
    </ul>
  )
}

// the picked source's notices: urgent ones pinned on top, then the rest by date
function SourceNotices({ s, notes, onRead, onReadAll, lead, narrow }: { s: Source; notes: Notice[]; onRead: (id: string) => void; onReadAll: () => void; lead: React.ReactNode; narrow: boolean }) {
  const [open, setOpen] = React.useState<string | null>(null)
  React.useEffect(() => { setOpen(null) }, [s.id])
  const unread = notes.filter(n => !n.read).length
  const top = notes.filter(n => n.urgent), rest = notes.filter(n => !n.urgent)
  const card = (n: Notice) => <NoticeCard key={n.id} n={n} open={open === n.id} onToggle={() => { setOpen(open === n.id ? null : n.id); onRead(n.id) }} />
  let last = ''
  return (
    <section aria-label={s.name} className="flex h-full min-h-0 flex-col">
      {/* the source: name, who runs it, how many notices and unread; Mark all as read on the right */}
      <div className="flex shrink-0 items-center gap-3 border-b border-divider bg-surface px-[var(--layout-space-loose)] py-3">
        {lead}
        <SrcAvatar s={s} size={40} />
        <div className="flex min-w-0 flex-1 flex-col">
          <span className="flex min-w-0 items-center gap-1.5"><span className="truncate text-h5 font-bold">{s.name}</span>{s.app ? <AppTag /> : null}</span>
          <span className="truncate text-caption text-fg-secondary">{s.org} · {plural(notes.length, 'notice')} · {unread} unread</span>
        </div>
        {narrow
          ? <IconBtn tertiary icon={CheckCheck} label="Mark all as read" disabled={!unread} onClick={onReadAll} />
          : <Button variant="tertiary" size="sm" startIcon={CheckCheck} disabled={!unread} onClick={onReadAll}>Mark all as read</Button>}
      </div>
      <div className="min-h-0 flex-1 overflow-y-auto">
        <div className="mx-auto flex w-full max-w-[880px] flex-col gap-2 px-[var(--layout-space-loose)] pb-[var(--layout-space-bottom)] pt-[var(--layout-space-loose)]">
          {top.map(card)}
          {rest.map(n => {
            const b = bucket(n.at), head = b !== last ? (last = b) : null
            return (
              <React.Fragment key={n.id}>
                {head ? <div role="presentation" className="pb-1 pt-3 text-caption font-medium text-fg-secondary">{head}</div> : null}
                {card(n)}
              </React.Fragment>
            )
          })}
        </div>
      </div>
    </section>
  )
}

// a notice as a card: urgent ones red with a solid Urgent tag and a pin; unread ones with a blue dot (no coloured
// left edge: the DS doesn't use one, 2026-12-03);
// the summary line is an AI summary (sparkles). Opens in place to show the full content.
function NoticeCard({ n, open, onToggle }: { n: Notice; open: boolean; onToggle: () => void }) {
  return (
    <div className={cn('overflow-hidden rounded-lg border',
      n.urgent ? 'border-error/40 bg-error-subtle' : 'border-divider bg-surface')}>
      <button type="button" aria-expanded={open} onClick={onToggle} className="flex w-full flex-col gap-1.5 px-4 py-3 text-left outline-none hover:bg-neutral-hover/60 focus-visible:focus-ring-inset">
        <span className="flex items-start gap-2">
          <span className={cn('min-w-0 flex-1 text-body-lg', !n.read ? 'font-semibold' : 'font-medium')}>
            {n.urgent ? <Tag size="sm" color="red" solid className="mr-2 align-[2px]">Urgent</Tag> : null}
            {n.title}
          </span>
          <span className="flex shrink-0 items-center gap-1.5 pt-0.5 text-caption tabular-nums text-fg-secondary">
            {cardWhen(n.at)}
            {n.urgent ? <Pin className="size-3.5" aria-label="Pinned" /> : null}
            {!n.read ? <span aria-label="Unread" className="size-2 rounded-full bg-primary" /> : null}
          </span>
        </span>
        <span className="flex min-w-0 items-start gap-1.5 text-body text-fg-secondary">
          <Sparkles className="mt-[3px] size-4 shrink-0 text-primary" aria-label="AI summary" />
          <span className={open ? '' : 'line-clamp-1'}>{n.sum}</span>
        </span>
      </button>
      {open ? <div className="mail-html tn-rich border-t border-divider bg-surface px-4 pb-4 pt-3 text-body-lg leading-relaxed text-foreground" dangerouslySetInnerHTML={{ __html: n.html }} /> : null}
    </div>
  )
}
