import { useEffect, useMemo, useState, type ReactNode } from 'react'
import { Link, Navigate, useNavigate, useParams } from 'react-router-dom'
import { WordPic, type PicId } from '../brand/WordArt'
import { ZaytounaSays } from '../brand/Zaytouna'
import { Screen } from '../components/Layout'
import { TraceCanvas, type TraceResult } from '../components/TraceCanvas'
import { AutoWord, Badge, Button, Card, ListenButton, QuestionAudio, SpeakerIcon, praise, retry } from '../components/ui'
import { bare, letterForms, splitLetters } from '../content/curriculum'
import { countLetter, hasLetter, lessonById, lookalikes, type LessonSpec, type Skill, type WordInfo } from '../content/lessons'
import { useApp } from '../lib/AppState'
import { play, resolveClip } from '../lib/audio'
import { ln } from '../content/voice'
import { bump, getProgress, saveProgress, type LetterProgress } from '../lib/db'
import { shuffle } from '../lib/items'
import { LESSON_STEPS, RULES } from '../lib/pedagogy'

/**
 * المرحلة 6 — صفحة درس موحّدة لكل حروف الكتاب، بنفس تصميم الدرس الأول المتكامل.
 * الأنشطة تُبنى من بيانات الدرس في الكتاب، وتظهر فقط حين يدعمها محتوى الدرس
 * (المقاطع بعد ظهور مدّين على الأقل، والقراءة حين يتضمن الدرس جملًا).
 */
type StepId = 'meet' | 'words' | 'listen' | 'sound' | 'syllables' | 'choose' | 'match' | 'reading' | 'write' | 'drills' | 'quiz'
const STEP_META: Record<StepId, { label: string; icon: string; skill?: Skill }> = {
  meet: { label: 'أتعرّف الحرف', icon: '👀', skill: 'letters' },
  words: { label: 'كلمات الدرس', icon: '🖼️', skill: 'words' },
  listen: { label: 'أستمع وأميّز', icon: '👂', skill: 'phonological' },
  sound: { label: 'صوت الحرف في الصور', icon: '🔊', skill: 'phonological' },
  syllables: { label: 'المقاطع', icon: '🧩', skill: 'syllables' },
  choose: { label: 'أختار الحرف', icon: '👆', skill: 'letters' },
  match: { label: 'أطابق', icon: '🔗', skill: 'words' },
  reading: { label: 'أقرأ الجملة', icon: '📖', skill: 'reading' },
  write: { label: 'أكتب الحرف', icon: '✍️', skill: 'writing' },
  drills: { label: 'تدريبات متنوعة', icon: '🏋️' },
  quiz: { label: 'اختبار قصير', icon: '⭐' },
}
export function stepsFor(s: LessonSpec): StepId[] {
  const out: StepId[] = ['meet', 'words', 'listen']
  if (s.objects.length && s.distractorObjects.length >= 2) out.push('sound')
  if (s.syllables.length >= 2) out.push('syllables')
  out.push('choose', 'match')
  if (s.sentences.length) out.push('reading')
  out.push('write', 'drills', 'quiz')
  return out
}
const key = (id: StepId) => 'lx:' + id
const AR = ['٠', '١', '٢', '٣', '٤', '٥']
type Msg = { t: string; ok: boolean } | undefined

function Feedback({ msg }: { msg: Msg }) {
  return <p aria-live="polite" className={`min-h-[2.5rem] rounded-2xl px-4 py-2 text-center text-xl font-bold ${msg ? (msg.ok ? 'bg-olive-100 text-olive-900' : 'bg-sun-soft text-gold-700') : ''}`}>{msg?.t ?? ''}</p>
}
/** كلمة مع تلوين الحرف المستهدف (بحركته إن وُجدت) */
function Hi({ word, ch, className = '' }: { word: string; ch: string; className?: string }) {
  return <span className={`letter-xl ${className}`}>{splitLetters(word).map((u, i) => <span key={i} className={bare(u) === ch ? 'text-tatreez' : undefined}>{u}</span>)}</span>
}
function Pic({ w, size = 'h-24 w-24', label }: { w: WordInfo; size?: string; label?: string }) {
  return w.pic ? <WordPic id={w.pic as PicId} className={size} label={label} /> : <div className={`${size} grid place-items-center rounded-3xl bg-beige-50 text-4xl`} aria-hidden="true">📝</div>
}

export default function LessonPage() {
  const { id = '' } = useParams()
  const spec = lessonById(id)
  if (!spec) return <Navigate to="/library" replace />
  if (spec.id === 'ra') return <Navigate to="/lesson/ra" replace />
  return <LessonRunner key={spec.id} spec={spec} />
}

