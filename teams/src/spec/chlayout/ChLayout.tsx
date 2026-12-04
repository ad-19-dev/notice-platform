// Comparison (2026-12-04): how New message step 1 lays out the channels now that tWorkspace announcement brings its own
// options. A: cards side by side (as now), options in grey frames under the cards. B: one channel per row, its options
// opened under it. Both are live and include the three changes asked for the same day: an In-app notice option
// (inside the apps on tWorkspace), Modal only when Urgent is ticked, and a red urgent Top banner with a warning
// triangle. Nothing here changes the prototype.
import * as React from 'react'
import { Alert, Button, Checkbox, RadioGroup, RadioGroupItem, Tag, cn } from '@qijenchen/design-system'
import { Mail, Megaphone, Monitor, Smartphone, type LucideIcon } from 'lucide-react'
import { Notes, Section, SpecTable } from '../parts'
import { IconBox, Two } from '../../components/ui'

type Ch = 'workspace' | 'push' | 'desktop' | 'email'
interface St { ch: Record<Ch, boolean>; sms: boolean; smsUrgent: boolean; urgent: boolean; app: boolean; banner: boolean; modal: boolean }
const START: St = { ch: { workspace: true, push: true, desktop: false, email: false }, sms: false, smsUrgent: false, urgent: false, app: false, banner: false, modal: false }

const CHS: { k: Ch; name: string; desc: React.ReactNode; icon: LucideIcon }[] = [
  { k: 'workspace', name: 'tWorkspace announcement', desc: 'Post a notice on tWorkspace.', icon: Megaphone },
  { k: 'push', name: 'Mobile notifications', desc: <>Push to the <b className="font-medium">"Device Notifications" App</b> on company iPhones, with optional SMS fallback.</>, icon: Smartphone },
  { k: 'desktop', name: 'Desktop notifications', desc: 'Push to the company Windows PCs.', icon: Monitor },
  { k: 'email', name: 'Email', desc: 'Company mailbox, with formatting and files.', icon: Mail },
]

function useSt() {
  const [s, setS] = React.useState<St>(START)
  const set = (p: Partial<St>) => setS(o => {
    const n = { ...o, ...p }
    // the modal is for urgent announcements only: unticking Urgent takes it away
    if (!n.urgent) n.modal = false
    return n
  })
  const toggle = (k: Ch) => setS(o => ({ ...o, ch: { ...o.ch, [k]: !o.ch[k] } }))
  return { s, set, toggle }
}

// tWorkspace announcement's options: Urgent, then where else it shows. Modal only appears once Urgent is ticked.
function WsOptions({ s, set }: { s: St; set: (p: Partial<St>) => void }) {
  return (
    <div className="flex flex-col gap-3">
      <Checkbox checked={s.urgent} onCheckedChange={v => set({ urgent: !!v })}
        label={<span className="font-semibold">Urgent</span>}
        description="Marked with a red Urgent tag. Urgent announcements can also open as a modal." />
      <div className="border-t border-divider" />
      <span className="flex flex-col gap-0.5">
        <span className="text-body font-semibold">Also show in tWorkspace</span>
        <span className="text-body text-fg-secondary">Optional. The announcement is always posted; pick where else people see it.</span>
      </span>
      <div className="flex flex-col gap-3">
        <Checkbox checked={s.app} onCheckedChange={v => set({ app: !!v })}
          label={<span className="font-semibold">In-app notice</span>}
          description="Shown inside the apps on tWorkspace, such as tKMS, tTask and tChat." />
        <Checkbox checked={s.banner} onCheckedChange={v => set({ banner: !!v })}
          label={<span className="font-semibold">Top banner</span>}
          description="Pinned as a banner at the top of tWorkspace." />
        {s.urgent ? (
          <Checkbox checked={s.modal} onCheckedChange={v => set({ modal: !!v })}
            label={<span><span className="font-semibold">Modal</span> <span className="text-fg-secondary">(urgent only)</span></span>}
            description="Opens in a modal when people open tWorkspace, until they acknowledge it." />
        ) : null}
      </div>
    </div>
  )
}
function MobileOptions({ s, set }: { s: St; set: (p: Partial<St>) => void }) {
  return (
    <div className="flex flex-col gap-3">
      <span className="text-body font-semibold">Delivery method</span>
      <RadioGroup value={s.sms ? 'sms' : 'pns'} onValueChange={v => set({ sms: v === 'sms', ...(v === 'sms' ? {} : { smsUrgent: false }) })} aria-label="Mobile notifications delivery method" className="flex flex-col gap-3">
        <RadioGroupItem value="pns" label={<span className="font-semibold">PNS only</span>} description="Send a push notification via PNS only. No SMS if the device is unreachable." />
        <RadioGroupItem value="sms" label={<span className="inline-flex items-center gap-2"><span className="font-semibold">PNS + SMS fallback</span><Tag size="sm" color="amber">Need ICSD approval</Tag></span>}
          description="PNS is prioritized, with SMS as a backup if the device is unreachable via PNS. (Requires ICSD approval upon submission — takes 3 working days.)" />
      </RadioGroup>
      {/* as in the prototype: urgent send belongs to SMS fallback, one indented checkbox under the second option */}
      {s.sms ? (
        <div className="ml-7">
          <Checkbox checked={s.smsUrgent} onCheckedChange={v => set({ smsUrgent: !!v })} label="It’s urgent: send without waiting for SMS approval" />
        </div>
      ) : null}
    </div>
  )
}
const Frame = ({ children }: { children: React.ReactNode }) => (
  <div className="rounded-lg border border-divider bg-[var(--color-neutral-1)] p-[var(--layout-space-tight)]">{children}</div>
)

