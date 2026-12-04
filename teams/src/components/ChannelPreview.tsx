// A rough preview of a message on each channel, drawn with DS surfaces and text styles rather than a
// realistic device: a notification card for Mobile notifications and Desktop notifications, a message bubble for SMS
// and a simple email layout. Every word comes in as a prop (plus `zh`).
import * as React from 'react'
import { cn } from '@qijenchen/design-system'
import { Mail, MessageSquareText, Monitor, Pin, Smartphone, Sparkles } from 'lucide-react'
import { Alert, Button } from '@qijenchen/design-system'
import { PrioTag } from './ui'

export type PreviewChannel = 'push' | 'desktop' | 'sms' | 'email' | 'workspace' | 'wsapp' | 'wsbanner' | 'wsmodal'
export interface PreviewMessage { sender: string; title: string; content: string; smsText: string; subject: string; html: string; wTitle?: string; wHtml?: string; a?: { apps: string[]; text: string }; b?: { text: string }; m?: { title: string; html: string }; prio?: 'general' | 'important' | 'urgent' }

// the summary line's stand-in: the content as plain text
const textOf = (h: string) => h.replace(/<figure[\s\S]*?<\/figure>/g, ' ').replace(/<\/(p|li|h[1-6]|td|th)>/g, ' ').replace(/<[^>]+>/g, '').replace(/&nbsp;/g, ' ').replace(/\s+/g, ' ').trim()
const Placeholder = ({ children }: { children: React.ReactNode }) => <span className="text-fg-muted">{children}</span>

// the line above the content: which channel this is, and when it arrives
function Head({ icon: I, name, when }: { icon: typeof Mail; name: string; when: string }) {
  return (
    <div className="flex items-center gap-1.5 text-caption text-fg-secondary">
      <I className="size-4 shrink-0" aria-hidden /><span className="font-medium">Message Center</span><span>· {name}</span>
    </div>
  )
}