function LessonRunner({ spec }: { spec: LessonSpec }) {
  const { settings } = useApp()
  const l = spec.letter
  const steps = useMemo(() => stepsFor(spec), [spec])
  const [prog, setProg] = useState<LetterProgress>()
  const [step, setStep] = useState(0)
  useEffect(() => {
    getProgress(l.id).then((p) => { setProg(p); const i = steps.findIndex((s) => !(key(s) in p.steps)); setStep(i < 0 ? steps.length : i) })
      .catch(() => setProg({ letterId: l.id, steps: {}, mastered: false, errorsInRow: 0, lastSeenSession: 0 }))
  }, [l.id, steps])

  async function done(id: StepId, score: number, extra: Partial<LetterProgress> = {}, flags: Record<string, number> = {}) {
    const base = prog ?? (await getProgress(l.id))
    const p: LetterProgress = { ...base, ...extra, lastSeenSession: settings.sessionCount }
    p.steps = { ...(extra.steps ?? base.steps), ...flags, [key(id)]: Math.max(score, base.steps[key(id)] ?? 0) }
    if (id === 'listen' && !flags['lx:listen_skipped']) delete p.steps['lx:listen_skipped']
    try { await saveProgress(p) } catch { /* يستمر الدرس دون حفظ */ }
    setProg(p); setStep(steps.indexOf(id) + 1)
  }
  if (!prog) return <Screen title={`حرف ${l.name}`}><p role="status">جارٍ تحميل الدرس…</p></Screen>
  const S = steps[step]
  const reached = (i: number) => i <= step || key(steps[i]) in prog.steps
  const finishQuiz = async (stars: number, total: number) => {
    const score = stars / total
    const legacy = Object.fromEntries(LESSON_STEPS.map((s) => [s.id, Math.max(prog.steps[s.id] ?? 0, s.id === 'check' ? score : 1)]))
    await bump('lessons_done', 1, stars); await bump('lesson:' + l.id, 1, stars)
    await done('quiz', score, { steps: { ...prog.steps, ...legacy }, checkScore: Math.max(score, prog.checkScore ?? 0), mastered: prog.mastered || score >= RULES.masteryThreshold, errorsInRow: 0 })
  }
  const common = { spec }
  return (
    <Screen title={`الدرس ${l.lesson}: حرف ${l.name} (${l.char})`} resumeLabel={`الدرس ${l.lesson}: حرف ${l.name}`} wide>
      <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
        <span className="text-ink-soft">«لغتنا الجميلة» · الدرس {l.lesson} · ص {l.page} · <Link to="/library" className="font-bold text-olive-700 underline">📚 مكتبة الدروس</Link></span>
        <span className="flex gap-2"><Badge source="book" /><Badge source="design" /></span>
      </div>
      <nav aria-label="أنشطة الدرس" className="mb-5 grid grid-cols-4 gap-2 sm:grid-cols-6 lg:grid-cols-12">
        {steps.map((s, i) => {
          const isDone = key(s) in prog.steps, m = STEP_META[s]
          return (
            <button key={s} type="button" disabled={!reached(i)} onClick={() => setStep(i)} aria-current={i === step ? 'step' : undefined}
              className={`tap flex flex-col items-center rounded-2xl px-1 py-2 text-xs font-bold ring-2 transition disabled:opacity-40 ${i === step ? 'bg-sun-soft ring-gold-500' : isDone ? 'bg-olive-100 ring-olive-300' : 'bg-white ring-beige-200'}`}>
              <span className="text-xl" aria-hidden="true">{isDone && i !== step ? '✅' : m.icon}</span>{m.label}
            </button>
          )
        })}
        <button type="button" disabled={!(key('quiz') in prog.steps)} onClick={() => setStep(steps.length)}
          className={`tap flex flex-col items-center rounded-2xl px-1 py-2 text-xs font-bold ring-2 disabled:opacity-40 ${step === steps.length ? 'bg-sun-soft ring-gold-500' : 'bg-white ring-beige-200'}`}>
          <span className="text-xl" aria-hidden="true">🏁</span>النهاية
        </button>
      </nav>

      {S === 'meet' && <Meet {...common} onDone={() => done('meet', 1)} />}
      {S === 'words' && <Words {...common} onDone={() => done('words', 1)} />}
      {S === 'listen' && <Listen {...common} onDone={(s, skipped) => done('listen', s, {}, skipped ? { 'lx:listen_skipped': 1 } : {})} />}
      {S === 'sound' && <SoundPics {...common} onDone={(s) => done('sound', s)} />}
      {S === 'syllables' && <Syllables {...common} onDone={(s) => done('syllables', s)} />}
      {S === 'choose' && <Choose {...common} onDone={(s) => done('choose', s)} />}
      {S === 'match' && <Match {...common} onDone={(s) => done('match', s)} />}
      {S === 'reading' && <Reading {...common} onDone={(s) => done('reading', s)} />}
      {S === 'write' && <Write {...common} onDone={(s) => done('write', s)} />}
      {S === 'drills' && <MCQ items={drillItems(spec)} intro="تدريبات متنوعة سريعة على ما تعلّمته." onDone={(st, n) => { bump('drills_done', 1, Math.round((st / n) * 5)); return done('drills', st / n) }} />}
      {S === 'quiz' && <MCQ quiz items={quizItems(spec)} intro="اختبار قصير من خمسة أسئلة. أنت قادر!" onDone={finishQuiz} />}
      {step === steps.length && <Finish spec={spec} prog={prog} onRestart={() => setStep(0)} onRetryQuiz={() => setStep(steps.length - 1)} />}

      <p className="mt-8 text-center text-sm text-ink-soft">للمعلّم/الميسّر: <Link to={`/lesson-audio?l=${spec.id}`} className="font-bold text-olive-700 underline">🎧 تجهيز أصوات هذا الدرس ومراجعتها</Link></p>
    </Screen>
  )
}

type P = { spec: LessonSpec; onDone: (score: number) => void }

/* 1 — أتعرّف الحرف */
function Meet({ spec, onDone }: { spec: LessonSpec; onDone: () => void }) {
  const l = spec.letter, f = letterForms(l.char)
  const [pulse, setPulse] = useState(false)
  const intro = l.introduces
  return (
    <div className="space-y-5">
      <ZaytounaSays mood="happy" size={84} say={['p:meet', ln(l.id)]}>هيّا نتعرّف حرفًا جديدًا: حرف <b>{l.name}</b>!</ZaytounaSays>
      <Card className="text-center">
        <button type="button" onClick={() => { setPulse(true); void play(`name_sound:${l.id}`); setTimeout(() => setPulse(false), 700) }} aria-label={`حرف ${l.name} — المسه لتسمع صوته`}
          className={`letter-xl mx-auto block rounded-[2.5rem] bg-beige-50 px-16 text-[11rem] leading-[1.25] text-olive-900 ring-4 ring-gold-500/60 transition ${pulse ? 'scale-110' : ''}`}>{l.char}</button>
        <div className="mt-5 grid gap-4 sm:grid-cols-2">
          <div className="rounded-3xl bg-olive-100 p-4"><p className="text-ink-soft">اسمُ الحرف</p><p className="letter-xl text-5xl text-olive-900">{l.name}</p></div>
          <div className="rounded-3xl bg-sky-soft p-4"><p className="text-ink-soft">صوتُ الحرف</p><p className="letter-xl text-5xl">{l.char}ْ</p></div>
        </div>
        <div className="mt-3"><ListenButton clipId={`name_sound:${l.id}`} label="اسمع الاسم والصوت" big /></div>
      </Card>
      <Card>
        <h2 className="mb-3 text-lg font-bold">أشكال الحرف في الكلمة</h2>
        <div className="grid grid-cols-2 gap-3 text-center sm:grid-cols-4">
          {([['منفصل', f.isolated], ['في الأول', f.initial], ['في الوسط', f.medial], ['في الآخر', f.final]] as const).map(([lab, x]) => (
            <div key={lab} className="rounded-2xl bg-beige-50 p-2"><div className="letter-xl text-5xl">{x}</div><div className="text-sm text-ink-soft">{lab}</div></div>
          ))}
        </div>
      </Card>
      {intro && <Card className="bg-sun-soft/60"><p className="text-lg">✨ في هذا الدرس من الكتاب نتعرّف أيضًا <b>{intro.label}</b>: <span className="letter-xl text-4xl">{intro.example}</span></p></Card>}
      {l.value && <p className="rounded-2xl bg-sun-soft/60 p-3 text-ink-soft">🌿 قيمة الدرس في الكتاب: {l.value}</p>}
      <Button onClick={onDone} className="w-full text-2xl">التالي ←</Button>
    </div>
  )
}

