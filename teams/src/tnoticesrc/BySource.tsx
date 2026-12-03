// tNotice, grouped by source (design proposal, 2026-12-03). A separate prototype; tNotice itself (src/tnotice/) is unchanged.
//   left:  tNotice and the panel toggle; search; a Pinned area (urgent sources, ESH Emergency) apart from the other
//          sources. Each source shows its latest notice's title and time and how many are unread; app integrations
//          (tKMS, tTask) carry an "APP" tag.
//   right: the picked source's notices (a list, not one notice): title and date, a red Urgent tag on urgent ones, a
//          one-line summary with an icon, a blue dot while unread, and Mark all as read at the top right. A notice
//          opens in place to show its full content (and is then read).
// Under 768px one panel at a time.
import * as React from 'react'
import {
  Avatar, Badge, Button, ChromeHeader, Empty, Input, ResizeHandle, Tag, Toaster, Tooltip, TooltipContent, TooltipTrigger, cn, toast,
  useIsNarrowViewport,
} from '@qijenchen/design-system'
import {
  AlertTriangle, ArrowLeft, CalendarDays, CheckCheck, ChevronDown, FileText, Gift, Info, ListChecks, MailOpen, PanelLeft, Pin, Search, SearchX,
  Sparkles, Wrench, type LucideIcon,
} from 'lucide-react'
import '../components/richtext.css'
import { NOTICES, SOURCES, TODAY, YESTERDAY, srcById, type Kind, type Notice, type Source } from './data'

const say = (title: string) => toast({ variant: 'success', title })
const MON = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']
const day = (at: string) => at.slice(0, 10)
// on a source: the time today, "Yesterday", then the date
const shortWhen = (at: string) => day(at) === TODAY ? at.slice(11) : day(at) === YESTERDAY ? 'Yesterday' : MON[+at.slice(5, 7) - 1] + ' ' + +at.slice(8, 10)
const KIND_ICON: Record<Kind, LucideIcon> = { alert: AlertTriangle, event: CalendarDays, info: Info, update: Sparkles, maintenance: Wrench, task: ListChecks, doc: FileText, benefit: Gift }

function SrcAvatar({ s, size = 32 }: { s: Source; size?: number }) {
  // decorative: the name is always written next to it
  return <Avatar size={size} shape="square" alt={s.name} color={s.color} aria-hidden />
}
// an app integration's tag beside its name
const AppTag = () => <Tag size="sm" color="neutral" className="shrink-0">APP</Tag>

function IconBtn({ icon, label, onClick }: { icon: LucideIcon; label: string; onClick?: () => void }) {
  return (
    <Tooltip>
      <TooltipTrigger asChild><Button variant="tertiary" size="sm" iconOnly startIcon={icon} aria-label={label} onClick={onClick} /></TooltipTrigger>
      <TooltipContent>{label}</TooltipContent>
    </Tooltip>
  )
}