export function ChannelPreview({ ch, msg, zh }: { ch: PreviewChannel; msg: PreviewMessage; zh?: boolean }) {
  const T = (en: string, z: string) => (zh ? z : en)
  const card = 'mx-auto flex w-full flex-col gap-1.5 rounded-lg border border-divider bg-surface p-3 shadow-sm'
  if (ch === 'push' || ch === 'desktop') return (
    <div className={cn(card, 'max-w-[400px]')}>
      <Head icon={ch === 'push' ? Smartphone : Monitor} name={ch === 'push' ? 'Device Notifications' : T('Desktop notifications', '桌面通知')} when={T('now', '現在')} />
      {msg.sender ? <span className="text-caption text-fg-secondary">{msg.sender}</span> : null}
      <span className="text-body font-semibold">{msg.title || <Placeholder>{T('Title', '標題')}</Placeholder>}</span>
      <span className={cn('whitespace-pre-wrap text-body', ch === 'push' ? 'line-clamp-4' : 'line-clamp-3')}>{msg.content || <Placeholder>{T('Content', '內容')}</Placeholder>}</span>
    </div>
  )
  // tWorkspace announcement (study, 2026-12-04): drawn as the notice card in tNotice by Source, opened: title with
  // the time, the one-line summary (AI, sparkles; the first sentence stands in for it here), then the content. Urgent: the
  // red card with the solid Urgent tag and the pin, as there.
  if (ch === 'workspace') {
    const sum = textOf(msg.wHtml || '').split(/(?<=[.!?。！？])\s/)[0] || '', p = msg.prio || 'general', urgent = p === 'urgent'
    return (
      <div className={cn('mx-auto w-full max-w-[640px] overflow-hidden rounded-lg border', urgent ? 'border-error/40 bg-error-subtle' : p === 'important' ? 'border-warning/40 bg-warning-subtle' : 'border-divider bg-surface')}>
        <div className="flex flex-col gap-1.5 px-4 py-3">
          <span className="flex items-start gap-2">
            <span className="min-w-0 flex-1 text-body-lg font-semibold">
              {p !== 'general' ? <PrioTag p={p} className="mr-2 align-[2px]" /> : null}
              {msg.wTitle || <Placeholder>{T('Title', '標題')}</Placeholder>}
            </span>
            <span className="flex shrink-0 items-center gap-1.5 pt-0.5 text-caption tabular-nums text-fg-secondary">
              {T('Now', '現在')}
              {urgent ? <Pin className="size-3.5" aria-label={T('Pinned', '置頂')} /> : null}
              <span aria-label={T('Unread', '未讀')} className="size-2 rounded-full bg-primary" />
            </span>
          </span>
          <span className="flex min-w-0 items-start gap-1.5 text-body text-fg-secondary">
            <Sparkles className="mt-[3px] size-4 shrink-0 text-primary" aria-label={T('AI summary', 'AI 摘要')} />
            <span className="line-clamp-1">{sum || <Placeholder>{T('Summary', '摘要')}</Placeholder>}</span>
          </span>
        </div>
        <div className="mail-html tn-rich max-h-[420px] overflow-auto border-t border-divider bg-surface px-4 pb-4 pt-3 text-body-lg leading-relaxed" dangerouslySetInnerHTML={{ __html: msg.wHtml || '<p style="color:#98a1b0">' + T('Content', '內容') + '</p>' }} />
      </div>
    )
  }
  // tWorkspace global top banner (2026-12-04): the DS Alert at placement="fixed" across the top of every tWorkspace page.
  // No status icon at any priority (the DS Alert's neutral variant), only the priority tag; Important and Urgent take the
  // warning / error colours, General the info (blue) one. Its View details button is always there (an xs link button), then the dismiss X.
  if (ch === 'wsbanner' || ch === 'wsapp') {
    const b = msg.b || { text: '' }, p = msg.prio || 'general', app = ch === 'wsapp'
    const tone = p === 'urgent' ? 'border-[var(--error-text)] bg-error-subtle' : p === 'important' ? 'border-[var(--warning-text)] bg-warning-subtle' : 'border-[var(--info-text)] bg-info-subtle'
    const alert = (
      <Alert placement={app ? 'inline' : 'fixed'} variant="neutral" className={tone}
        // the DS keeps an Alert's title to one line; the in-app notice text can be longer, so it goes in the description
        // (which wraps), with the priority tag inline before it: a long text goes on to a second line from the left edge
        title={app
          ? undefined
          : <span className="inline-flex min-w-0 items-center gap-2">{p !== 'general' ? <PrioTag p={p} /> : null}<span className="truncate">{b.text || T('Banner text', '橫幅文字')}</span></span>}
        description={app ? <span className="text-foreground">{p !== 'general' ? <PrioTag p={p} className="mr-2 align-middle" /> : null}{msg.a?.text || T('Notice text', '公告文字')}</span> : undefined}
        endContent={<Button size="xs" variant="link">{T('View details', '查看詳情')}</Button>}
        dismissible onDismiss={() => {}} />
    )
    // in-app notice: at the top of an app's own area inside tWorkspace; a generic app (no particular one), with the
    // apps it goes to written under it
    if (app) {
      const apps = msg.a?.apps || [], all = apps.indexOf('__all__') >= 0
      return (
        <div className="mx-auto flex w-full max-w-[720px] flex-col gap-2">
          <div className="flex overflow-hidden rounded-lg border border-divider bg-surface shadow-sm">
            <div className="flex w-[120px] shrink-0 flex-col gap-2.5 border-r border-divider bg-[var(--color-neutral-1)] p-3" aria-hidden>
              <div className="h-3 w-14 rounded bg-[var(--color-neutral-4)]" /><div className="h-2.5 w-16 rounded bg-[var(--color-neutral-3)]" /><div className="h-2.5 w-12 rounded bg-[var(--color-neutral-3)]" /><div className="h-2.5 w-14 rounded bg-[var(--color-neutral-3)]" />
            </div>
            <div className="flex min-w-0 flex-1 flex-col gap-3 p-4">
              {alert}
              <div className="flex flex-col gap-2" aria-hidden>
                <div className="h-3 w-40 rounded bg-[var(--color-neutral-3)]" /><div className="h-3 w-full rounded bg-[var(--color-neutral-2)]" /><div className="h-3 w-5/6 rounded bg-[var(--color-neutral-2)]" />
              </div>
            </div>
          </div>
          <span className="text-caption text-fg-secondary">{T('Shown in: ', '顯示於：')}{all ? T('All apps', '所有 AP') : apps.join(', ') || '—'}</span>
        </div>
      )
    }
    return (
      <div className="mx-auto flex w-full max-w-[720px] flex-col overflow-hidden rounded-lg border border-divider bg-surface shadow-sm">
        {alert}
        {/* the rest of the tWorkspace page, faded */}
        <div className="flex flex-col gap-2 p-4" aria-hidden>
          <div className="h-3 w-40 rounded bg-neutral-3" /><div className="h-3 w-full rounded bg-neutral-2" /><div className="h-3 w-5/6 rounded bg-neutral-2" />
        </div>
      </div>
    )
  }
  // tWorkspace modal (2026-12-04): the DS Dialog's anatomy, drawn in place over the dimmed page: header (title,
  // text-body-lg medium, divider), body (the short formatted content), footer (the Acknowledge button on the right).
  // No close X: it stays until acknowledged. Urgent: the solid Urgent tag before the title.
  if (ch === 'wsmodal') {
    const mm = msg.m || { title: '', html: '' }
    return (
      <div className="mx-auto flex w-full max-w-[720px] items-center justify-center rounded-lg bg-[rgb(0_0_0/0.35)] p-6">
        <div role="presentation" className="flex w-full max-w-[480px] flex-col overflow-hidden rounded-lg border border-border bg-surface-raised shadow-lg">
          <div className="flex min-w-0 items-center gap-2 border-b border-divider px-[var(--layout-space-loose)] py-[var(--layout-space-tight)]">
            {msg.prio === 'urgent' ? <PrioTag p="urgent" /> : null}
            <span className="truncate text-body-lg font-medium">{mm.title || <Placeholder>{T('Title', '標題')}</Placeholder>}</span>
          </div>
          <div className="mail-html tn-rich px-[var(--layout-space-loose)] py-[var(--layout-space-loose)] text-body" dangerouslySetInnerHTML={{ __html: mm.html || '<p style="color:#98a1b0">' + T('Content', '內容') + '</p>' }} />
          <div className="flex justify-end border-t border-divider px-[var(--layout-space-loose)] py-[var(--layout-space-tight)]">
            <Button variant="primary">{T('Acknowledge', '我知道了')}</Button>
          </div>
        </div>
      </div>
    )
  }
  if (ch === 'sms') return (
    <div className={cn(card, 'max-w-[400px] gap-2')}>
      <Head icon={MessageSquareText} name="SMS" when={T('now', '現在')} />
      <span className="max-w-[85%] self-start whitespace-pre-wrap rounded-lg bg-neutral-1 px-3 py-2 text-body">{msg.smsText || <Placeholder>{T('SMS text', 'SMS 內容')}</Placeholder>}</span>
    </div>
  )
  return (
    <div className={cn(card, 'max-w-[560px] gap-0 p-0')}>
      <div className="flex flex-col gap-1 border-b border-divider p-3">
        <Head icon={Mail} name="Email" when={T('now', '現在')} />
        <span className="text-h6 font-bold">{msg.subject || <Placeholder>{T('Subject', '主旨')}</Placeholder>}</span>
        <span className="text-caption text-fg-secondary">{T('From', '寄件者')}: Message Center &lt;no-reply@tsmc.com&gt;</span>
      </div>
      <div className="mail-html max-h-[260px] overflow-auto p-3 text-body" dangerouslySetInnerHTML={{ __html: msg.html || '<p style="color:#98a1b0">' + T('Email text', 'Email 內文') + '</p>' }} />
    </div>
  )
}