/* 2 — كلمات الدرس مصوّرة */
function Words({ spec, onDone }: { spec: LessonSpec; onDone: () => void }) {
  const ch = spec.letter.char
  const [seen, setSeen] = useState<Set<string>>(new Set())
  return (
    <div className="space-y-5">
      <ZaytounaSays mood="happy" size={84} say="p:words">هذه كلمات درسنا من الكتاب، وفيها حرف <b>{spec.letter.name}</b>. المس كل بطاقة!</ZaytounaSays>
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {spec.words.map((w) => (
          <Card key={w.word} className={`text-center transition ${seen.has(w.word) ? 'ring-2 ring-olive-500' : ''}`}>
            <button type="button" className="tap block w-full" aria-label={`بطاقة: ${w.word}`} onClick={() => { setSeen((x) => new Set(x).add(w.word)); void play('word:' + w.word) }}>
              <div className="flex justify-center"><Pic w={w} size="h-32 w-32" /></div>
              <p className="mt-2 text-5xl"><Hi word={w.word} ch={ch} /></p>
            </button>
            {w.kind === 'name' && <p className="text-sm text-ink-soft">اسم من أسماء الكتاب</p>}
            <div className="mt-2"><ListenButton clipId={'word:' + w.word} label="استمع" /></div>
          </Card>
        ))}
      </div>
      <p className="text-center text-sm text-ink-soft">الكلمات من الكتاب، والرسوم توضيحية من تصميم المنصة.</p>
      <Button onClick={onDone} disabled={seen.size < spec.words.length} className="w-full text-2xl">{seen.size < spec.words.length ? `المس البطاقات (${seen.size} من ${spec.words.length})` : 'التالي ←'}</Button>
    </div>
  )
}

/* 3 — أستمع وأميّز (تسجيلات معتمدة فقط) */
function Listen({ spec, onDone }: { spec: LessonSpec; onDone: (s: number, skipped?: boolean) => void }) {
  const ch = spec.letter.char
  const pool = useMemo(() => [...spec.words, ...spec.listenDistractors], [spec])
  const [urls, setUrls] = useState<Record<string, string | undefined>>()
  useEffect(() => {
    let on = true
    Promise.all(pool.map((w) => resolveClip('word:' + w.word).then((r) => [w.word, r.state === 'playable' ? r.url : undefined] as const).catch(() => [w.word, undefined] as const)))
      .then((e) => on && setUrls(Object.fromEntries(e)))
    return () => { on = false }
  }, [pool])
  const items = useMemo(() => (urls ? shuffle(pool.filter((w) => urls[w.word])) : []), [urls, pool])
  const [i, setI] = useState(0), [first, setFirst] = useState(0), [tries, setTries] = useState(0), [msg, setMsg] = useState<Msg>(), [rev, setRev] = useState(false)
  if (!urls) return <p role="status">جارٍ تجهيز الأصوات…</p>
  const usable = items.some((w) => hasLetter(w.word, ch)) && items.some((w) => !hasLetter(w.word, ch))
  if (!usable) return (
    <div className="space-y-5">
      <ZaytounaSays mood="think" size={84}>هذا النشاط يحتاج أصواتًا حقيقية لكلمات الدرس.</ZaytounaSays>
      <Card className="space-y-3 bg-sun-soft">
        <p className="text-lg"><b>تسجيلات كلمات هذا النشاط غير متوفرة على هذا الجهاز</b> (لم تُولَّد بعد أو رفضها مراجع). لا نستخدم النطق الآلي للمتصفح لأنه لا يضمن نطقًا فصيحًا صحيحًا.</p>
        <div className="flex flex-wrap gap-3">
          <Link to={`/lesson-audio?l=${spec.id}`} className="tap inline-flex items-center rounded-2xl bg-olive-700 px-6 py-3 text-lg font-bold text-white">🎧 تجهيز الأصوات</Link>
          <Button variant="ghost" onClick={() => { bump('listen_skipped'); onDone(0, true) }}>أكمل الدرس الآن، وأعود لهذا النشاط لاحقًا</Button>
        </div>
      </Card>
    </div>
  )
  const w = items[i], yes = hasLetter(w.word, ch)
  const answer = (a: boolean) => {
    if (rev) return
    if (a === yes) { if (!tries) setFirst(first + 1); setRev(true); setMsg({ t: praise() + (yes ? ` نعم، في «${w.word}» صوت ${spec.letter.name}` : ` صحيح، «${w.word}» ليس فيها ${spec.letter.name}`), ok: true }); }
    else { setTries(tries + 1); setMsg({ t: retry() + ' — استمع مرة أخرى', ok: false }) }
  }
  const next = () => { if (i + 1 >= items.length) return onDone(first / items.length); setI(i + 1); setTries(0); setMsg(undefined); setRev(false) }
  return (
    <div className="space-y-5">
      <ZaytounaSays mood="happy" size={84} say={[ln(spec.letter.id), 'p:listen']} auto={i === 0}>استمع جيدًا: هل تسمع صوت <b>{spec.letter.name}</b> في الكلمة؟</ZaytounaSays>
      <AutoWord id={'word:' + w.word} skip={i === 0} />
      <Card className="space-y-4 text-center">
        <p className="text-ink-soft">الكلمة {i + 1} من {items.length}</p>
        <button type="button" data-word={w.word} onClick={() => void play('word:' + w.word)} className="tap mx-auto flex items-center gap-3 rounded-full bg-sky-soft px-10 py-6 text-2xl font-bold" aria-label="استمع إلى الكلمة"><SpeakerIcon /> استمع إلى الكلمة</button>
        {rev && <div className="flex flex-col items-center"><Pic w={w} size="h-24 w-24" /><span className="text-4xl"><Hi word={w.word} ch={ch} /></span></div>}
        <div className="grid grid-cols-2 gap-4">
          <button type="button" onClick={() => answer(true)} disabled={rev} className="tap rounded-3xl bg-olive-100 p-4 text-2xl font-bold ring-2 ring-olive-300 disabled:opacity-60">👂 نعم، أسمع <span className="letter-xl">{ch}</span></button>
          <button type="button" onClick={() => answer(false)} disabled={rev} className="tap rounded-3xl bg-beige-100 p-4 text-2xl font-bold ring-2 ring-beige-200 disabled:opacity-60">لا أسمعه</button>
        </div>
        <Feedback msg={msg} />
        {rev && <Button onClick={next} className="w-full text-2xl">{i + 1 >= items.length ? 'أنهيت النشاط ←' : 'الكلمة التالية ←'}</Button>}
      </Card>
    </div>
  )
}

