import { useEffect, useState, type ButtonHTMLAttributes, type ReactNode } from 'react'
import { Link } from 'react-router-dom'
import { autoPlay, keyOf, play, resolveClip, stop, usePlayer, type ClipState } from '../lib/audio'
import { PRAISE_LINES, RETRY_LINES } from '../content/voice'

type Variant = 'primary' | 'soft' | 'ghost' | 'gold'
const VARIANTS: Record<Variant, string> = {
  primary: 'bg-olive-700 text-white hover:bg-olive-900',
  soft: 'bg-olive-100 text-olive-900 hover:bg-olive-300/60',
  ghost: 'bg-white text-ink ring-1 ring-beige-200 hover:bg-beige-100',
  gold: 'bg-gold-500 text-ink hover:brightness-95',
}
export function Button({ variant = 'primary', className = '', ...p }: ButtonHTMLAttributes<HTMLButtonElement> & { variant?: Variant }) {
  return <button {...p} className={`tap inline-flex items-center justify-center gap-2 rounded-2xl px-6 py-3 text-lg font-bold transition disabled:opacity-50 ${VARIANTS[variant]} ${className}`} />
}
export function LinkButton({ to, variant = 'primary', className = '', children }: { to: string; variant?: Variant; className?: string; children: ReactNode }) {
  return <Link to={to} className={`tap inline-flex items-center justify-center gap-2 rounded-2xl px-6 py-3 text-lg font-bold transition ${VARIANTS[variant]} ${className}`}>{children}</Link>
}
export function Card({ children, className = '' }: { children: ReactNode; className?: string }) {
  return <section className={`rounded-[var(--radius-card)] bg-white p-5 shadow-sm ring-1 ring-beige-200 ${className}`}>{children}</section>
}
export function Badge({ source }: { source: 'book' | 'design' }) {
  return source === 'book'
    ? <span className="rounded-full bg-olive-100 px-3 py-0.5 text-sm text-olive-900">من الكتاب</span>
    : <span className="rounded-full bg-sun-soft px-3 py-0.5 text-sm text-gold-700">إضافة تصميمية</span>
}
export function Steps({ total, current, labels }: { total: number; current: number; labels?: string[] }) {
  return (
    <ol className="flex items-center gap-2" aria-label="خطوات الدرس">
      {Array.from({ length: total }, (_, i) => (
        <li key={i} aria-current={i === current ? 'step' : undefined} title={labels?.[i]}
          className={`h-3 flex-1 rounded-full ${i < current ? 'bg-olive-500' : i === current ? 'bg-gold-500' : 'bg-beige-200'}`}>
          <span className="sr-only">{labels?.[i]} {i < current ? '(تمّت)' : i === current ? '(الآن)' : ''}</span>
        </li>
      ))}
    </ol>
  )
}

const CLIP_MSG: Record<Exclude<ClipState, 'playable'>, string> = {
  pending_review: 'التسجيل بانتظار المراجعة — يقرؤه الميسّر',
  missing_file: 'التسجيل غير مضاف بعد — يقرؤه الميسّر',
  rejected: 'التسجيل مرفوض — يقرؤه الميسّر',
  none: 'لا يوجد تسجيل — يقرؤه الميسّر',
}

/** حالة تسجيل أو سلسلة تسجيلات (للزر) */
function useClipState(ids: string[]) {
  const k = ids.join('+')
  const [st, setSt] = useState<ClipState | 'loading'>('loading')
  useEffect(() => {
    let on = true
    Promise.all(ids.map((id) => resolveClip(id).catch(() => null))).then((rs) => {
      if (!on) return
      setSt(rs.some((r) => r?.state === 'playable') ? 'playable' : (rs.find((r) => r)?.state ?? 'none'))
    })
    return () => { on = false }
  }, [k]) // eslint-disable-line react-hooks/exhaustive-deps
  return st
}

/**
 * زر الصوت الموحّد في المنصة: تشغيل ▶ / إيقاف ■ / إعادة الاستماع ↻.
 * - `clip` معرّف تسجيل أو سلسلة معرّفات تُشغَّل متتابعة (مثل: «حرف الراء» ثم التعليمة).
 * - لا يُشغَّل إلا MP3 محفوظ مسبقًا؛ إن لم يتوفر يظهر الزر معطّلًا مع توضيح صادق (بلا نطق آلي من المتصفح).
 */
