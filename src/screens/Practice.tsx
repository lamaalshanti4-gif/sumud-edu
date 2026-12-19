import { useEffect, useMemo, useState, type ReactNode } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { Zaytouna, ZaytounaSays } from '../brand/Zaytouna'
import { Screen } from '../components/Layout'
import { Badge, Button, Card, QuestionAudio, praise, retry } from '../components/ui'
import { ln } from '../content/voice'
import { LETTERS, bare, splitLetters, type Letter } from '../content/curriculum'
import { useApp } from '../lib/AppState'
import { bump, getAllProgress, type LetterProgress } from '../lib/db'
import { shuffle } from '../lib/items'
import { leafStates } from '../lib/pedagogy'

/**
 * تدريبات قصيرة واختبارات فورية (المرحلة 4).
 * خمسة أنواع مأخوذة من أنشطة الكتاب: «ندلّ على الحرف»، «نصل»، «نحلّل»، «نكتب الحرف في المكان المناسب».
 * تُبنى الأسئلة من كلمات الكتاب للحروف المفتوحة للطفل فقط (تسلسل المنهاج)، 5 أسئلة في كل جولة (≈ دقيقتان).
 */
type Kind = 'recognize' | 'wordHas' | 'first' | 'missing' | 'count'
export const DRILLS: { k: Kind; title: string; hint: string; icon: string; book: string }[] = [
  { k: 'recognize', title: 'أين الحرف؟', hint: 'تمييز شكل الحرف بين حروف أخرى', icon: '🔍', book: 'ندلّ على الحرف' },
  { k: 'wordHas', title: 'كلمة فيها الحرف', hint: 'إيجاد الكلمة التي تحتوي الحرف', icon: '🧺', book: 'ندلّ على الحرف في الكلمات' },
  { k: 'first', title: 'بأيّ حرف تبدأ؟', hint: 'تحديد أول حرف في الكلمة', icon: '🚪', book: 'نحلّل الكلمة' },
  { k: 'missing', title: 'الحرف الناقص', hint: 'إكمال الكلمة بالحرف المناسب', icon: '🧩', book: 'نكتب الحرف في المكان المناسب' },
  { k: 'count', title: 'كم حرفًا؟', hint: 'تحليل الكلمة إلى حروفها وعدّها', icon: '🔢', book: 'نحلّل الكلمة إلى حروف' },
]
const NUMS = ['', 'واحد', 'اثنان', 'ثلاثة', 'أربعة', 'خمسة', 'ستة', 'سبعة']

interface Q { say: string[]; prompt: string; show: ReactNode; options: string[]; answer: string; big: boolean }
const pick = <T,>(a: T[]) => a[Math.floor(Math.random() * a.length)]

function makeQ(kind: Kind, pool: Letter[]): Q {
  const l = pick(pool)
  const others = (n: number, not: string[]) => shuffle(LETTERS.map((x) => x.char).filter((c) => !not.includes(c))).slice(0, n)
  const poolWords = pool.flatMap((x) => x.words)
  if (kind === 'recognize') return { say: [ln(l.id), 'p:where'], prompt: `أين حرف ${l.name}؟`, show: <span className="letter-xl text-7xl">{l.char}</span>, options: shuffle([l.char, ...others(2, [l.char])]), answer: l.char, big: true }
  if (kind === 'wordHas') {
    const w = pick(l.words)
    const wrong = shuffle(LETTERS.flatMap((x) => x.words).filter((x) => !bare(x).includes(l.char))).slice(0, 2)
    return { say: [ln(l.id), 'q:which_word'], prompt: `أيّ كلمة فيها حرف ${l.name}؟`, show: <span className="letter-xl text-6xl">{l.char}</span>, options: shuffle([w, ...wrong]), answer: w, big: false }
  }
  const w = pick(poolWords)
  const parts = splitLetters(bare(w))
  if (kind === 'first') return { say: ['q:first', `word:${bare(w)}`], prompt: 'بأيّ حرف تبدأ هذه الكلمة؟', show: <span className="letter-xl text-6xl">{w}</span>, options: shuffle([parts[0], ...others(2, [parts[0]])]), answer: parts[0], big: true }
  if (kind === 'missing') {
    const i = Math.floor(Math.random() * parts.length)
    return {
      say: ['q:missing', `word:${bare(w)}`],
      prompt: 'أيّ حرف يكمل الكلمة؟',
      show: <span className="flex flex-wrap justify-center gap-2" dir="rtl">{parts.map((c, k) => (
        <span key={k} className={`letter-xl grid h-20 w-16 place-items-center rounded-2xl text-5xl ${k === i ? 'bg-sun-soft ring-2 ring-gold-500' : 'bg-white ring-1 ring-beige-200'}`}>{k === i ? '؟' : c}</span>))}</span>,
      options: shuffle([parts[i], ...others(2, parts)]), answer: parts[i], big: true,
    }
  }
  const n = parts.length
  const opts = shuffle([...new Set([n, n + 1, Math.max(2, n - 1), n + 2])].slice(0, 3)).map((x) => `${x}`)
  if (!opts.includes(`${n}`)) opts[0] = `${n}`
  return { say: ['q:letters_count', `word:${bare(w)}`], prompt: 'كم حرفًا في هذه الكلمة؟', show: <span className="letter-xl text-6xl">{w}</span>, options: shuffle(opts), answer: `${n}`, big: false }
}