/* 4 — صوت الحرف في الصور (وعي صوتي: ينطق الطفل اسم الصورة) */
function SoundPics({ spec, onDone }: P) {
  const ch = spec.letter.char
  const set = useMemo(() => shuffle([...shuffle(spec.objects).slice(0, 2), ...shuffle(spec.distractorObjects).slice(0, 2)]), [spec])
  const [chosen, setChosen] = useState<Set<string>>(new Set()), [checked, setChecked] = useState(false), [misses, setMisses] = useState(0)
  const right = set.filter((w) => chosen.has(w.key) === hasLetter(w.word, ch)).length
  const allRight = right === set.length
  return (
    <div className="space-y-5">
      <ZaytounaSays mood="happy" size={84} say={[ln(spec.letter.id), 'p:sound_pics']}>قل اسم كل صورة بصوت عالٍ، واختر الصور التي في اسمها صوت <b>{spec.letter.name}</b>.</ZaytounaSays>
      <Card className="space-y-4">
        <div className="flex justify-center"><span className="letter-xl rounded-full bg-olive-700 px-8 text-7xl text-white" aria-label={`حرف ${spec.letter.name}`}>{ch}</span></div>
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
          {set.map((w, k) => {
            const on = chosen.has(w.key), verdict = checked ? (on === hasLetter(w.word, ch) ? 'right' : 'wrong') : ''
            return (
              <div key={w.key} className="flex flex-col items-center gap-1">
                <button type="button" data-word={w.key} aria-pressed={on} aria-label={checked ? w.word : `صورة ${k + 1}`} disabled={checked && verdict === 'right' && allRight}
                  onClick={() => { setChosen((c) => { const n = new Set(c); if (n.has(w.key)) n.delete(w.key); else n.add(w.key); return n }); setChecked(false) }}
                  className={`tap relative rounded-3xl p-2 ring-4 transition ${on ? 'bg-olive-100 ring-olive-700' : 'bg-white ring-beige-200'} ${verdict === 'wrong' ? '!ring-gold-500' : ''}`}>
                  <Pic w={w} />{on && <span className="absolute -top-2 -start-2 rounded-full bg-olive-700 px-2 text-white">🔗 {ch}</span>}
                </button>
                {checked && <span className="text-2xl"><Hi word={w.word} ch={ch} /></span>}
                <ListenButton clipId={'word:' + w.word} label="استمع" />
              </div>
            )
          })}
        </div>
        {checked && <Feedback msg={allRight ? { t: praise(false) + ' أحسنت التمييز', ok: true } : { t: 'اقتربت! راجع الصور المحاطة بالذهبي وغيّر اختيارك', ok: false }} />}
        {!checked || !allRight
          ? <Button onClick={() => { setChecked(true); if (!allRight) setMisses(misses + 1); void play(allRight ? 'praise' : 'retry') }} disabled={!chosen.size} className="w-full text-2xl">تحقّق</Button>
          : <Button onClick={() => onDone(misses ? 0.5 : 1)} className="w-full text-2xl">أنهيت النشاط ←</Button>}
      </Card>
    </div>
  )
}