export default function BySource() {
  const [list, setList] = React.useState<Notice[]>(NOTICES)
  const [srcId, setSrcId] = React.useState<string | null>('tm3')
  const [q, setQ] = React.useState('')
  const [width, setWidth] = React.useState(360)
  const [folded, setFolded] = React.useState(false)
  const narrow = useIsNarrowViewport()
  // on a phone the list shows first
  const [phoneOpen, setPhoneOpen] = React.useState(false)

  const t = q.trim().toLowerCase()
  const notesOf = (id: string) => list.filter(n => n.src === id).sort((a, b) => b.at.localeCompare(a.at))
  // sources by their latest notice; search matches a source's name or any of its notice titles
  const rows = SOURCES
    .map(s => ({ s, notes: notesOf(s.id) }))
    .filter(x => x.notes.length && (!t || x.s.name.toLowerCase().indexOf(t) >= 0 || x.notes.some(n => n.title.toLowerCase().indexOf(t) >= 0)))
    .sort((a, b) => b.notes[0].at.localeCompare(a.notes[0].at))
  const pinned = rows.filter(x => x.s.pinned), others = rows.filter(x => !x.s.pinned)
  const src = srcId ? srcById(srcId) : null

  const pick = (id: string) => { setSrcId(id); setPhoneOpen(true) }
  const read = (id: string) => setList(l => l.map(n => n.id === id ? { ...n, read: true } : n))
  const readAll = (id: string) => { setList(l => l.map(n => n.src === id ? { ...n, read: true } : n)); say('All marked as read') }

  const toggle = <IconBtn icon={PanelLeft} label={folded ? 'Show sources' : 'Hide sources'} onClick={() => setFolded(f => !f)} />

  const left = (
    <section aria-label="Sources" className="flex h-full min-h-0 flex-col">
      <ChromeHeader className="bg-surface">
        <span className="min-w-0 flex-1 truncate text-body-lg font-bold">tNotice</span>
        {narrow ? null : toggle}
      </ChromeHeader>
      <div className="shrink-0 px-[var(--layout-space-loose)] py-[var(--layout-space-tight)]">
        <Input size="sm" type="search" startIcon={Search} value={q} onChange={e => setQ(e.target.value)} placeholder="Search sources and notices" aria-label="Search sources and notices" />
      </div>
      <div className="min-h-0 flex-1 overflow-y-auto border-t border-divider pb-[var(--layout-space-loose)]">
        {rows.length ? (
          <>
            {pinned.length ? (
              // Pinned: urgent sources stay on top, on a light red band so they read apart from the rest
              <div className="border-b border-divider bg-error-subtle/40">
                <GroupLabel icon={Pin}>Pinned</GroupLabel>
                <SourceList rows={pinned} cur={srcId} onPick={pick} />
              </div>
            ) : null}
            {others.length ? (
              <>
                <GroupLabel>Sources</GroupLabel>
                <SourceList rows={others} cur={srcId} onPick={pick} />
              </>
            ) : null}
          </>
        ) : (
          <div className="p-[var(--layout-space-loose)] pt-12"><Empty icon={SearchX} title="No matching sources" description="Try another word." action={<Button variant="secondary" size="sm" onClick={() => setQ('')}>Clear search</Button>} /></div>
        )}
      </div>
    </section>
  )

  const right = src
    ? <SourceNotices narrow={narrow} s={src} notes={notesOf(src.id)} onRead={read} onReadAll={() => readAll(src.id)}
      lead={narrow ? <IconBtn icon={ArrowLeft} label="Back to sources" onClick={() => setPhoneOpen(false)} /> : folded ? toggle : null} />
    : <div className="flex h-full items-center justify-center p-[var(--layout-space-loose)]"><Empty icon={MailOpen} title="Pick a source" description="Its notices show here." /></div>

  return (
    <div className="flex h-dvh min-h-0 overflow-hidden bg-surface text-foreground">
      {narrow ? (
        <div className="h-full min-w-0 flex-1">{phoneOpen && src ? right : left}</div>
      ) : (
        <>
          {folded ? null : (
            <div id="tn-src" className="relative h-full shrink-0 border-r border-divider" style={{ width }}>
              {left}
              <div className="absolute inset-y-0 right-0">
                <ResizeHandle direction="horizontal" position="end" value={width} min={300} max={520} ariaLabel="Resize the source list" ariaControls="tn-src" showLine={false} onValueChange={setWidth} />
              </div>
            </div>
          )}
          <main className="h-full min-w-0 flex-1">{right}</main>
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

// one row per source: avatar, name (and APP), the latest notice's time; under it the latest title and the unread count
function SourceList({ rows, cur, onPick }: { rows: { s: Source; notes: Notice[] }[]; cur: string | null; onPick: (id: string) => void }) {
  return (
    <ul className="flex flex-col">
      {rows.map(({ s, notes }) => {
        const latest = notes[0], unread = notes.filter(n => !n.read).length, urgent = notes.some(n => n.urgent && !n.read), on = s.id === cur
        return (
          <li key={s.id}>
            <button type="button" aria-current={on ? 'true' : undefined} onClick={() => onPick(s.id)}
              aria-label={s.name + (s.app ? ', app' : '') + (unread ? ', ' + unread + ' unread' : '') + '. Latest: ' + latest.title}
              className={cn('flex w-full gap-3 px-[var(--layout-space-loose)] py-3 text-left outline-none hover:bg-neutral-hover focus-visible:focus-ring-inset', on && 'bg-neutral-selected hover:bg-neutral-selected')}>
              <SrcAvatar s={s} size={36} />
              <span className="flex min-w-0 flex-1 flex-col gap-0.5">
                <span className="flex items-center gap-1.5">
                  <span className={cn('min-w-0 truncate text-body', unread ? 'font-semibold text-foreground' : 'text-foreground')}>{s.name}</span>
                  {s.app ? <AppTag /> : null}
                  <span className="flex-1" />
                  <span className={cn('shrink-0 text-caption tabular-nums', unread ? 'font-medium text-primary' : 'text-fg-secondary')}>{shortWhen(latest.at)}</span>
                </span>
                <span className="flex items-center gap-2">
                  <span className="min-w-0 flex-1 truncate text-caption text-fg-secondary">{latest.title}</span>
                  {/* unread count; red while an urgent one is unread */}
                  {unread ? <Badge count={unread} variant={urgent ? 'critical' : 'high'} /> : null}
                </span>
              </span>
            </button>
          </li>
        )
      })}
    </ul>
  )
}

// the picked source's notices, newest first; one opens in place
function SourceNotices({ s, notes, onRead, onReadAll, lead, narrow }: { s: Source; notes: Notice[]; onRead: (id: string) => void; onReadAll: () => void; lead: React.ReactNode; narrow: boolean }) {
  const [open, setOpen] = React.useState<string | null>(null)
  React.useEffect(() => { setOpen(null) }, [s.id])
  const unread = notes.filter(n => !n.read).length
  return (
    <section aria-label={s.name} className="flex h-full min-h-0 flex-col">
      <ChromeHeader className="bg-surface">
        {lead}
        <SrcAvatar s={s} size={24} />
        <span className="flex min-w-0 flex-1 items-center gap-1.5">
          <span className="truncate text-body-lg font-bold">{s.name}</span>
          {s.app ? <AppTag /> : null}
        </span>
        {narrow
          ? <IconBtn icon={CheckCheck} label="Mark all as read" onClick={unread ? onReadAll : undefined} />
          : <Button variant="tertiary" size="sm" startIcon={CheckCheck} disabled={!unread} onClick={onReadAll}>Mark all as read</Button>}
      </ChromeHeader>
      <div className="min-h-0 flex-1 overflow-y-auto">
        <div className="mx-auto flex w-full max-w-[800px] flex-col px-[var(--layout-space-loose)] pb-[var(--layout-space-bottom)] pt-[var(--layout-space-loose)]">
          <p className="pb-[var(--layout-space-tight)] text-body text-fg-secondary">{s.desc}</p>
          <ul className="flex flex-col divide-y divide-divider border-y border-divider">
            {notes.map(n => {
              const I = KIND_ICON[n.kind], isOpen = open === n.id
              return (
                <li key={n.id}>
                  <button type="button" aria-expanded={isOpen} onClick={() => { setOpen(isOpen ? null : n.id); onRead(n.id) }}
                    className="relative flex w-full flex-col gap-1.5 py-3 pl-5 pr-2 text-left outline-none hover:bg-neutral-hover focus-visible:focus-ring-inset">
                    {/* unread: a blue dot at the left */}
                    {!n.read ? <span aria-label="Unread" className="absolute left-1.5 top-[20px] size-2 rounded-full bg-primary" /> : null}
                    <span className="flex items-start gap-2">
                      <span className={cn('min-w-0 flex-1 text-body-lg', !n.read ? 'font-semibold text-foreground' : 'text-foreground')}>
                        {n.urgent ? <Tag size="sm" color="red" icon={AlertTriangle} className="mr-2 align-[2px]">Urgent</Tag> : null}
                        {n.title}
                      </span>
                      <span className="hidden shrink-0 pt-0.5 text-caption tabular-nums text-fg-secondary sm:inline">{n.at}</span>
                      <ChevronDown className={cn('mt-0.5 size-4 shrink-0 text-fg-secondary', isOpen && 'rotate-180')} aria-hidden />
                    </span>
                    {/* on a phone the date goes under the title */}
                    <span className="text-caption tabular-nums text-fg-secondary sm:hidden">{n.at}</span>
                    {/* the one-line summary, with an icon for what kind of notice it is */}
                    <span className="flex min-w-0 items-center gap-1.5 text-body text-fg-secondary">
                      <I className={cn('size-4 shrink-0', n.urgent ? 'text-error-text' : 'text-fg-secondary')} aria-hidden />
                      <span className="truncate">{n.sum}</span>
                    </span>
                  </button>
                  {isOpen ? <div className="mail-html tn-rich pb-4 pl-5 pr-2 pt-1 text-body-lg leading-relaxed text-foreground" dangerouslySetInnerHTML={{ __html: n.html }} /> : null}
                </li>
              )
            })}
          </ul>
        </div>
      </div>
    </section>
  )
}