// A: cards side by side; the options of every picked channel in grey frames under all the cards
function OptionA() {
  const { s, set, toggle } = useSt()
  return (
    <div className="flex flex-col gap-[var(--layout-space-tight)]">
      <div className="grid gap-[var(--layout-space-tight)] md:grid-cols-2 xl:grid-cols-4">
        {CHS.map(c => {
          const on = s.ch[c.k], id = 'a-' + c.k
          return (
            <label key={c.k} htmlFor={id} className={cn('flex cursor-pointer flex-col gap-3 rounded-lg border p-[var(--layout-space-tight)]', on ? 'border-primary bg-primary-subtle/40' : 'border-border hover:border-border-hover')}>
              <span className="flex items-start gap-3">
                <IconBox icon={c.icon} tone={on ? 'info' : 'neutral'} />
                <Two a={c.name} b={c.desc} strong className="flex-1 [&>span:first-child]:whitespace-normal [&>span:first-child]:font-semibold [&>span:last-child]:whitespace-normal" />
                <Checkbox id={id} checked={on} onCheckedChange={() => toggle(c.k)} aria-label={c.name} />
              </span>
            </label>
          )
        })}
      </div>
      {s.ch.workspace ? <Frame><WsOptions s={s} set={set} /></Frame> : null}
      {s.ch.push ? <Frame><MobileOptions s={s} set={set} /></Frame> : null}
    </div>
  )
}

// B: one channel per row; a picked channel opens its options right under it
function OptionB() {
  const { s, set, toggle } = useSt()
  return (
    // no frame and no dividers (2026-12-04): the rows are just spaced apart
    <div className="flex flex-col gap-1">
      {CHS.map(c => {
        const on = s.ch[c.k], id = 'b-' + c.k, opts = c.k === 'workspace' ? <WsOptions s={s} set={set} /> : c.k === 'push' ? <MobileOptions s={s} set={set} /> : null
        return (
          <div key={c.k}>
            <label htmlFor={id} className="flex cursor-pointer items-start gap-3 px-3 py-3 hover:bg-neutral-hover/50">
              <Checkbox id={id} checked={on} onCheckedChange={() => toggle(c.k)} aria-label={c.name} className="mt-0.5" />
              <IconBox icon={c.icon} tone={on ? 'info' : 'neutral'} />
              <Two a={c.name} b={c.desc} strong className="flex-1 [&>span:first-child]:font-semibold [&>span:last-child]:whitespace-normal" />
            </label>
            {/* its options, indented under its name */}
            {on && opts ? <div className="pb-[var(--layout-space-tight)] pl-[calc(12px+68px)] pr-3"><Frame>{opts}</Frame></div> : null}
          </div>
        )
      })}
    </div>
  )
}

// the Top banner: neutral normally; urgent turns it red with a red warning triangle (the DS Alert has red only with a
// cross-in-circle icon, so this takes the warning variant's triangle and the error colours)
function BannerPreview({ urgent }: { urgent: boolean }) {
  return (
    <div className="flex flex-col overflow-hidden rounded-lg border border-divider bg-surface shadow-sm">
      <Alert placement="fixed" variant={urgent ? 'warning' : 'neutral'}
        className={urgent ? 'border-[var(--error-text)] bg-error-subtle [&_svg.text-warning-text]:!text-error-text' : undefined}
        title={<span className="inline-flex min-w-0 items-center gap-2">{urgent ? <Tag size="sm" color="red" solid className="shrink-0">Urgent</Tag> : null}<span className="truncate">Outlook Mobile App Anomaly Notification</span></span>}
        endContent={<Button size="xs" variant="link">View details</Button>}
        dismissible onDismiss={() => {}} />
      <div className="h-16" aria-hidden />
    </div>
  )
}