/* 5 — المقاطع: الحرف مع المدود والحركات التي قدّمها الكتاب حتى هذا الدرس */
function Syllables({ spec, onDone }: P) {
  const l = spec.letter
  const rounds = useMemo(() => shuffle(spec.syllables).slice(0, 4).map((t) => ({ t, opts: shuffle([t, ...shuffle(spec.syllables.filter((o) => o.text !== t.text)).slice(0, 3)]) })), [spec])
  const [r, setR] = useState(-1), [wrong, setWrong] = useState<Set<string>>(new Set()), [ok, setOk] = useState(false), [first, setFirst] = useState(0), [msg, setMsg] = useState<Msg>()
  if (r < 0) return (
    <div className="space-y-5">
      <ZaytounaSays mood="happy" size={84} say="p:syl_intro">حرف <b>{l.name}</b> يتغيّر صوته مع المدّ والحركة. انظر واستمع:</ZaytounaSays>
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        {spec.syllables.map((s) => (
          <Card key={s.text} className="text-center"><div className="letter-xl text-6xl text-olive-900">{s.text}</div><p className="text-sm text-ink-soft">{s.label}</p><ListenButton clipId={`syl:${s.text}`} label="استمع" /></Card>
        ))}
      </div>
      <Button onClick={() => setR(0)} className="w-full text-2xl">هيّا نتدرّب ←</Button>
    </div>
  )
  const R = rounds[r]
  const pick = (t: string) => {
    if (ok || wrong.has(t)) return
    if (t === R.t.text) { if (!wrong.size) setFirst(first + 1); setOk(true); setMsg({ t: praise(), ok: true }) }
    else { setWrong(new Set(wrong).add(t)); setMsg({ t: retry(), ok: false }) }
  }
  const next = () => { if (r + 1 >= rounds.length) return onDone(first / rounds.length); setR(r + 1); setWrong(new Set()); setOk(false); setMsg(undefined) }
  return (
    <div className="space-y-5">
      <ZaytounaSays mood="happy" size={84} say={['p:syl_pick', `syl:${R.t.text}`]}>استمع، ثم اختر المقطع الذي تسمعه: حرف <b>{l.name}</b> مع <b>{R.t.label}</b>.</ZaytounaSays>
      <Card className="space-y-4">
        <p className="text-center text-ink-soft">السؤال {r + 1} من {rounds.length}</p>
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
          {R.opts.map((o) => (
            <button key={o.text} type="button" data-opt={o.text} onClick={() => pick(o.text)} disabled={wrong.has(o.text)}
              className={`tap letter-xl rounded-3xl py-4 text-6xl ring-2 ${ok && o.text === R.t.text ? 'bg-olive-100 ring-olive-700' : wrong.has(o.text) ? 'bg-beige-100 opacity-40 ring-beige-200' : 'bg-white ring-beige-200 hover:ring-olive-500'}`}>{o.text}</button>
          ))}
        </div>
        <Feedback msg={msg} />
        {ok && <Button onClick={next} className="w-full text-2xl">{r + 1 >= rounds.length ? 'أنهيت النشاط ←' : 'التالي ←'}</Button>}
      </Card>
    </div>
  )
}

/* 6 — أختار الحرف: بين حروف متشابهة، وداخل كلمات الدرس */
function Choose({ spec, onDone }: P) {
  const ch = spec.letter.char
  const rounds = useMemo(() => [
    { word: '', tiles: shuffle([ch, ...lookalikes(ch)]) }, { word: '', tiles: shuffle([ch, ...lookalikes(ch)]) },
    ...shuffle(spec.words).slice(0, 3).map((w) => ({ word: w.word, tiles: splitLetters(w.word) })),
  ], [spec, ch])
  const [r, setR] = useState(0), [wrong, setWrong] = useState<Set<number>>(new Set()), [ok, setOk] = useState(false), [first, setFirst] = useState(0), [msg, setMsg] = useState<Msg>()
  const R = rounds[r]
  const pick = (k: number) => {
    if (ok || wrong.has(k)) return
    if (bare(R.tiles[k]) === ch) { if (!wrong.size) setFirst(first + 1); setOk(true); setMsg({ t: praise() + ` هذا حرف ${spec.letter.name}`, ok: true }); }
    else { setWrong(new Set(wrong).add(k)); setMsg({ t: retry(), ok: false }) }
  }
  const next = () => { if (r + 1 >= rounds.length) return onDone(first / rounds.length); setR(r + 1); setWrong(new Set()); setOk(false); setMsg(undefined) }
  return (
    <div className="space-y-5">
      <ZaytounaSays mood="happy" size={84} say={R.word ? [ln(spec.letter.id), 'p:find_in_word', 'word:' + R.word] : [ln(spec.letter.id), 'p:where']}>{R.word ? <>المس حرف <b>{spec.letter.name}</b> في كلمة «{R.word}»</> : <>أين حرف <b>{spec.letter.name}</b>؟ انتبه، بعض الحروف تشبهه!</>}</ZaytounaSays>
      <Card className="space-y-4">
        <p className="text-center text-ink-soft">السؤال {r + 1} من {rounds.length}</p>
        <div className="grid grid-cols-4 gap-3 sm:grid-cols-6">
          {R.tiles.map((t, k) => (
            <button key={k} type="button" onClick={() => pick(k)} aria-label={`الحرف ${t}`} data-tile={bare(t)} disabled={wrong.has(k)}
              className={`tap letter-xl rounded-3xl py-4 text-6xl ring-2 transition ${ok && bare(t) === ch ? 'bg-olive-100 ring-olive-700' : wrong.has(k) ? 'bg-beige-100 opacity-40 ring-beige-200' : 'bg-white ring-beige-200 hover:ring-olive-500'}`}>{t}</button>
          ))}
        </div>
        <Feedback msg={msg} />
        {ok && <Button onClick={next} className="w-full text-2xl">{r + 1 >= rounds.length ? 'أنهيت النشاط ←' : 'التالي ←'}</Button>}
      </Card>
    </div>
  )
}

