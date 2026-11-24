// tNotice (2026-11-24): where people read the notices MNP sends to the tNotice channel.
// Not mail: no reply, forward or compose, and no folders or sender groups (PM: automatic groups would grow without end).
// Two panels (second layout, 2026-11-24, replacing the sidebar + list + reader):
//   left:  tNotice and the panel toggle; All / Unread tabs (Unread counts what's unread); search; View settings (sort and
//          filter in one menu) and Mark all as read; the list
//   right: the open notice's title on top, its content below. No other actions for now.
// The left panel folds away with the toggle (it then sits at the top left of the right panel); under 768px one panel
// shows at a time.
import * as React from 'react'
import {
  Badge, Button, ChromeHeader, DropdownMenu, DropdownMenuCheckboxItem, DropdownMenuContent, DropdownMenuGroup, DropdownMenuItem, DropdownMenuLabel,
  DropdownMenuRadioGroup, DropdownMenuRadioItem, DropdownMenuSeparator, DropdownMenuTrigger, Empty, FileItem, Input, ResizeHandle,
  Separator, Tabs, TabsList, TabsTrigger, Toaster, Tooltip, TooltipContent, TooltipTrigger, Avatar, cn, toast, useIsNarrowViewport,
} from '@qijenchen/design-system'
import { ArrowLeft, CheckCheck, MailOpen, PanelLeft, Paperclip, Search, SearchX, SlidersHorizontal, type LucideIcon } from 'lucide-react'
import '../components/richtext.css'
import { NOTICES, TODAY, YESTERDAY, srcById, type Notice } from './data'

type Show = 'all' | 'unread'
type Sort = 'new' | 'old'
type When = 'any' | 'today' | 'week' | 'month'

// one-line toasts, no description (as in MNP)
const say = (title: string) => toast({ variant: 'success', title })
const MON = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']
const day = (at: string) => at.slice(0, 10)
const dateOf = (at: string) => { const [y, m, d] = day(at).split('/').map(Number); return new Date(y, m - 1, d) }
const daysAgo = (at: string) => Math.round((dateOf(TODAY).getTime() - dateOf(at).getTime()) / 864e5)
// in the list: the time today, "Yesterday", then the date
const shortWhen = (at: string) => day(at) === TODAY ? at.slice(11) : day(at) === YESTERDAY ? 'Yesterday' : MON[+at.slice(5, 7) - 1] + ' ' + +at.slice(8, 10)
// in the open notice: 2026/11/20 18:30 (2026-11-24)
const longWhen = (at: string) => at
// the list is grouped by when it arrived
function bucket(at: string) {
  if (day(at) === TODAY) return 'Today'
  if (day(at) === YESTERDAY) return 'Yesterday'
  if (daysAgo(at) < 7) return 'Earlier this week'
  if (at.slice(0, 7) === TODAY.slice(0, 7)) return 'Earlier this month'
  return MON[+at.slice(5, 7) - 1] + ' ' + at.slice(0, 4)
}
const inWhen = (at: string, w: When) => w === 'any' ? true : w === 'today' ? day(at) === TODAY : daysAgo(at) < (w === 'week' ? 7 : 30)
// the list's summary: pictures and their captions left out, a space after every block (paragraphs, headings, cells)
const textOf = (html: string) => html.replace(/<figure[\s\S]*?<\/figure>/g, ' ').replace(/<li>/g, ' · ').replace(/<\/(p|li|ul|ol|h[1-6]|td|th|tr|blockquote|table)>/g, ' ').replace(/<[^>]+>/g, '').replace(/&nbsp;/g, ' ').replace(/\s+/g, ' ').trim()
const fmtSize = (b: number) => b >= 1e6 ? (b / 1e6).toFixed(1) + ' MB' : Math.round(b / 1e3) + ' KB'