export default function ChLayout() {
  return (
    <>
      <div className="spec-top">
        <div className="spec-wrap flex flex-col gap-1 pt-4 pb-3">
          <span className="spec-eyebrow">Message Center · New message 步驟 1 · 比較方案</span>
          <h1 className="spec-h1">通道選擇的排法</h1>
          <span className="text-caption text-fg-secondary">2026/12/04 · 版本 A（tWorkspace announcement 為第四個通道）。兩種排法都可以直接勾選；這頁不影響原型。</span>
        </div>
      </div>
      <main className="spec-wrap spec-main">
        <Section eyebrow="Context" title="為什麼要重新排" lead="通道變成 4 個，tWorkspace announcement 又帶了自己的選項（Urgent、In-app notice、Top banner、Modal），Mobile notifications 也有傳送方式。現在的卡片橫排在寬度不夠時會換行，選項也都堆在卡片下方，看不出屬於哪個通道。">
          <Notes items={[
            { title: '這頁同時放了今天的三個調整', body: '新增「In-app notice」（tKMS、tTask、tChat 等 AP 內嵌公告）；Modal 只有勾了 Urgent 才會出現，取消 Urgent 時 Modal 也一起取消；Urgent 的 Top banner 改成紅色、紅色三角形警示圖示。' },
            { title: '確認後再改回原型', body: '選定排法後，連同上面三個調整一起改進 prototype 的版本 A、B。' },
          ]} />
        </Section>

        <Section eyebrow="Option A" title="A：卡片橫排（現在的做法）" lead="四張卡片並排，勾選後各自的選項放在所有卡片下方的灰框裡（tWorkspace 的在前、Mobile 的在後）。">
          <OptionA />
        </Section>

        <Section eyebrow="Option B" title="B：一個通道一行" lead="通道由上而下列出，勾選後該通道的選項直接展開在它的下方（縮排對齊名稱），選項和通道的關係一眼就看得出來。">
          <OptionB />
        </Section>

        <Section eyebrow="Top banner" title="Top banner：一般與緊急" lead="一般：DS Alert（fixed）的 neutral，沒有圖示。緊急：紅底、紅色三角形警示圖示，文字前有紅色 Urgent 標籤。">
          <div className="flex flex-col gap-[var(--layout-space-tight)]">
            <BannerPreview urgent={false} />
            <BannerPreview urgent />
          </div>
          <Notes items={[
            { title: 'DS 小偏離', body: 'DS 的 Alert 紅色（error）固定配 ⊗ 圖示，三角形只在黃色（warning）。這裡用 warning 的三角形，底色、邊框和圖示換成 error 的紅色 token；要完全照 DS，就是黃色 warning 或紅色 ⊗ 二選一。' },
          ]} />
        </Section>

        <Section eyebrow="Compare" title="比較">
          <SpecTable head={['', 'A：卡片橫排', 'B：一個通道一行']} nowrap={[0]} rows={[
            ['選項和通道的關係', '選項在所有卡片下方，要靠灰框的標題對應', '選項就在通道正下方'],
            ['通道再增加時', '一排放不下就換行，版面高低不齊', '多一行就好'],
            ['一眼看完所有通道', '寬螢幕一排看完', '要往下看幾行，但每行都短'],
            ['勾了多個通道時', '多個灰框疊在卡片下方', '各自展開，順序跟通道一致'],
            ['窄螢幕', '2×2 或一欄', '本來就是一欄'],
            ['和第二步的對應', '第二步是一個通道一張卡、由上而下', '一致：由上而下、同樣的順序'],
          ]} />
        </Section>

        <Section eyebrow="Open questions" title="待確認">
          <Notes items={[
            { title: 'In-app notice 要不要選 AP？', body: '這頁先做成一個勾選框（所有 AP 都顯示）。如果要指定只在 tKMS、tTask 等某些 AP 顯示，勾選後可以再多一個 AP 選單。' },
            { title: 'In-app notice 的內容', body: '它在第二步需要自己的欄位嗎（像 Top banner 只有一行文字），還是直接用公告的標題？' },
          ]} />
        </Section>
      </main>
    </>
  )
}