/* 7 — أطابق: صورة ↔ كلمة (أو كلمة ↔ الكلمة نفسها حين لا تكفي الصور المميِّزة) */
function Match({ spec, onDone }: P) {
  const ch = spec.letter.char
  const pairs = useMemo(() => {
    const seenPic = new Set<string>()
    const withPic = spec.words.filter((w) => w.pic && !seenPic.has(w.pic) && seenPic.add(w.pic))
    return withPic.length >= 2 ? { mode: 'pic' as const, items: withPic } : { mode: 'word' as const, items: spec.words }
  }, [spec])
  const left = useMemo(() => shuffle(pairs.items), [pairs]), right = useMemo(() => shuffle(pairs.items.map((w) => w.word)), [pairs])
  const [sel, setSel] = useState<string>(), [paired, setPaired] = useState<Set<string>>(new Set()), [misses, setMisses] = useState(0), [msg, setMsg] = useState<Msg>()
  const pickRight = (word: string) => {
    if (!sel) { setMsg({ t: pairs.mode === 'pic' ? 'اختر صورة أولًا، ثم كلمتها' : 'اختر كلمة من اليمين أولًا', ok: false }); return }
    if (paired.has(word)) return
    if (sel === word) { setPaired(new Set(paired).add(word)); setSel(undefined); setMsg({ t: praise(), ok: true }) }
    else { setMisses(misses + 1); setMsg({ t: retry(), ok: false }) }
  }
  const all = paired.size === pairs.items.length
  return (
    <div className="space-y-5">
      <ZaytounaSays mood="happy" size={84} say={pairs.mode === 'pic' ? 'p:match_pic' : 'p:match_word'}>{pairs.mode === 'pic' ? 'صِل كل صورة بكلمتها: المس الصورة، ثم المس كلمتها.' : 'صِل كل كلمة بالكلمة نفسها: المس كلمة من اليمين، ثم مثيلتها.'}</ZaytounaSays>
      <Card>
        <div className="grid grid-cols-2 gap-6">
          <div className="space-y-3" role="group" aria-label="اليمين">
            {left.map((w, k) => (
              <button key={w.word} type="button" data-left={w.word} disabled={paired.has(w.word)} onClick={() => { setSel(w.word); setMsg(undefined) }} aria-pressed={sel === w.word}
                aria-label={pairs.mode === 'pic' ? `صورة ${paired.has(w.word) ? w.word : k + 1}` : w.word}
                className={`tap flex w-full items-center justify-center rounded-3xl p-2 ring-4 transition ${paired.has(w.word) ? 'bg-olive-100 ring-olive-500' : sel === w.word ? 'bg-sun-soft ring-gold-500' : 'bg-white ring-beige-200'}`}>
                {pairs.mode === 'pic' ? <Pic w={w} /> : <span className="py-3 text-4xl"><Hi word={w.word} ch={ch} /></span>}{paired.has(w.word) && <span className="ms-2 text-2xl">✅</span>}
              </button>
            ))}
          </div>
          <div className="flex flex-col justify-around gap-3" role="group" aria-label="اليسار">
            {right.map((wd) => (
              <button key={wd} type="button" data-right={wd} disabled={paired.has(wd)} onClick={() => pickRight(wd)}
                className={`tap rounded-3xl py-4 text-4xl ring-4 ${paired.has(wd) ? 'bg-olive-100 ring-olive-500' : 'bg-white ring-beige-200 hover:ring-olive-500'}`}><span className="letter-xl">{wd}</span></button>
            ))}
          </div>
        </div>
        <Feedback msg={msg} />
        {all && <Button onClick={() => onDone(Math.max(0, 1 - misses / pairs.items.length))} className="w-full text-2xl">أنهيت النشاط ←</Button>}
      </Card>
    </div>
  )
}

/* 8 — أقرأ الجملة: جمل الدرس من الكتاب، ثم ترتيب كلماتها */
function Reading({ spec, onDone }: P) {
  const ch = spec.letter.char
  const [i, setI] = useState(0), [built, setBuilt] = useState<string[]>([]), [misses, setMisses] = useState(0), [total, setTotal] = useState(0), [msg, setMsg] = useState<Msg>()
  const s = spec.sentences[i], parts = s.text.split(' ')
  const bank = useMemo(() => shuffle(parts.map((w, k) => ({ w, k }))), [s.text]) // eslint-disable-line react-hooks/exhaustive-deps
  const done = built.length === parts.length
  const tap = (w: string, k: number) => {
    if (done || built.includes(String(k))) return
    if (parts[built.length] === w) { const n = [...built, String(k)]; setBuilt(n); setMsg(n.length === parts.length ? { t: praise() + ' قرأتَ الجملة ورتّبتها', ok: true } : undefined); }
    else { setMisses(misses + 1); setMsg({ t: retry() + ' — ابدأ من أول الجملة (من اليمين)', ok: false }) }
  }
  const next = () => {
    const t = total + misses
    if (i + 1 >= spec.sentences.length) return onDone(Math.max(0, 1 - t / (spec.sentences.length * 2)))
    setTotal(t); setI(i + 1); setBuilt([]); setMisses(0); setMsg(undefined)
  }
  return (
    <div className="space-y-5">
      <ZaytounaSays mood="happy" size={84} say="p:reading" auto={i === 0}>اقرأ الجملة من الكتاب، ثم رتّب كلماتها بالترتيب نفسه.</ZaytounaSays>
      <Card className="space-y-4 text-center">
        <p className="text-ink-soft">الجملة {i + 1} من {spec.sentences.length} · ص {s.page} في الكتاب</p>
        <p className="text-5xl leading-relaxed">{parts.map((w, k) => <span key={k}>{k > 0 && ' '}<Hi word={w} ch={ch} /></span>)}</p>
        <ListenButton clipId={`sentence:${s.text}`} label="استمع إلى الجملة" />
        <div className="min-h-[4.5rem] rounded-3xl bg-beige-50 p-3 text-4xl ring-2 ring-dashed ring-beige-200" aria-label="الجملة التي رتّبتها" role="status">
          <span className="letter-xl">{built.map((k) => parts[+k]).join(' ')}</span>
        </div>
        <div className="flex flex-wrap justify-center gap-3">
          {bank.map(({ w, k }) => (
            <button key={k} type="button" data-wordtile={w} onClick={() => tap(w, k)} disabled={built.includes(String(k))}
              className="tap letter-xl rounded-3xl bg-white px-6 py-3 text-4xl ring-2 ring-beige-200 hover:ring-olive-500 disabled:opacity-30">{w}</button>
          ))}
        </div>
        <Feedback msg={msg} />
        {done && <Button onClick={next} className="w-full text-2xl">{i + 1 >= spec.sentences.length ? 'أنهيت النشاط ←' : 'الجملة التالية ←'}</Button>}
      </Card>
    </div>
  )
}