export default function Practice() {
  const [sp, setSp] = useSearchParams()
  const { settings } = useApp()
  const [prog, setProg] = useState<LetterProgress[]>()
  useEffect(() => { getAllProgress().then(setProg).catch(() => setProg([])) }, [])
  const pool = useMemo(() => {
    const st = leafStates(prog ?? [], settings.placementLevel ?? 0)
    const open = LETTERS.filter((l) => st[l.id] !== 'locked')
    return open.length >= 3 ? open : LETTERS.slice(0, 3)
  }, [prog, settings.placementLevel])
  const kindParam = sp.get('t') as Kind | 'mix' | null

  if (!kindParam) return (
    <Screen title="تدريبات قصيرة" resumeLabel="التدريبات القصيرة">
      <div className="space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <ZaytounaSays mood="happy" size={80} say="p:practice">اختر تدريبًا! خمسة أسئلة قصيرة فقط.</ZaytounaSays>
          <Badge source="book" />
        </div>
        <p className="text-ink-soft">الحروف في التدريبات: {pool.map((l) => l.char).join(' ')} — حسب ما فتحته في رحلتك.</p>
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {DRILLS.map((d) => (
            <button key={d.k} onClick={() => setSp({ t: d.k })} className="tap flex items-center gap-4 rounded-3xl bg-white p-5 text-right ring-2 ring-beige-200 hover:ring-olive-500">
              <span className="grid h-16 w-16 shrink-0 place-items-center rounded-2xl bg-olive-100 text-4xl" aria-hidden="true">{d.icon}</span>
              <span><span className="block text-xl font-bold text-olive-900">{d.title}</span><span className="block text-sm text-ink-soft">{d.hint}</span><span className="block text-xs text-gold-700">نشاط الكتاب: {d.book}</span></span>
            </button>
          ))}
          <button onClick={() => setSp({ t: 'mix' })} className="tap flex items-center gap-4 rounded-3xl bg-olive-700 p-5 text-right text-white hover:bg-olive-900">
            <span className="grid h-16 w-16 shrink-0 place-items-center rounded-2xl bg-white/15 text-4xl" aria-hidden="true">🌟</span>
            <span><span className="block text-xl font-bold">اختبار سريع منوّع</span><span className="block text-sm text-beige-100">سؤال من كل نوع</span></span>
          </button>
        </div>
      </div>
    </Screen>
  )
  return <Round key={kindParam + pool.length} kind={kindParam} pool={pool} onExit={() => setSp({})} />
}