function SourceAvatar({ id, size = 32 }: { id: string; size?: number }) {
  const s = srcById(id)
  // decorative: the sender's name is always written next to it
  return <Avatar size={size} shape="square" alt={s.name} color={s.color} aria-hidden />
}

// an icon-only button with its name as a tooltip
function IconBtn({ icon, label, onClick, disabled, pressed, badge }: { icon: LucideIcon; label: string; onClick?: () => void; disabled?: boolean; pressed?: boolean; badge?: React.ReactNode }) {
  return (
    <Tooltip>
      <TooltipTrigger asChild>
        <Button variant="tertiary" size="sm" iconOnly startIcon={icon} aria-label={label} pressed={pressed} disabled={disabled} onClick={onClick} badge={badge} />
      </TooltipTrigger>
      <TooltipContent>{label}</TooltipContent>
    </Tooltip>
  )
}

export default function Inbox() {
  const [list, setList] = React.useState<Notice[]>(NOTICES)
  const [show, setShow] = React.useState<Show>('all')
  const [q, setQ] = React.useState('')
  const [sort, setSort] = React.useState<Sort>('new')
  const [when, setWhen] = React.useState<When>('any')
  const [atts, setAtts] = React.useState(false)
  const [openId, setOpenId] = React.useState<string | null>(null)
  const [width, setWidth] = React.useState(400)
  const [folded, setFolded] = React.useState(false)
  const narrow = useIsNarrowViewport()

  const unread = list.filter(n => !n.read).length
  const t = q.trim().toLowerCase()
  const shown = list
    // Unread keeps the one you just opened, so it doesn't jump away while you read it
    .filter(n => show === 'all' || !n.read || n.id === openId)
    .filter(n => inWhen(n.at, when) && (!atts || !!n.atts?.length))
    .filter(n => !t || (n.title + ' ' + textOf(n.html) + ' ' + srcById(n.src).name).toLowerCase().indexOf(t) >= 0)
    .sort((a, b) => sort === 'new' ? b.at.localeCompare(a.at) : a.at.localeCompare(b.at))
  const open = list.find(n => n.id === openId) || null
  // filters that narrow the list (sort only reorders it)
  const nFilters = (when !== 'any' ? 1 : 0) + (atts ? 1 : 0)

  // opening a notice marks it read
  const openNotice = (id: string) => { setOpenId(id); setList(l => l.map(n => n.id === id ? { ...n, read: true } : n)) }
  const markAll = () => { setList(l => l.map(n => ({ ...n, read: true }))); say('All marked as read') }
  const resetFilters = () => { setWhen('any'); setAtts(false) }

  const toggle = <IconBtn icon={PanelLeft} label={folded ? 'Show the notice list' : 'Hide the notice list'} onClick={() => setFolded(f => !f)} />

  const left = (
    <section aria-label="Notices" className="flex h-full min-h-0 flex-col">
      {/* tNotice and the panel toggle, with All / Unread as the header's tabs (DS ChromeHeader tabsSlot) */}
      <ChromeHeader className="bg-surface" tabsSlot={
        <Tabs value={show} onValueChange={v => setShow(v as Show)}>
          <TabsList aria-label="Show">
            <TabsTrigger value="all">All</TabsTrigger>
            <TabsTrigger value="unread" badge={unread ? <Badge count={unread} variant="high" /> : undefined}>Unread</TabsTrigger>
          </TabsList>
        </Tabs>
      }>
        {/* DS header title size (text-body-lg, header-canonical §5), bold (2026-11-24) */}
        <span className="min-w-0 flex-1 truncate text-body-lg font-bold">tNotice</span>
        {narrow ? null : toggle}
      </ChromeHeader>
      {/* search, then the list's two tools */}
      <div className="flex shrink-0 items-center gap-2 px-[var(--layout-space-loose)] py-[var(--layout-space-tight)]">
        <Input size="sm" type="search" startIcon={Search} value={q} onChange={e => setQ(e.target.value)} placeholder="Search notices" aria-label="Search notices" className="min-w-0 flex-1" />
        <ViewSettings sort={sort} setSort={setSort} when={when} setWhen={setWhen} atts={atts} setAtts={setAtts} n={nFilters} reset={resetFilters} />
        <IconBtn icon={CheckCheck} label="Mark all as read" disabled={!unread} onClick={markAll} />
      </div>
      <NoticeList shown={shown} openId={openId} onOpen={openNotice} show={show} setShow={setShow} q={t} clearSearch={() => setQ('')} grouped={sort === 'new'}
        filtered={nFilters > 0} resetFilters={resetFilters} />
    </section>
  )

  const right = open
    ? <Reader n={open} narrow={narrow} lead={narrow ? <IconBtn icon={ArrowLeft} label="Back to the list" onClick={() => setOpenId(null)} /> : folded ? toggle : null} />
    : (
      <div className="flex h-full min-h-0 flex-col">
        {folded && !narrow ? <ChromeHeader className="bg-surface">{toggle}</ChromeHeader> : null}
        <div className="flex flex-1 items-center justify-center p-[var(--layout-space-loose)]"><Empty icon={MailOpen} title="Nothing open" description="Pick a notice to read it." /></div>
      </div>
    )

  return (
    <div className="flex h-dvh min-h-0 overflow-hidden bg-surface text-foreground">
      {narrow ? (
        // one panel at a time on a phone: the list, or the open notice with a way back
        <div className="h-full min-w-0 flex-1">{open ? right : left}</div>
      ) : (
        <>
          {folded ? null : (
            <div id="tn-list" className="relative h-full shrink-0 border-r border-divider" style={{ width }}>
              {left}
              <div className="absolute inset-y-0 right-0">
                <ResizeHandle direction="horizontal" position="end" value={width} min={320} max={560} ariaLabel="Resize the notice list" ariaControls="tn-list" showLine={false} onValueChange={setWidth} />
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

// View settings: sort and filter in one menu. With any filter on, the button shows as pressed (blue), no count (2026-11-24).
function ViewSettings({ sort, setSort, when, setWhen, atts, setAtts, n, reset }: {
  sort: Sort; setSort: (s: Sort) => void; when: When; setWhen: (w: When) => void; atts: boolean; setAtts: (v: boolean) => void; n: number; reset: () => void
}) {
  return (
    <DropdownMenu>
      <Tooltip>
        <TooltipTrigger asChild>
          <DropdownMenuTrigger asChild>
            <Button variant="tertiary" size="sm" iconOnly startIcon={SlidersHorizontal} aria-label={'View settings' + (n ? ', ' + n + (n === 1 ? ' filter' : ' filters') + ' on' : '')} pressed={n > 0} />
          </DropdownMenuTrigger>
        </TooltipTrigger>
        <TooltipContent>View settings</TooltipContent>
      </Tooltip>
      <DropdownMenuContent align="end" minWidth={240}>
        <DropdownMenuGroup>
          <DropdownMenuLabel>Sort by</DropdownMenuLabel>
          <DropdownMenuRadioGroup value={sort} onValueChange={v => setSort(v as Sort)}>
            <DropdownMenuRadioItem value="new">Newest first</DropdownMenuRadioItem>
            <DropdownMenuRadioItem value="old">Oldest first</DropdownMenuRadioItem>
          </DropdownMenuRadioGroup>
        </DropdownMenuGroup>
        <DropdownMenuSeparator />
        <DropdownMenuGroup>
          <DropdownMenuLabel>Received</DropdownMenuLabel>
          <DropdownMenuRadioGroup value={when} onValueChange={v => setWhen(v as When)}>
            <DropdownMenuRadioItem value="any">Any time</DropdownMenuRadioItem>
            <DropdownMenuRadioItem value="today">Today</DropdownMenuRadioItem>
            <DropdownMenuRadioItem value="week">Last 7 days</DropdownMenuRadioItem>
            <DropdownMenuRadioItem value="month">Last 30 days</DropdownMenuRadioItem>
          </DropdownMenuRadioGroup>
        </DropdownMenuGroup>
        <DropdownMenuSeparator />
        <DropdownMenuGroup>
          <DropdownMenuLabel>Filter</DropdownMenuLabel>
          <DropdownMenuCheckboxItem checked={atts} onCheckedChange={v => setAtts(!!v)} onSelect={e => e.preventDefault()}>Has attachments</DropdownMenuCheckboxItem>
        </DropdownMenuGroup>
        {n ? (
          <>
            <DropdownMenuSeparator />
            <DropdownMenuItem onSelect={reset}>Clear filters</DropdownMenuItem>
          </>
        ) : null}
      </DropdownMenuContent>
    </DropdownMenu>
  )
}

function NoticeList({ shown, openId, onOpen, show, setShow, q, clearSearch, grouped, filtered, resetFilters }: {
  shown: Notice[]; openId: string | null; onOpen: (id: string) => void; show: Show; setShow: (s: Show) => void
  q: string; clearSearch: () => void; grouped: boolean; filtered: boolean; resetFilters: () => void
}) {
  // ↑/↓ move between notices in the list (one Tab stop for the whole list)
  const ref = React.useRef<HTMLDivElement>(null)
  const onKey = (e: React.KeyboardEvent) => {
    if (e.key !== 'ArrowDown' && e.key !== 'ArrowUp') return
    e.preventDefault()
    const i = shown.findIndex(n => n.id === openId), n = shown[e.key === 'ArrowDown' ? Math.min(shown.length - 1, i + 1) : Math.max(0, i - 1)]
    if (n) { onOpen(n.id); requestAnimationFrame(() => ref.current?.querySelector<HTMLElement>('[data-id="' + n.id + '"]')?.focus()) }
  }
  let last = ''
  return (
    <div ref={ref} role="list" aria-label="Notices" className="min-h-0 flex-1 overflow-y-auto border-t border-divider" onKeyDown={onKey}>
      {shown.length ? shown.map(n => {
        // date groups follow the newest-first order; oldest first is one plain list
        const b = grouped ? bucket(n.at) : '', head = grouped && b !== last ? (last = b) : null, on = n.id === openId
        return (
          <React.Fragment key={n.id}>
            {head ? <div role="presentation" className="px-[var(--layout-space-loose)] pb-1 pt-3 text-caption font-medium text-fg-secondary">{head}</div> : null}
            <div role="listitem">
              <button type="button" data-id={n.id} aria-current={on ? 'true' : undefined} tabIndex={on || (!openId && n === shown[0]) ? 0 : -1}
                onClick={() => onOpen(n.id)}
                className={cn('relative flex w-full gap-3 px-[var(--layout-space-loose)] py-3 text-left outline-none hover:bg-neutral-hover focus-visible:focus-ring-inset',
                  on && 'bg-neutral-selected hover:bg-neutral-selected')}>
                {/* unread: a dot in the left gutter and the sender and title in bold */}
                {!n.read ? <span aria-label="Unread" className="absolute left-[calc(var(--layout-space-loose)/2-3px)] top-[22px] size-1.5 rounded-full bg-primary" /> : null}
                <SourceAvatar id={n.src} size={32} />
                <span className="flex min-w-0 flex-1 flex-col gap-0.5">
                  <span className="flex items-baseline gap-2">
                    <span className={cn('min-w-0 flex-1 truncate text-body', !n.read ? 'font-semibold text-foreground' : 'text-fg-secondary')}>{srcById(n.src).name}</span>
                    <span className={cn('shrink-0 text-caption tabular-nums', !n.read ? 'font-medium text-primary' : 'text-fg-secondary')}>{shortWhen(n.at)}</span>
                  </span>
                  {/* the title shows up to two lines (2026-11-24) */}
                  <span className="flex items-start gap-1.5">
                    <span className={cn('line-clamp-2 min-w-0 flex-1 text-body', !n.read ? 'font-semibold text-foreground' : 'text-foreground')}>{n.title}</span>
                    {n.atts?.length ? <Paperclip className="mt-[3px] size-3.5 shrink-0 text-fg-secondary" aria-label="Has attachments" /> : null}
                  </span>
                  <span className="line-clamp-2 text-caption text-fg-secondary">{textOf(n.html)}</span>
                </span>
              </button>
            </div>
          </React.Fragment>
        )
      }) : (
        <div className="p-[var(--layout-space-loose)] pt-12">
          {q ? <Empty icon={SearchX} title="No matching notices" description="Try another word." action={<Button variant="secondary" size="sm" onClick={clearSearch}>Clear search</Button>} />
            : filtered ? <Empty icon={SearchX} title="No notices match these filters" description="Change the view settings to see more." action={<Button variant="secondary" size="sm" onClick={resetFilters}>Clear filters</Button>} />
            : show === 'unread' ? <Empty icon={MailOpen} title="All caught up" description="You’ve read every notice." action={<Button variant="secondary" size="sm" onClick={() => setShow('all')}>Show all</Button>} />
            : <Empty icon={MailOpen} title="No notices" description="Notices sent to you on tNotice show up here." />}
        </div>
      )}
    </div>
  )
}

// the open notice: its title on top (where the panel's header is), then who sent it and the content
// the open notice: its title in the top bar, then again at the top of the content (it wraps there; the bar truncates),
// one line with the sender and when it was sent, the content and attachments. Under 768px the bar keeps only Back.
function Reader({ n, lead, narrow }: { n: Notice; lead: React.ReactNode; narrow: boolean }) {
  const s = srcById(n.src)
  return (
    <article aria-labelledby="tn-title" className="flex h-full min-h-0 flex-col">
      <ChromeHeader className="bg-surface">
        {lead}
        {narrow ? null : <span aria-hidden className="min-w-0 flex-1 truncate text-body-lg font-bold" title={n.title}>{n.title}</span>}
      </ChromeHeader>
      <div className="min-h-0 flex-1 overflow-y-auto">
        {/* twice the usual top space so the title doesn't sit on the bar's line (2026-11-24) */}
        <div className="mx-auto flex w-full max-w-[760px] flex-col gap-[var(--layout-space-loose)] px-[var(--layout-space-loose)] pb-[var(--layout-space-bottom)] pt-[calc(var(--layout-space-loose)*2)]">
          <div className="flex flex-col gap-3">
            <h1 id="tn-title" className="text-h3 font-bold text-foreground">{n.title}</h1>
            {/* sender and send time on one line, split by a divider; a small avatar beside the sender */}
            <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-body text-fg-secondary">
              <span className="inline-flex min-w-0 items-center gap-1.5">
                <SourceAvatar id={n.src} size={20} />
                <span className="truncate font-medium text-foreground">{s.name}</span>
              </span>
              <Separator orientation="vertical" className="!h-3.5" />
              <span className="tabular-nums">{longWhen(n.at)}</span>
            </div>
          </div>
          <div className="mail-html tn-rich text-body-lg leading-relaxed text-foreground" dangerouslySetInnerHTML={{ __html: n.html }} />
          {n.atts?.length ? (
            <div className="flex flex-col gap-2">
              <span className="text-body font-semibold">{n.atts.length === 1 ? '1 attachment' : n.atts.length + ' attachments'}</span>
              <div className="grid gap-2 sm:grid-cols-2">
                {n.atts.map(a => <FileItem key={a.name} name={a.name} description={fmtSize(a.size)} onDownload={() => say('Downloading ' + a.name)} />)}
              </div>
            </div>
          ) : null}
        </div>
      </div>
    </article>
  )
}