/* 9 — أكتب الحرف */
function Write({ spec, onDone }: P) {
  const l = spec.letter
  const [ok, setOk] = useState(0), [k, setK] = useState(0), [msg, setMsg] = useState<Msg>()
  const result = (r: TraceResult) => {
    if (r === 'ok') { setOk(ok + 1); setMsg({ t: praise() + ` كتبتَ حرف ${l.name}`, ok: true }); bump('letters_traced'); bump('trace:' + l.id) }
    else setMsg({ t: r === 'more' ? 'جميل! أكمل المرور على باقي الحرف' : 'حاول أن تبقى فوق الحرف الباهت، أنت قريب!', ok: false })
  }
  return (
    <div className="space-y-5">
      <ZaytounaSays mood="happy" size={84} say={[ln(l.id), 'p:write']}>مرّر إصبعك ببطء فوق حرف <b>{l.name}</b>.</ZaytounaSays>
      <div className="grid items-start gap-6 md:grid-cols-[minmax(0,380px)_1fr]">
        <TraceCanvas char={l.char} label={`لوحة الكتابة: مرّر إصبعك فوق حرف ${l.name}`} onResult={result} resetKey={k} />
        <div className="space-y-4">
          <Feedback msg={msg} />
          <p className="text-lg">كتبتَ الحرف بنجاح: <b>{ok}</b> {ok >= 2 ? '🌟🌟' : ok === 1 ? '🌟' : ''}</p>
          {ok > 0 && <Button variant="soft" onClick={() => { setK(k + 1); setMsg(undefined) }}>اكتبه مرة أخرى</Button>}
          <Button onClick={() => onDone(Math.min(1, ok / 2 + 0.5))} disabled={!ok} className="w-full text-2xl">{ok ? 'التالي ←' : 'اكتب الحرف أولًا'}</Button>
          <button type="button" onClick={() => onDone(0.5)} className="text-sm text-ink-soft underline">للميسّر: الطفل لا يستطيع اللمس الدقيق — أشار إلى الحرف وسمّاه (بديل تعبير)</button>
        </div>
      </div>
    </div>
  )
}

/* 10/11 — أسئلة اختيار من متعدد: تدريبات متنوعة، واختبار قصير */
interface Opt { v: string; pic?: WordInfo }
interface Item { prompt: ReactNode; answer: string; options: Opt[]; pic?: WordInfo; shown?: string; say?: string[] }
const missingWord = (w: string, ch: string) => { const u = splitLetters(w); const k = u.findIndex((x) => bare(x) === ch); return u.map((x, i) => (i === k ? '…' : x)).join('') }

function drillItems(s: LessonSpec): Item[] {
  const ch = s.letter.char, nm = s.letter.name
  const w = shuffle(s.words)
  const cWords = shuffle([...s.words, ...s.objects].filter((x, i, a) => a.findIndex((y) => y.key === x.key) === i))
  const look = lookalikes(ch, 2)
  const items: Item[] = []
  const L = ln(s.letter.id)
  for (const x of w.slice(0, 2)) items.push({ prompt: 'أكمل الكلمة بالحرف الناقص:', shown: missingWord(x.word, ch), pic: x.kind === 'object' ? x : undefined, answer: ch, options: shuffle([ch, ...look]).map((v) => ({ v })), say: ['q:missing', 'word:' + x.word] })
  for (const x of cWords.slice(0, 2)) { const n = countLetter(x.word, ch); items.push({ prompt: <>كم مرة ورد حرف {nm} في كلمة «{x.word}»؟</>, answer: AR[n], options: ['١', '٢', '٣'].map((v) => ({ v })), say: [L, 'q:count', 'word:' + x.word] }) }
  for (const x of w.slice(-2)) items.push({ prompt: <>في أيّ كلمة حرف {nm}؟</>, answer: x.word, options: shuffle([x, ...shuffle(s.distractorWords).slice(0, 2)]).map((o) => ({ v: o.word })), say: [L, 'q:which_word'] })
  return shuffle(items)
}
function quizItems(s: LessonSpec): Item[] {
  const ch = s.letter.char, nm = s.letter.name
  const w = shuffle(s.words)
  const L = ln(s.letter.id)
  const items: Item[] = [{ prompt: <>أيّ هذه حرف {nm}؟</>, answer: ch, options: shuffle([ch, ...lookalikes(ch)]).map((v) => ({ v })), say: [L, 'p:where'] }]
  if (s.objects.length && s.distractorObjects.length >= 2) {
    const o = shuffle(s.objects)[0]
    items.push({ prompt: <>أيّ صورة في اسمها صوت {nm}؟</>, answer: o.key, options: shuffle([o, ...shuffle(s.distractorObjects).slice(0, 2)]).map((x) => ({ v: x.key, pic: x })), say: [L, 'q:which_pic'] })
  } else items.push({ prompt: <>في أيّ كلمة حرف {nm}؟</>, answer: w[1 % w.length].word, options: shuffle([w[1 % w.length], ...shuffle(s.distractorWords).slice(0, 2)]).map((o) => ({ v: o.word })), say: [L, 'q:which_word'] })
  items.push({ prompt: 'أكمل الكلمة بالحرف الناقص:', shown: missingWord(w[0].word, ch), answer: ch, options: shuffle([ch, ...lookalikes(ch, 2)]).map((v) => ({ v })), say: ['q:missing', 'word:' + w[0].word] })
  items.push({ prompt: <>في أيّ كلمة حرف {nm}؟</>, answer: w[w.length - 1].word, options: shuffle([w[w.length - 1], ...shuffle(s.distractorWords).slice(0, 2)]).map((o) => ({ v: o.word })), say: [L, 'q:which_word'] })
  if (s.syllables.length >= 2) { const t = shuffle(s.syllables)[0]; items.push({ prompt: <>أين حرف {nm} مع {t.label}؟</>, answer: t.text, options: shuffle([t, ...shuffle(s.syllables.filter((x) => x.text !== t.text)).slice(0, 2)]).map((x) => ({ v: x.text })), say: ['p:syl_pick', 'syl:' + t.text] }) }
  else { const x = w[0]; items.push({ prompt: <>كم مرة ورد حرف {nm} في كلمة «{x.word}»؟</>, answer: AR[countLetter(x.word, ch)], options: ['١', '٢', '٣'].map((v) => ({ v })), say: [L, 'q:count', 'word:' + x.word] }) }
  return items
}

