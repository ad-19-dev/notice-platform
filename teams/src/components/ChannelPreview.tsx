// A rough preview of a message on each channel, drawn with DS surfaces and text styles rather than a
// realistic device: a notification card for Mobile notifications and Desktop notifications, a message bubble for SMS
// and a simple email layout. Every word comes in as a prop (plus `zh`).
import * as React from 'react'
import { cn } from '@qijenchen/design-system'
import { Info, Mail, Megaphone, MessageSquareText, Monitor, Smartphone, X } from 'lucide-react'

export type PreviewChannel = 'push' | 'desktop' | 'sms' | 'email' | 'workspace' | 'wsbanner' | 'wsmodal'
export interface PreviewMessage { sender: string; title: string; content: string; smsText: string; subject: string; html: string; wTitle?: string; wHtml?: string; b?: { text: string; btn: string }; m?: { title: string; content: string; link: string; btn: string } }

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
  // tNotice (study): the notice as it opens in tNotice, its title above the formatted content
  if (ch === 'workspace') return (
    <div className={cn(card, 'max-w-[560px] gap-2')}>
      <Head icon={Megaphone} name={T('tWorkspace announcement', 'tWorkspace 公告')} when={T('now', '現在')} />
      <span className="text-h6 font-bold">{msg.wTitle || <Placeholder>{T('Title', '標題')}</Placeholder>}</span>
      <div className="mail-html tn-rich max-h-[420px] overflow-auto text-body" dangerouslySetInnerHTML={{ __html: msg.wHtml || '<p style="color:#98a1b0">' + T('Content', '內容') + '</p>' }} />
    </div>
  )
  // tWorkspace top banner (2026-12-04): a strip across the top of a tWorkspace page, its text and a button on the right
  if (ch === 'wsbanner') {
    const b = msg.b || { text: '', btn: '' }
    return (
      <div className="mx-auto flex w-full max-w-[720px] flex-col overflow-hidden rounded-lg border border-divider bg-surface shadow-sm">
        <div className="flex items-center gap-2 border-b border-divider bg-info-subtle px-3 py-2 text-body">
          <Info className="size-4 shrink-0 text-info-text" aria-hidden />
          <span className="min-w-0 flex-1 truncate font-medium">{b.text || <Placeholder>{T('Banner text', '橫幅文字')}</Placeholder>}</span>
          <span className="shrink-0 rounded-md border border-border bg-surface px-2.5 py-1 text-caption font-medium">{b.btn || T('Button', '按鈕')}</span>
          <X className="size-4 shrink-0 text-fg-secondary" aria-hidden />
        </div>
        {/* the rest of the tWorkspace page, faded */}
        <div className="flex flex-col gap-2 p-4" aria-hidden>
          <div className="h-3 w-40 rounded bg-neutral-2" /><div className="h-3 w-full rounded bg-neutral-1" /><div className="h-3 w-5/6 rounded bg-neutral-1" />
        </div>
      </div>
    )
  }
  // tWorkspace modal (2026-12-04): a dialog over the dimmed tWorkspace page: title, content, a link to the full
  // announcement, and the button at the bottom right
  if (ch === 'wsmodal') {
    const mm = msg.m || { title: '', content: '', link: '', btn: '' }
    return (
      <div className="mx-auto flex w-full max-w-[720px] items-center justify-center rounded-lg bg-[rgb(0_0_0/0.35)] p-6">
        <div className="flex w-full max-w-[440px] flex-col gap-3 rounded-lg bg-surface p-5 shadow-lg">
          <span className="text-h6 font-bold">{mm.title || <Placeholder>{T('Title', '標題')}</Placeholder>}</span>
          <span className="whitespace-pre-wrap text-body">{mm.content || <Placeholder>{T('Content', '內容')}</Placeholder>}</span>
          <span className="text-body text-primary underline">{mm.link || T('Link', '連結')}</span>
          <span className="flex justify-end pt-1"><span className="rounded-md bg-primary px-3 py-1.5 text-body font-medium text-on-emphasis">{mm.btn || T('Button', '按鈕')}</span></span>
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
