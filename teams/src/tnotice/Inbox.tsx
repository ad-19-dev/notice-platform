// tNotice inbox (2026-11-24): where people read the notices MNP sends to the tNotice channel.
// Like a mail reader in layout (sources on the left, the list, the open notice), but not mail: no reply, no forward,
// no compose. A notice is read, kept (Saved) or left.
// DS: AppShell primary-sidebar (brand at the top of the Sidebar, local header with the view name and search),
// the list and reading pane share main with a ResizeHandle between them; narrow screens show one pane at a time.
import * as React from 'react'
import {
  AppShell, Avatar, Button, ChromeHeader, Empty, FileItem, Input, ItemAvatar, ItemLabel, ResizeHandle, SegmentedControl, SegmentedControlItem,
  Sidebar, SidebarContent, SidebarGroup, SidebarGroupContent, SidebarGroupLabel, SidebarHeader, SidebarMenu, SidebarMenuBadge,
  SidebarMenuButton, SidebarMenuItem, SidebarProvider, SidebarTrigger, Toaster, useSidebar, Tooltip, TooltipContent, TooltipTrigger, cn, toast,
  useIsNarrowViewport,
} from '@qijenchen/design-system'
import { ArrowLeft, Bookmark, BookmarkCheck, ChevronDown, ChevronUp, Inbox as InboxIcon, Link2, MailOpen, Mail, Paperclip, Search, SearchX } from 'lucide-react'
import { NOTICES, SOURCES, TODAY, YESTERDAY, srcById, type Notice } from './data'

type View = 'all' | 'saved' | string // 'src:<id>'
type Show = 'all' | 'unread'

// one-line toasts, no description (as in MNP)
const say = (title: string) => toast({ variant: 'success', title })
const MON = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']
const DOW = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat']
const day = (at: string) => at.slice(0, 10)
const dateOf = (at: string) => { const [y, m, d] = day(at).split('/').map(Number); return new Date(y, m - 1, d) }
// in the list: the time today, "Yesterday", then the date
const shortWhen = (at: string) => day(at) === TODAY ? at.slice(11) : day(at) === YESTERDAY ? 'Yesterday' : MON[+at.slice(5, 7) - 1] + ' ' + +at.slice(8, 10)
// in the open notice: weekday, date and time
const longWhen = (at: string) => { const d = dateOf(at); return DOW[d.getDay()] + ', ' + MON[d.getMonth()] + ' ' + d.getDate() + ', ' + d.getFullYear() + ' ' + at.slice(11) }
// the list is grouped by when it arrived
function bucket(at: string) {
  if (day(at) === TODAY) return 'Today'
  if (day(at) === YESTERDAY) return 'Yesterday'
  const diff = (dateOf(TODAY).getTime() - dateOf(at).getTime()) / 864e5
  if (diff < 7) return 'Earlier this week'
  if (at.slice(0, 7) === TODAY.slice(0, 7)) return 'Earlier this month'
  return MON[+at.slice(5, 7) - 1] + ' ' + at.slice(0, 4)
}
const textOf = (html: string) => html.replace(/<li>/g, ' · ').replace(/<\/(p|li|ul|ol)>/g, ' ').replace(/<[^>]+>/g, '').replace(/&nbsp;/g, ' ').replace(/\s+/g, ' ').trim()
const fmtSize = (b: number) => b >= 1e6 ? (b / 1e6).toFixed(1) + ' MB' : Math.round(b / 1e3) + ' KB'

function SourceAvatar({ id, size = 32 }: { id: string; size?: number }) {
  const s = srcById(id)
  // decorative: the sender's name is always written next to it
  return <Avatar size={size} shape="square" alt={s.name} color={s.color} aria-hidden />
}