function Round({ kind, pool, onExit }: { kind: Kind | 'mix'; pool: Letter[]; onExit: () => void }) {
  const [seed, setSeed] = useState(0)
  const qs = useMemo(() => (kind === 'mix' ? shuffle(DRILLS.map((d) => d.k)) : Array(5).fill(kind)).map((k: Kind) => makeQ(k, pool)),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [kind, pool, seed])
  const [i, setI] = useState(0)
  const [stars, setStars] = useState(0)
  const [tried, setTried] = useState<string[]>([])
  const [msg, setMsg] = useState<{ t: string; ok: boolean }>()
  const [done, setDone] = useState(false)
  const q = qs[i]
  const title = kind === 'mix' ? 'اختبار سريع منوّع' : DRILLS.find((d) => d.k === kind)!.title

  function choose(o: string) {
    if (msg?.ok) return
    if (o !== q.answer) { setTried([...tried, o]); setMsg({ t: retry(), ok: false }); return }
    const s = stars + (tried.length === 0 ? 1 : 0)
    setStars(s); setMsg({ t: praise(), ok: true })
    setTimeout(() => {
      setTried([]); setMsg(undefined)
      if (i + 1 < qs.length) setI(i + 1)
      else { setDone(true); bump('drills_done', 1, s); bump('drill:' + kind, 1, s) }
    }, 1400)
  }
  function again() { setSeed(seed + 1); setI(0); setStars(0); setDone(false) }

  return (
    <Screen title={title} resumeLabel="التدريبات القصيرة">
      {!done ? (
        <div className="space-y-5">
          <div className="flex items-center justify-between">
            <div className="flex gap-1" role="img" aria-label={`السؤال ${i + 1} من ${qs.length}`}>
              {qs.map((_, k) => <span key={k} className={`h-3 w-10 rounded-full ${k < i ? 'bg-olive-500' : k === i ? 'bg-gold-500' : 'bg-beige-200'}`} />)}
            </div>
            <button onClick={onExit} className="tap rounded-2xl px-3 text-olive-700 underline">تدريب آخر</button>
          </div>
          <Card className="text-center">
            <p className="mb-3 text-2xl font-bold text-olive-900">{q.prompt}</p>
            <div className="flex justify-center">{q.show}</div>
            <div className="mt-3"><QuestionAudio key={`${seed}-${i}`} say={i === 0 && kind === 'mix' ? ['p:quiz', ...q.say] : q.say} /></div>
          </Card>
          <div className="grid grid-cols-3 gap-3" role="group" aria-label="الخيارات">
            {q.options.map((o) => {
              const hidden = tried.includes(o), right = msg?.ok && o === q.answer
              return (
                <button key={o} onClick={() => choose(o)} disabled={hidden} aria-hidden={hidden || undefined}
                  className={`tap rounded-3xl py-5 ring-2 transition ${hidden ? 'opacity-25' : ''} ${right ? 'bg-olive-100 ring-olive-700' : 'bg-white ring-beige-200 hover:ring-olive-500'} ${q.big ? 'letter-xl text-6xl' : 'text-3xl font-bold'}`}>
                  {kind === 'count' || q.answer.match(/^\d$/) ? <>{o}<span className="block text-sm font-normal text-ink-soft">{NUMS[+o]}</span></> : o}
                </button>
              )
            })}
          </div>
          <div className="flex min-h-20 items-center justify-center gap-3" aria-live="polite">
            {msg && <><Zaytouna mood={msg.ok ? 'cheer' : 'think'} size={64} /><p className="text-2xl font-bold text-olive-900">{msg.t}</p></>}
          </div>
        </div>
      ) : (
        <div className="space-y-6 text-center">
          <div className="flex justify-center"><Zaytouna mood="cheer" size={140} /></div>
          <p className="text-3xl font-bold text-olive-900">{stars >= 4 ? 'رائع! أنت نجم!' : stars >= 2 ? 'أحسنت! أنت تتقدّم' : 'عمل جميل! كل محاولة تعلّمنا شيئًا'}</p>
          <p className="text-5xl" aria-label={`${stars} نجوم من ${qs.length}`}>{'⭐'.repeat(stars)}<span className="opacity-25">{'⭐'.repeat(qs.length - stars)}</span></p>
          <p className="text-ink-soft">النجمة تُحسب عند الإجابة من أول محاولة.</p>
          <div className="flex flex-wrap justify-center gap-3">
            <Button onClick={again}>جولة جديدة</Button>
            <Button variant="soft" onClick={onExit}>تدريب آخر</Button>
            <Link to="/journey" className="tap inline-flex items-center rounded-2xl bg-white px-6 py-3 text-lg font-bold ring-1 ring-beige-200">رحلتي في التعلم</Link>
          </div>
        </div>
      )}
    </Screen>
  )
}