function MCQ({ items: initial, intro, quiz = false, onDone }: { items: Item[]; intro: string; quiz?: boolean; onDone: (stars: number, total: number) => void | Promise<void> }) {
  const items = useMemo(() => initial, []) // eslint-disable-line react-hooks/exhaustive-deps
  const [i, setI] = useState(0), [wrong, setWrong] = useState<Set<string>>(new Set()), [state, setState] = useState<'ask' | 'right' | 'shown'>('ask'), [stars, setStars] = useState(0), [msg, setMsg] = useState<Msg>()
  const q = items[i]
  const pick = (v: string) => {
    if (state !== 'ask' || wrong.has(v)) return
    if (v === q.answer) { if (!wrong.size) setStars(stars + 1); setState('right'); setMsg({ t: praise() + (wrong.size ? '' : ' ⭐'), ok: true }) }
    else { const n = new Set(wrong).add(v); setWrong(n); if (n.size >= 2) { setState('shown'); setMsg({ t: 'لا بأس! هذا هو الجواب الصحيح، تذكّره معي', ok: false }); void play('fb:shown') } else { setMsg({ t: retry(), ok: false }) } }
  }
  const next = () => { if (i + 1 >= items.length) return void onDone(stars, items.length); setI(i + 1); setWrong(new Set()); setState('ask'); setMsg(undefined) }
  return (
    <div className="space-y-5">
      <ZaytounaSays mood={quiz ? 'think' : 'happy'} size={84} say={quiz ? 'p:quiz' : 'p:drills'} auto={false}>{intro}</ZaytounaSays>
      <Card className="space-y-4">
        <div className="flex items-center justify-between"><span className="text-ink-soft">{quiz ? 'السؤال' : 'التدريب'} {i + 1} من {items.length}</span><span aria-label={`النجوم ${stars}`}>{'⭐'.repeat(stars) || '☆'}</span></div>
        <h2 className="text-center text-2xl font-bold">{q.prompt}</h2>
        {q.say && <QuestionAudio key={i} say={i === 0 ? [quiz ? 'p:quiz' : 'p:drills', ...q.say] : q.say} />}
        {(q.pic || q.shown) && <div className="flex flex-col items-center">{q.pic && <Pic w={q.pic} size="h-28 w-28" />}{q.shown && <span className="letter-xl text-5xl">{q.shown}</span>}</div>}
        <div className={`grid gap-3 ${q.options.length >= 4 ? 'grid-cols-4' : 'grid-cols-3'}`}>
          {q.options.map((o, k) => {
            const show = state !== 'ask' && o.v === q.answer
            return (
              <button key={o.v} type="button" data-opt={o.v} onClick={() => pick(o.v)} disabled={wrong.has(o.v) || state !== 'ask'} aria-label={o.pic ? `صورة ${k + 1}` : o.v}
                className={`tap flex items-center justify-center rounded-3xl p-3 ring-4 transition ${show ? 'bg-olive-100 ring-olive-700' : wrong.has(o.v) ? 'bg-beige-100 opacity-40 ring-beige-200' : 'bg-white ring-beige-200 hover:ring-olive-500'}`}>
                {o.pic ? <Pic w={o.pic} /> : <span className={`letter-xl ${o.v.length > 2 ? 'text-4xl' : 'text-6xl'}`}>{o.v}</span>}
              </button>
            )
          })}
        </div>
        <Feedback msg={msg} />
        {state !== 'ask' && <Button onClick={next} className="w-full text-2xl">{i + 1 >= items.length ? (quiz ? 'أنهيت الاختبار ←' : 'أنهيت التدريبات ←') : 'التالي ←'}</Button>}
      </Card>
    </div>
  )
}

/* النهاية */
function Finish({ spec, prog, onRestart, onRetryQuiz }: { spec: LessonSpec; prog: LetterProgress; onRestart: () => void; onRetryQuiz: () => void }) {
  const nav = useNavigate()
  const l = spec.letter
  const stars = Math.round((prog.steps[key('quiz')] ?? 0) * 5)
  return (
    <div className="space-y-5 text-center">
      <ZaytounaSays mood="cheer" size={110} say={prog.mastered ? 'p:mastered' : 'p:finish'}>{prog.mastered ? `رائع! أتقنتَ حرف ${l.name} 🎉` : `أحسنت! أنهيت درس حرف ${l.name}، وسنتدرّب عليه أكثر في المراجعة`}</ZaytounaSays>
      <Card className="space-y-3">
        <p className="text-5xl" aria-label={`حصلت على ${stars} من 5 نجوم`}>{'⭐'.repeat(stars)}{'☆'.repeat(5 - stars)}</p>
        <p className="text-lg">حفظنا تقدّمك على هذا الجهاز ✅ {prog.mastered ? `— حرف ${l.name} متقن` : ''}</p>
        {'lx:listen_skipped' in prog.steps && <p className="text-sm text-gold-700">نشاط الاستماع لم يُنجز بعد لأن تسجيلاته لم تُعتمد — يمكنك العودة إليه من شريط الأنشطة.</p>}
      </Card>
      {spec.next && <Button onClick={() => nav(spec.next!.path)} className="w-full text-2xl">{spec.next.label} ←</Button>}
      <div className="flex flex-wrap justify-center gap-3">
        <Button variant="soft" onClick={onRetryQuiz}>أعد الاختبار</Button>
        <Button variant="ghost" onClick={onRestart}>أعد الدرس من البداية</Button>
        <Link to="/library" className="tap inline-flex items-center rounded-2xl bg-white px-6 py-3 text-lg font-bold ring-1 ring-beige-200">📚 مكتبة الدروس</Link>
      </div>
    </div>
  )
}