export default function Inbox() {
  const [list, setList] = React.useState<Notice[]>(NOTICES)
  const [view, setView] = React.useState<View>('all')
  const [show, setShow] = React.useState<Show>('all')
  const [q, setQ] = React.useState('')
  const [openId, setOpenId] = React.useState<string | null>(null)
  const [width, setWidth] = React.useState(400)
  const narrow = useIsNarrowViewport()

  const patch = (id: string, p: Partial<Notice>) => setList(l => l.map(n => n.id === id ? { ...n, ...p } : n))
  const unread = (f: (n: Notice) => boolean) => list.filter(n => !n.read && f(n)).length
  const inView = (n: Notice) => view === 'all' ? true : view === 'saved' ? n.saved : n.src === view.slice(4)
  const t = q.trim().toLowerCase()
  const shown = list
    .filter(n => inView(n) && (show === 'all' || !n.read || n.id === openId))
    .filter(n => !t || (n.title + ' ' + textOf(n.html) + ' ' + srcById(n.src).name + ' ' + n.by).toLowerCase().indexOf(t) >= 0)
    .sort((a, b) => b.at.localeCompare(a.at))
  const open = list.find(n => n.id === openId) || null
  const viewName = view === 'all' ? 'Inbox' : view === 'saved' ? 'Saved' : srcById(view.slice(4)).name
  const viewUnread = unread(inView)

  // opening a notice marks it read
  const openNotice = (id: string) => { setOpenId(id); patch(id, { read: true }) }
  const goView = (v: View) => { setView(v); setOpenId(null) }
  // previous / next in the list as it's shown
  const at = open ? shown.findIndex(n => n.id === open.id) : -1
  const step = (d: number) => { const n = shown[at + d]; if (n) openNotice(n.id) }

  const sidebar = <SideNav>{close => (
    <Sidebar collapsible="icon">
      <SidebarHeader>
        <div className="flex w-full min-w-0 items-center gap-2 group-data-[collapsible=icon]:w-auto group-data-[collapsible=icon]:justify-center">
          <span className="min-w-0 flex-1 truncate text-body-lg font-bold group-data-[collapsible=icon]:hidden">tNotice</span>
          <SidebarTrigger className="shrink-0" />
        </div>
      </SidebarHeader>
      <SidebarContent>
        <SidebarGroup>
          <SidebarGroupContent>
            <SidebarMenu>
              <SidebarMenuItem>
                <SidebarMenuButton id="all" startIcon={InboxIcon} tooltip="Inbox" onClick={() => { goView('all'); close() }}>Inbox</SidebarMenuButton>
                {unread(() => true) ? <SidebarMenuBadge count={unread(() => true)} variant="high" /> : null}
              </SidebarMenuItem>
              <SidebarMenuItem>
                <SidebarMenuButton id="saved" startIcon={Bookmark} tooltip="Saved" onClick={() => { goView('saved'); close() }}>Saved</SidebarMenuButton>
              </SidebarMenuItem>
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>
        {/* where notices come from: the MNP projects that send to tNotice */}
        <SidebarGroup>
          <SidebarGroupLabel>From</SidebarGroupLabel>
          <SidebarGroupContent>
            <SidebarMenu>
              {SOURCES.map(s => {
                const n = unread(x => x.src === s.id)
                return (
                  <SidebarMenuItem key={s.id}>
                    {/* DS sidebar: an avatar row goes through asChild with ItemAvatar / ItemLabel (sizes from the row) */}
                    <SidebarMenuButton id={'src:' + s.id} tooltip={s.name} asChild>
                      <button type="button" onClick={() => { goView('src:' + s.id); close() }}>
                        <ItemAvatar shape="square" alt={s.name} color={s.color} aria-hidden />
                        <ItemLabel>{s.name}</ItemLabel>
                      </button>
                    </SidebarMenuButton>
                    {n ? <SidebarMenuBadge count={n} variant="low" /> : null}
                  </SidebarMenuItem>
                )
              })}
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>
      </SidebarContent>
    </Sidebar>
  )}</SideNav>

  // local header: the view's name, then search on the right
  const header = (
    <ChromeHeader className="bg-surface">
      {narrow ? <SidebarTrigger className="shrink-0" /> : null}
      <span className="min-w-0 flex-1 truncate text-h4 font-bold">{viewName}</span>
      <div className="w-72 max-w-[50vw] shrink-0">
        <Input size="sm" type="search" startIcon={Search} value={q} onChange={e => { setQ(e.target.value) }} placeholder={'Search ' + (view === 'all' ? 'notices' : viewName)} aria-label="Search notices" />
      </div>
    </ChromeHeader>
  )

  const listPane = (
    <ListPane shown={shown} openId={openId} onOpen={openNotice} show={show} setShow={setShow} q={t}
      unread={viewUnread} markAll={() => { setList(l => l.map(n => inView(n) ? { ...n, read: true } : n)); say('All marked as read') }}
      view={view} clearSearch={() => setQ('')} />
  )
  const readPane = open
    ? <Reader n={open} narrow={narrow} onBack={() => setOpenId(null)} canPrev={at > 0} canNext={at >= 0 && at < shown.length - 1} step={step}
      toggleRead={() => { patch(open.id, { read: !open.read }); if (open.read) { say('Marked as unread'); setOpenId(null) } }}
      toggleSave={() => { patch(open.id, { saved: !open.saved }); say(open.saved ? 'Removed from Saved' : 'Saved') }} />
    : <div className="flex h-full items-center justify-center p-[var(--layout-space-loose)]"><Empty icon={MailOpen} title="Nothing open" description="Pick a notice on the left to read it." /></div>

  return (
    <SidebarProvider activeId={view} onActiveChange={() => {}}>
      <AppShell layout="primary-sidebar" sidebar={sidebar} header={header}>
        {narrow ? (
          // one pane at a time on a phone: the list, or the open notice with a way back
          <div className="h-full min-h-0 overflow-y-auto">{open ? readPane : listPane}</div>
        ) : (
          <div className="flex h-full min-h-0">
            <div id="tn-list" className="relative flex min-h-0 shrink-0 flex-col border-r border-divider" style={{ width }}>
              {listPane}
              <div className="absolute inset-y-0 right-0">
                <ResizeHandle direction="horizontal" position="end" value={width} min={320} max={560} ariaLabel="Resize the notice list" ariaControls="tn-list" showLine={false} onValueChange={setWidth} />
              </div>
            </div>
            <div className="min-w-0 flex-1 overflow-y-auto">{readPane}</div>
          </div>
        )}
      </AppShell>
      <Toaster position="bottom-center" {...({ offset: 48 } as object)} />
    </SidebarProvider>
  )
}