export function AudioButton({ clip, label = 'استمع', big = false, compact = false, className = '' }: { clip: string | string[]; label?: string; big?: boolean; compact?: boolean; className?: string }) {
  const ids = Array.isArray(clip) ? clip : [clip]
  const key = keyOf(ids)
  const st = useClipState(ids)
  const p = usePlayer()
  const [heard, setHeard] = useState(false)
  const active = p.key === key && p.status !== 'idle'
  const playable = st === 'playable'
  const go = () => { setHeard(true); void play(ids, { key }) }
  const size = compact ? 'px-3 py-1.5 text-base' : big ? 'px-7 py-4 text-xl' : 'px-5 py-2 text-lg'
  return (
    <span className={`inline-flex flex-col items-center gap-1 ${className}`} data-audio={key} data-audio-state={active ? 'playing' : st}>
      <span className="inline-flex items-center gap-2">
        <button type="button" disabled={!playable} onClick={() => (active ? stop() : go())} aria-pressed={active}
          aria-label={!playable ? `${label} — ${st === 'loading' ? '' : CLIP_MSG[st]}` : active ? `إيقاف: ${label}` : label}
          className={`tap inline-flex items-center gap-2 rounded-full ${size} font-bold transition ${active ? 'bg-olive-700 text-white' : playable ? 'bg-sky-soft text-ink hover:brightness-95' : 'bg-beige-100 text-ink-soft'} disabled:cursor-not-allowed`}>
          {active ? <StopIcon /> : <SpeakerIcon />} {compact ? (active ? 'إيقاف' : label) : active ? 'إيقاف' : label}
        </button>
        {playable && heard && !active && (
          <button type="button" onClick={go} aria-label={`أعد الاستماع: ${label}`} title="أعد الاستماع"
            className="tap grid h-11 w-11 place-items-center rounded-full bg-white text-xl ring-2 ring-sky-soft hover:bg-sky-soft/50"><ReplayIcon /></button>
        )}
      </span>
      {!playable && st !== 'loading' && !compact && <span className="text-xs text-ink-soft">{CLIP_MSG[st]}</span>}
    </span>
  )
}
/** زر استماع (اسم قديم يُستخدم في الشاشات) */
export function ListenButton({ clipId, label = 'استمع', big = false }: { clipId: string | string[]; label?: string; big?: boolean }) {
  return <AudioButton clip={clipId} label={label} big={big} />
}
/** تنبيه مرئي حين يتعذّر تشغيل تسجيل دون اتصال (البديل الصوتي يُشغَّل تلقائيًا) */
export function AudioFallbackNotice() {
  const p = usePlayer()
  if (!p.fallback) return null
  return <p role="status" className="fixed inset-x-4 bottom-4 z-50 mx-auto max-w-md rounded-2xl bg-sun-soft px-4 py-3 text-center font-bold text-gold-700 shadow-lg ring-1 ring-gold-500">🔇 {p.fallback}</p>
}
export function StopIcon() {
  return <svg width="22" height="22" viewBox="0 0 24 24" aria-hidden="true"><rect x="6" y="6" width="12" height="12" rx="2" fill="currentColor" /></svg>
}
export function ReplayIcon() {
  return <svg width="22" height="22" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 5a7 7 0 1 1-6.6 4.7" stroke="currentColor" strokeWidth="2.4" fill="none" strokeLinecap="round" /><path d="M4 4v5h5" stroke="currentColor" strokeWidth="2.4" fill="none" strokeLinecap="round" strokeLinejoin="round" /></svg>
}
export function SpeakerIcon() {
  return <svg width="24" height="24" viewBox="0 0 24 24" aria-hidden="true" className="-scale-x-100"><path d="M4 9h4l5-4v14l-5-4H4z" fill="currentColor" /><path d="M16 8a5 5 0 0 1 0 8M18.5 5.5a8.5 8.5 0 0 1 0 13" stroke="currentColor" strokeWidth="2" fill="none" strokeLinecap="round" /></svg>
}

/**
 * تغذية راجعة إيجابية فقط — لا عقوبات ولا أصوات مزعجة ولا ألوان حمراء.
 * praise() و retry() تعيدان النص وتشغّلان تسجيله المطابق (النص المعروض = المنطوق).
 * تُستدعى داخل معالجات الأحداث فقط، لا أثناء الرسم.
 */
const pickOne = <T,>(a: T[]) => a[Math.floor(Math.random() * a.length)]
export function praise(speak = true) { const x = pickOne(PRAISE_LINES); if (speak) void play(x.id); return x.show }
export function retry(speak = true) { const x = pickOne(RETRY_LINES); if (speak) void play(x.id); return x.show }

/** سؤال منطوق: يُقرأ تلقائيًا عند ظهوره، مع زر إعادة الاستماع */
export function QuestionAudio({ say, label = 'اسمع السؤال' }: { say: string[]; label?: string }) {
  const k = keyOf(say)
  useEffect(() => { autoPlay(say) }, [k]) // eslint-disable-line react-hooks/exhaustive-deps
  return <div className="flex justify-center"><AudioButton clip={say} label={label} compact /></div>
}
/** يشغّل تسجيلًا تلقائيًا عند تغيّره (مثل كلمة نشاط الاستماع الجديدة) */
export function AutoWord({ id, skip = false }: { id: string; skip?: boolean }) {
  useEffect(() => { if (!skip) autoPlay(id) }, [id, skip])
  return null
}