// on a phone the sidebar is a sheet: picking a view closes it
function SideNav({ children }: { children: (close: () => void) => React.ReactNode }) {
  const { isMobile, setOpenMobile } = useSidebar()
  return <>{children(() => { if (isMobile) setOpenMobile(false) })}</>
}

function ListPane({ shown, openId, onOpen, show, setShow, unread, markAll, q, view, clearSearch }: {
  shown: Notice[]; openId: string | null; onOpen: (id: string) => void; show: Show; setShow: (s: Show) => void
  unread: number; markAll: () => void; q: string; view: View; clearSearch: () => void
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
    <div className="flex min-h-0 flex-1 flex-col">
      {/* the list's own toolbar: all or unread only, and mark all as read */}
      <div className="flex shrink-0 items-center gap-2 border-b border-divider px-[var(--layout-space-loose)] py-2">
        <SegmentedControl size="sm" value={show} onValueChange={v => v && setShow(v as Show)} aria-label="Show">
          <SegmentedControlItem value="all">All</SegmentedControlItem>
          <SegmentedControlItem value="unread">Unread{unread ? ' ' + unread : ''}</SegmentedControlItem>
        </SegmentedControl>
        <span className="flex-1" />
        <Button variant="text" size="sm" disabled={!unread} onClick={markAll}>Mark all as read</Button>
      </div>
      <div ref={ref} role="list" aria-label="Notices" className="min-h-0 flex-1 overflow-y-auto" onKeyDown={onKey}>
        {shown.length ? shown.map(n => {
          const b = bucket(n.at), head = b !== last ? (last = b) : null, on = n.id === openId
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
                    <span className="flex items-center gap-1.5">
                      <span className={cn('min-w-0 flex-1 truncate text-body', !n.read ? 'font-semibold text-foreground' : 'text-foreground')}>{n.title}</span>
                      {n.atts?.length ? <Paperclip className="size-3.5 shrink-0 text-fg-secondary" aria-label="Has attachments" /> : null}
                      {n.saved ? <BookmarkCheck className="size-3.5 shrink-0 text-primary" aria-label="Saved" /> : null}
                    </span>
                    <span className="line-clamp-2 text-caption text-fg-secondary">{textOf(n.html)}</span>
                  </span>
                </button>
              </div>
            </React.Fragment>
          )
        }) : (
          <div className="p-[var(--layout-space-loose)] pt-12">
            {q ? <Empty icon={SearchX} title="No matching notices" description="Try another word, or search everything." action={<Button variant="secondary" size="sm" onClick={clearSearch}>Clear search</Button>} />
              : show === 'unread' ? <Empty icon={MailOpen} title="All caught up" description="You’ve read every notice here." action={<Button variant="secondary" size="sm" onClick={() => setShow('all')}>Show all</Button>} />
              : view === 'saved' ? <Empty icon={Bookmark} title="Nothing saved yet" description="Save a notice to keep it here for later." />
              : <Empty icon={InboxIcon} title="No notices" description="Notices sent to you on tNotice show up here." />}
          </div>
        )}
      </div>
    </div>
  )
}

function Act({ icon, label, onClick, disabled, pressed }: { icon: any; label: string; onClick: () => void; disabled?: boolean; pressed?: boolean }) {
  return (
    <Tooltip>
      <TooltipTrigger asChild><Button variant="text" size="sm" iconOnly startIcon={icon} aria-label={label} aria-pressed={pressed} disabled={disabled} onClick={onClick} /></TooltipTrigger>
      <TooltipContent>{label}</TooltipContent>
    </Tooltip>
  )
}

function Reader({ n, narrow, onBack, canPrev, canNext, step, toggleRead, toggleSave }: {
  n: Notice; narrow: boolean; onBack: () => void; canPrev: boolean; canNext: boolean; step: (d: number) => void; toggleRead: () => void; toggleSave: () => void
}) {
  const s = srcById(n.src)
  const copy = () => { try { navigator.clipboard?.writeText('https://tworkspace/tnotice/' + n.id) } catch { /* no clipboard in a preview */ } say('Link copied') }
  return (
    <article aria-label={n.title} className="flex min-h-full flex-col">
      {/* the notice's actions: there is nothing to reply to; read state, Saved, a link to share, and the next one */}
      <div className="sticky top-0 z-[1] flex items-center gap-1 border-b border-divider bg-surface px-[var(--layout-space-loose)] py-2">
        {narrow ? <Button variant="text" size="sm" startIcon={ArrowLeft} onClick={onBack}>Back</Button> : null}
        <Button variant="text" size="sm" startIcon={n.saved ? BookmarkCheck : Bookmark} aria-pressed={n.saved} onClick={toggleSave} className={n.saved ? 'text-primary' : undefined}>{n.saved ? 'Saved' : 'Save'}</Button>
        <Act icon={n.read ? Mail : MailOpen} label={n.read ? 'Mark as unread' : 'Mark as read'} onClick={toggleRead} />
        <Act icon={Link2} label="Copy link" onClick={copy} />
        <span className="flex-1" />
        <Act icon={ChevronUp} label="Previous notice" disabled={!canPrev} onClick={() => step(-1)} />
        <Act icon={ChevronDown} label="Next notice" disabled={!canNext} onClick={() => step(1)} />
      </div>
      <div className="mx-auto flex w-full max-w-[760px] flex-col gap-[var(--layout-space-loose)] px-[var(--layout-space-loose)] py-[var(--layout-space-loose)] pb-[var(--layout-space-bottom)]">
        <h1 className="text-h3 font-bold text-foreground">{n.title}</h1>
        <div className="flex items-center gap-3">
          <SourceAvatar id={n.src} size={40} />
          <div className="flex min-w-0 flex-1 flex-col">
            <span className="truncate text-body font-semibold text-foreground">{s.name}</span>
            <span className="truncate text-caption text-fg-secondary">Sent by {n.by} · {longWhen(n.at)}</span>
          </div>
        </div>
        <div className="mail-html text-body-lg leading-relaxed text-foreground" dangerouslySetInnerHTML={{ __html: n.html }} />
        {n.atts?.length ? (
          <div className="flex flex-col gap-2">
            <span className="text-body font-semibold">{n.atts.length === 1 ? '1 attachment' : n.atts.length + ' attachments'}</span>
            <div className="grid gap-2 sm:grid-cols-2">
              {n.atts.map(a => <FileItem key={a.name} name={a.name} description={fmtSize(a.size)} onDownload={() => say('Downloading ' + a.name)} />)}
            </div>
          </div>
        ) : null}
        <p className="border-t border-divider pt-3 text-caption text-fg-secondary">You got this because {s.name} sent it to you on tNotice. {s.desc}</p>
      </div>
    </article>
  )
}

