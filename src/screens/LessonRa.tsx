import { useEffect, useMemo, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { LessonArt } from '../brand/LessonArt'
import { ZaytounaSays } from '../brand/Zaytouna'
import { Screen } from '../components/Layout'
import { TraceCanvas, type TraceResult } from '../components/TraceCanvas'
import { AutoWord, Badge, Button, Card, ListenButton, QuestionAudio, SpeakerIcon, praise, retry } from '../components/ui'
import { letterById, splitLetters } from '../content/curriculum'
import { EXAMPLES, L1, LESSON1_STEPS, LISTEN, LOOKALIKES, type ArtId, type L1Step, type PicWord } from '../content/lesson1'
import { useApp } from '../lib/AppState'
import { play, resolveClip } from '../lib/audio'
import { bump, getProgress, saveProgress, type LetterProgress } from '../lib/db'
import { shuffle } from '../lib/items'
import { LESSON_STEPS, RULES } from '../lib/pedagogy'

/**
 * المرحلة 5 — الدرس التفاعلي الأول المتكامل: حرف الراء (الدرس 1 في الكتاب، ص 17).
 * سبعة أنشطة قصيرة متتابعة، يُحفظ التقدّم بعد كل نشاط محليًا (IndexedDB) فيُستأنف الدرس من حيث توقف الطفل.
 * الصوت: تسجيلات ElevenLabs المعتمدة بشريًا فقط — لا نطق آلي من المتصفح.
 */
const NEXT = letterById('dal')!
const stepKey = (id: L1Step) => 'l1:' + id

/** يشغّل التسجيل المحفوظ (يُتجاهل بهدوء إن لم يتوفر) */
function playIfApproved(clipId: string) { void play(clipId) }
function useClipStates(ids: string[]) {
  const [st, setSt] = useState<Record<string, string | undefined>>()
  const key = ids.join('|')
  useEffect(() => {
    let on = true
    Promise.all(ids.map((id) => resolveClip(id).then((r) => [id, r.state === 'playable' ? r.url : undefined] as const).catch(() => [id, undefined] as const)))
      .then((e) => { if (on) setSt(Object.fromEntries(e)) })
    return () => { on = false }
  }, [key]) // eslint-disable-line react-hooks/exhaustive-deps
  return st
}

/** الكلمة مع تلوين حرف الراء */
function RaWord({ word, className = '' }: { word: string; className?: string }) {
  return (
    <span className={`letter-xl ${className}`}>
      {[...word].map((ch, i) => <span key={i} className={ch === 'ر' ? 'text-tatreez' : undefined}>{ch}</span>)}
    </span>
  )
}

function Feedback({ msg }: { msg?: { t: string; ok: boolean } }) {
  return (
    <p aria-live="polite" className={`min-h-[2.5rem] rounded-2xl px-4 py-2 text-center text-xl font-bold ${msg ? (msg.ok ? 'bg-olive-100 text-olive-900' : 'bg-sun-soft text-gold-700') : ''}`}>
      {msg?.t ?? ''}
    </p>
  )
}

export default function LessonRa() {
  const { settings } = useApp()
  const [prog, setProg] = useState<LetterProgress>()
  const [step, setStep] = useState(0)
  useEffect(() => {
    getProgress(L1.id).then((p) => {
      setProg(p)
      const i = LESSON1_STEPS.findIndex((s) => !(stepKey(s.id) in p.steps))
      setStep(i < 0 ? LESSON1_STEPS.length : i)
    }).catch(() => setProg({ letterId: L1.id, steps: {}, mastered: false, errorsInRow: 0, lastSeenSession: 0 }))
  }, [])

  async function done(id: L1Step, score: number, extra: Partial<LetterProgress> = {}, flags: Record<string, number> = {}) {
    const base = prog ?? (await getProgress(L1.id))
    const p: LetterProgress = { ...base, ...extra, lastSeenSession: settings.sessionCount }
    p.steps = { ...p.steps, ...flags, [stepKey(id)]: Math.max(score, p.steps[stepKey(id)] ?? 0) }
    if (id === 'listen' && !flags['l1:listen_skipped']) delete p.steps['l1:listen_skipped']
    try { await saveProgress(p) } catch { /* يعمل الدرس حتى لو تعذّر الحفظ */ }
    setProg(p)
    setStep(LESSON1_STEPS.findIndex((s) => s.id === id) + 1)
  }

  if (!prog) return <Screen title="الدرس الأول: حرف الراء"><p role="status">جارٍ تحميل الدرس…</p></Screen>
  const S = LESSON1_STEPS[step]
  const reached = (i: number) => i <= step || stepKey(LESSON1_STEPS[i].id) in prog.steps

  return (
    <Screen title="الدرس الأول: حرف الراء (ر)" resumeLabel="الدرس الأول: حرف الراء" wide>
      <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
        <span className="text-ink-soft">«لغتنا الجميلة» · الدرس {L1.lesson} · ص {L1.page}</span>
        <span className="flex gap-2"><Badge source="book" /><Badge source="design" /></span>
      </div>
      <nav aria-label="أنشطة الدرس" className="mb-5 grid grid-cols-4 gap-2 sm:grid-cols-8">
        {LESSON1_STEPS.map((s, i) => {
          const isDone = stepKey(s.id) in prog.steps
          return (
            <button key={s.id} type="button" disabled={!reached(i)} onClick={() => setStep(i)} aria-current={i === step ? 'step' : undefined}
              className={`tap flex flex-col items-center rounded-2xl px-1 py-2 text-xs font-bold ring-2 transition disabled:opacity-40 ${i === step ? 'bg-sun-soft ring-gold-500' : isDone ? 'bg-olive-100 ring-olive-300' : 'bg-white ring-beige-200'}`}>
              <span className="text-xl" aria-hidden="true">{isDone && i !== step ? '✅' : s.icon}</span>{s.label}
            </button>
          )
        })}
        <button type="button" disabled={step < LESSON1_STEPS.length && !('l1:quiz' in prog.steps)} onClick={() => setStep(LESSON1_STEPS.length)}
          className={`tap flex flex-col items-center rounded-2xl px-1 py-2 text-xs font-bold ring-2 disabled:opacity-40 ${step === LESSON1_STEPS.length ? 'bg-sun-soft ring-gold-500' : 'bg-white ring-beige-200'}`}>
          <span className="text-xl" aria-hidden="true">🏁</span>النهاية
        </button>
      </nav>

      {S?.id === 'meet' && <Meet onDone={() => done('meet', 1)} />}
      {S?.id === 'examples' && <Examples onDone={() => done('examples', 1)} />}
      {S?.id === 'listen' && <Listen onDone={(s, skipped) => done('listen', s, {}, skipped ? { 'l1:listen_skipped': 1 } : {})} />}
      {S?.id === 'choose' && <Choose onDone={(s) => done('choose', s)} />}
      {S?.id === 'match' && <Match onDone={(s) => done('match', s)} />}
      {S?.id === 'write' && <Write onDone={(s) => done('write', s)} />}
      {S?.id === 'quiz' && <Quiz onDone={async (stars) => {
        const score = stars / QUIZ.length
        // ربط الدرس بنظام التقدّم في المنصة: يُفتح الدرس التالي، ويُعدّ الحرف متقنًا عند 80% فأكثر
        const steps = Object.fromEntries(LESSON_STEPS.map((s) => [s.id, Math.max(prog.steps[s.id] ?? 0, s.id === 'check' ? score : 1)]))
        await bump('lesson1_done', 1, stars)
        await done('quiz', score, {
          steps: { ...prog.steps, ...steps },
          checkScore: Math.max(score, prog.checkScore ?? 0),
          mastered: prog.mastered || score >= RULES.masteryThreshold,
          errorsInRow: 0,
        })
      }} />}
      {step === LESSON1_STEPS.length && <Finish prog={prog} onRestart={() => setStep(0)} onRetryQuiz={() => setStep(LESSON1_STEPS.length - 1)} />}

      <p className="mt-8 text-center text-sm text-ink-soft">
        للمعلّم/الميسّر: <Link to="/lesson-audio" className="font-bold text-olive-700 underline">🎧 تجهيز أصوات هذا الدرس ومراجعتها</Link>
      </p>
    </Screen>
  )
}

/* ———————————————— 1) أتعرّف الحرف ———————————————— */
function Meet({ onDone }: { onDone: () => void }) {
  const [pulse, setPulse] = useState(false)
  return (
    <div className="space-y-5">
      <ZaytounaSays mood="happy" size={84} say={['p:meet', 'ln:ra']}>هيّا نتعرّف أول حرف في رحلتنا: حرف <b>الراء</b>!</ZaytounaSays>
      <Card className="text-center">
        <button type="button" onClick={() => { setPulse(true); playIfApproved('l1:sound'); setTimeout(() => setPulse(false), 700) }} aria-label="حرف الراء — المسه لتسمع صوته"
          className={`letter-xl mx-auto block rounded-[2.5rem] bg-beige-50 px-16 text-[11rem] leading-[1.25] text-olive-900 ring-4 ring-gold-500/60 transition ${pulse ? 'scale-110' : ''}`}>
          ر
        </button>
        <div className="mt-5 grid gap-4 sm:grid-cols-2">
          <div className="rounded-3xl bg-olive-100 p-4">
            <p className="text-ink-soft">اسمُ الحرف</p>
            <p className="letter-xl text-5xl text-olive-900">راء</p>
            <div className="mt-2"><ListenButton clipId="name_sound:ra" label="اسمع الاسم والصوت" /></div>
          </div>
          <div className="rounded-3xl bg-sky-soft p-4">
            <p className="text-ink-soft">صوتُه مع المدّ بالألف</p>
            <p className="letter-xl text-5xl text-ink">را</p>
            <div className="mt-2"><ListenButton clipId="l1:sound" label="اسمع: را" /></div>
          </div>
        </div>
      </Card>
      <Card>
        <h2 className="mb-3 text-lg font-bold">شكل الحرف في الكلمة</h2>
        <div className="grid grid-cols-2 gap-3 text-center">
          <div className="rounded-2xl bg-beige-50 p-3"><div className="letter-xl text-6xl">ر</div><div className="text-ink-soft">في أول الكلمة: <RaWord word="راعي" className="text-2xl" /></div></div>
          <div className="rounded-2xl bg-beige-50 p-3"><div className="letter-xl text-6xl">ـر</div><div className="text-ink-soft">في آخر الكلمة: <RaWord word="دار" className="text-2xl" /></div></div>
        </div>
        <p className="mt-3 text-sm text-ink-soft">الراء لا تتصل بالحرف الذي بعدها.</p>
      </Card>
      {L1.value && <p className="rounded-2xl bg-sun-soft/60 p-3 text-ink-soft">🌿 قيمة الدرس في الكتاب: {L1.value}</p>}
      <Button onClick={onDone} className="w-full text-2xl">التالي ←</Button>
    </div>
  )
}

/* ———————————————— 2) أمثلة مصوّرة ———————————————— */
function Examples({ onDone }: { onDone: () => void }) {
  const [seen, setSeen] = useState<Set<string>>(new Set())
  return (
    <div className="space-y-5">
      <ZaytounaSays mood="happy" size={84} say="p:words">هذه كلمات من درسنا تبدأ بحرف الراء. المس كل صورة!</ZaytounaSays>
      <div className="grid gap-4 sm:grid-cols-3">
        {EXAMPLES.map((w) => (
          <Card key={w.word} className={`text-center transition ${seen.has(w.word) ? 'ring-2 ring-olive-500' : ''}`}>
            <button type="button" className="tap block w-full" aria-label={`صورة: ${w.word}`} onClick={() => { setSeen(new Set(seen).add(w.word)); playIfApproved(w.clip) }}>
              <LessonArt id={w.art} className="mx-auto h-40 w-40" />
            </button>
            <p className="mt-2 text-5xl"><RaWord word={w.word} /></p>
            <p className="text-sm text-ink-soft">{w.note}</p>
            <div className="mt-2"><ListenButton clipId={w.clip} label="استمع" /></div>
          </Card>
        ))}
      </div>
      <p className="text-center text-sm text-ink-soft">الكلمات من الكتاب، والرسوم توضيحية من تصميم المنصة.</p>
      <Button onClick={onDone} disabled={seen.size < EXAMPLES.length} className="w-full text-2xl">
        {seen.size < EXAMPLES.length ? `المس الصور (${seen.size} من ${EXAMPLES.length})` : 'التالي ←'}
      </Button>
    </div>
  )
}

/* ———————————————— 3) أستمع وأميّز ———————————————— */
function Listen({ onDone }: { onDone: (score: number, skipped?: boolean) => void }) {
  const urls = useClipStates(LISTEN.map((w) => w.clip))
  const items = useMemo(() => (urls ? shuffle(LISTEN.filter((w) => urls[w.clip])) : []), [urls])
  const [i, setI] = useState(0)
  const [first, setFirst] = useState(0)
  const [tries, setTries] = useState(0)
  const [msg, setMsg] = useState<{ t: string; ok: boolean }>()
  const [revealed, setRevealed] = useState(false)
  if (!urls) return <p role="status">جارٍ تجهيز الأصوات…</p>

  if (items.length < 2) {
    return (
      <div className="space-y-5">
        <ZaytounaSays mood="think" size={84}>هذا النشاط يحتاج أصواتًا حقيقية لكلمات الدرس.</ZaytounaSays>
        <Card className="space-y-3 bg-sun-soft">
          <p className="text-lg"><b>تسجيلات هذا النشاط لم تُعتمد بعد على هذا الجهاز.</b> لا نشغّل أي تسجيل قبل أن يراجعه إنسان ويتأكد من صحة نطقه.</p>
          <p>يستطيع المعلّم إضافة تسجيلات ElevenLabs ومراجعتها من صفحة التجهيز، ثم يعود النشاط للعمل فورًا، حتى دون إنترنت.</p>
          <div className="flex flex-wrap gap-3">
            <Link to="/lesson-audio" className="tap inline-flex items-center rounded-2xl bg-olive-700 px-6 py-3 text-lg font-bold text-white">🎧 تجهيز الأصوات</Link>
            <Button variant="ghost" onClick={() => { bump('lesson1_listen_skipped'); onDone(0, true) }}>أكمل الدرس الآن، وأعود لهذا النشاط لاحقًا</Button>
          </div>
        </Card>
      </div>
    )
  }

  const w = items[i]
  const playWord = () => { void play(w.clip) }
  function answer(yes: boolean) {
    if (revealed) return
    if (yes === w.hasRa) {
      if (tries === 0) setFirst(first + 1)
      setMsg({ t: `${praise()} ${w.hasRa ? 'نعم، في «' + w.word + '» صوت الراء' : 'صحيح، «' + w.word + '» ليس فيها راء'}`, ok: true })
      setRevealed(true)
    } else {
      setTries(tries + 1); setMsg({ t: retry() + ' — استمع مرة أخرى', ok: false })
    }
  }
  function next() {
    if (i + 1 >= items.length) { onDone(first / items.length); return }
    setI(i + 1); setTries(0); setMsg(undefined); setRevealed(false)
  }
  return (
    <div className="space-y-5">
      <ZaytounaSays mood="happy" size={84} say="l1:listen_prompt" auto={i === 0}>استمع جيدًا: هل تسمع صوت <b>الراء</b> في الكلمة؟</ZaytounaSays>
      <Card className="space-y-4 text-center">
        <p className="text-ink-soft">الكلمة {i + 1} من {items.length}</p>
        <AutoWord id={w.clip} skip={i === 0} />
        <button type="button" data-word={w.word} onClick={playWord} className="tap mx-auto flex items-center gap-3 rounded-full bg-sky-soft px-10 py-6 text-2xl font-bold" aria-label="استمع إلى الكلمة">
          <SpeakerIcon /> استمع إلى الكلمة
        </button>
        {revealed && <div className="flex flex-col items-center"><LessonArt id={w.art} className="h-28 w-28" /><span className="text-4xl"><RaWord word={w.word} /></span></div>}
        <div className="grid grid-cols-2 gap-4">
          <button type="button" onClick={() => answer(true)} disabled={revealed} className="tap rounded-3xl bg-olive-100 p-4 text-2xl font-bold ring-2 ring-olive-300 disabled:opacity-60">👂 نعم، أسمع <span className="letter-xl">ر</span></button>
          <button type="button" onClick={() => answer(false)} disabled={revealed} className="tap rounded-3xl bg-beige-100 p-4 text-2xl font-bold ring-2 ring-beige-200 disabled:opacity-60">لا أسمعها</button>
        </div>
        <Feedback msg={msg} />
        {revealed && <Button onClick={next} className="w-full text-2xl">{i + 1 >= items.length ? 'أنهيت النشاط ←' : 'الكلمة التالية ←'}</Button>}
      </Card>
    </div>
  )
}

/* ———————————————— 4) أختار الحرف الصحيح ———————————————— */
type ChooseRound = { kind: 'shape'; options: string[] } | { kind: 'inWord'; word: string }
function Choose({ onDone }: { onDone: (score: number) => void }) {
  const rounds = useMemo<ChooseRound[]>(() => [
    { kind: 'shape', options: shuffle(['ر', ...LOOKALIKES]) },
    { kind: 'shape', options: shuffle(['ر', ...LOOKALIKES]) },
    ...shuffle(EXAMPLES).map((w) => ({ kind: 'inWord' as const, word: w.word })),
  ], [])
  const [r, setR] = useState(0)
  const [wrong, setWrong] = useState<Set<number>>(new Set())
  const [ok, setOk] = useState(false)
  const [first, setFirst] = useState(0)
  const [msg, setMsg] = useState<{ t: string; ok: boolean }>()
  const R = rounds[r]
  const tiles = R.kind === 'shape' ? R.options : splitLetters(R.word)

  function pick(idx: number) {
    if (ok || wrong.has(idx)) return
    if (tiles[idx] === 'ر') {
      if (!wrong.size) setFirst(first + 1)
      setOk(true); setMsg({ t: praise() + ' هذا حرف الراء', ok: true })
    } else {
      setWrong(new Set(wrong).add(idx)); setMsg({ t: retry(), ok: false })
    }
  }
  function next() {
    if (r + 1 >= rounds.length) { onDone(first / rounds.length); return }
    setR(r + 1); setWrong(new Set()); setOk(false); setMsg(undefined)
  }
  return (
    <div className="space-y-5">
      <ZaytounaSays mood="happy" size={84} say={R.kind === 'shape' ? ['ln:ra', 'p:where'] : ['ln:ra', 'p:find_in_word', `word:${R.word}`]}>{R.kind === 'shape' ? <>أين حرف <b>الراء</b>؟ انتبه، بعض الحروف تشبهه!</> : <>المس حرف <b>الراء</b> في كلمة «{R.word}»</>}</ZaytounaSays>
      <Card className="space-y-4">
        <p className="text-center text-ink-soft">السؤال {r + 1} من {rounds.length}</p>
        <div className={`grid gap-3 ${R.kind === 'shape' ? 'grid-cols-4' : 'grid-cols-4'}`} dir="rtl">
          {tiles.map((t, idx) => (
            <button key={idx} type="button" onClick={() => pick(idx)} aria-label={`الحرف ${t}`} disabled={wrong.has(idx)}
              className={`tap letter-xl rounded-3xl py-4 text-6xl ring-2 transition ${ok && t === 'ر' ? 'bg-olive-100 ring-olive-700' : wrong.has(idx) ? 'bg-beige-100 opacity-40 ring-beige-200' : 'bg-white ring-beige-200 hover:ring-olive-500'}`}>
              {t}
            </button>
          ))}
        </div>
        <Feedback msg={msg} />
        {ok && <Button onClick={next} className="w-full text-2xl">{r + 1 >= rounds.length ? 'أنهيت النشاط ←' : 'التالي ←'}</Button>}
      </Card>
    </div>
  )
}

/* ———————————————— 5) أطابق الحرف بالصورة ———————————————— */
const SOUND_PICS: ArtId[] = ['raai', 'dar', 'bab', 'dood']
const PIC_WORD: Record<ArtId, PicWord> = Object.fromEntries(LISTEN.map((w) => [w.art, w])) as Record<ArtId, PicWord>
function Match({ onDone }: { onDone: (score: number) => void }) {
  const [part, setPart] = useState<1 | 2>(1)
  const [score1, setScore1] = useState(0)
  // الجزء 1: صِل الصورة بكلمتها
  const pics = useMemo(() => shuffle(EXAMPLES), [])
  const words = useMemo(() => shuffle(EXAMPLES.map((w) => w.word)), [])
  const [selPic, setSelPic] = useState<string>()
  const [paired, setPaired] = useState<Set<string>>(new Set())
  const [misses, setMisses] = useState(0)
  const [msg, setMsg] = useState<{ t: string; ok: boolean }>()
  // الجزء 2: صِل الحرف ر بالصور التي في اسمها صوت الراء
  const order = useMemo(() => shuffle(SOUND_PICS), [])
  const [chosen, setChosen] = useState<Set<ArtId>>(new Set())
  const [checked, setChecked] = useState(false)

  function pickWord(word: string) {
    if (!selPic || paired.has(word)) { if (!selPic) setMsg({ t: 'اختر صورة أولًا، ثم كلمتها', ok: false }); return }
    if (selPic === word) {
      const n = new Set(paired).add(word); setPaired(n); setSelPic(undefined)
      setMsg({ t: praise(), ok: true })
      if (n.size === EXAMPLES.length) setScore1(Math.max(0, 1 - misses / EXAMPLES.length))
    } else { setMisses(misses + 1); setMsg({ t: retry(), ok: false }) }
  }
  const correct2 = new Set(SOUND_PICS.filter((a) => PIC_WORD[a].hasRa))
  const right2 = SOUND_PICS.filter((a) => chosen.has(a) === correct2.has(a)).length

  if (part === 1) return (
    <div className="space-y-5">
      <ZaytounaSays mood="happy" size={84} say="p:match_pic">صِل كل صورة بكلمتها: المس الصورة، ثم المس كلمتها.</ZaytounaSays>
      <Card>
        <div className="grid grid-cols-2 gap-6">
          <div className="space-y-3" role="group" aria-label="الصور">
            {pics.map((w) => (
              <button key={w.word} type="button" data-word={w.word} disabled={paired.has(w.word)} onClick={() => { setSelPic(w.word); setMsg(undefined) }}
                aria-label={`صورة ${paired.has(w.word) ? w.word : 'رقم ' + (pics.indexOf(w) + 1)}`} aria-pressed={selPic === w.word}
                className={`tap flex w-full items-center justify-center rounded-3xl p-2 ring-4 transition ${paired.has(w.word) ? 'bg-olive-100 ring-olive-500' : selPic === w.word ? 'bg-sun-soft ring-gold-500' : 'bg-white ring-beige-200'}`}>
                <LessonArt id={w.art} className="h-24 w-24" />{paired.has(w.word) && <span className="ms-2 text-2xl">✅</span>}
              </button>
            ))}
          </div>
          <div className="flex flex-col justify-around gap-3" role="group" aria-label="الكلمات">
            {words.map((wd) => (
              <button key={wd} type="button" disabled={paired.has(wd)} onClick={() => pickWord(wd)}
                className={`tap rounded-3xl py-4 text-4xl ring-4 ${paired.has(wd) ? 'bg-olive-100 ring-olive-500' : 'bg-white ring-beige-200 hover:ring-olive-500'}`}>
                <RaWord word={wd} />
              </button>
            ))}
          </div>
        </div>
        <Feedback msg={msg} />
        {paired.size === EXAMPLES.length && <Button onClick={() => { setPart(2); setMsg(undefined) }} className="w-full text-2xl">الجزء الثاني ←</Button>}
      </Card>
    </div>
  )

  return (
    <div className="space-y-5">
      <ZaytounaSays mood="happy" size={84} say={['ln:ra', 'p:sound_pics']}>صِل حرف <b>الراء</b> بالصور التي في اسمها صوت الراء. قل اسم كل صورة بصوت عالٍ!</ZaytounaSays>
      <Card className="space-y-4">
        <div className="flex justify-center"><span className="letter-xl rounded-full bg-olive-700 px-8 text-7xl text-white" aria-label="حرف الراء">ر</span></div>
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
          {order.map((a) => {
            const on = chosen.has(a), w = PIC_WORD[a]
            const verdict = checked ? (on === correct2.has(a) ? 'right' : 'wrong') : ''
            return (
              <div key={a} className="flex flex-col items-center gap-1">
                <button type="button" data-art={a} aria-pressed={on} aria-label={checked ? w.word : `صورة ${order.indexOf(a) + 1}`} disabled={checked && verdict === 'right'}
                  onClick={() => { const n = new Set(chosen); if (on) n.delete(a); else n.add(a); setChosen(n); setChecked(false) }}
                  className={`tap relative rounded-3xl p-2 ring-4 transition ${on ? 'bg-olive-100 ring-olive-700' : 'bg-white ring-beige-200'} ${verdict === 'wrong' ? 'ring-gold-500' : ''}`}>
                  <LessonArt id={a} className="h-24 w-24" />
                  {on && <span className="absolute -top-2 -start-2 rounded-full bg-olive-700 px-2 text-white">🔗 ر</span>}
                </button>
                {checked && <span className="text-2xl"><RaWord word={w.word} /></span>}
                <ListenButton clipId={w.clip} label="استمع" />
              </div>
            )
          })}
        </div>
        {checked && <Feedback msg={right2 === SOUND_PICS.length ? { t: praise(false) + ' في «راعي» و«دار» صوت الراء', ok: true } : { t: 'اقتربت! راجع الصور المحاطة بالذهبي وغيّر اختيارك', ok: false }} />}
        {!checked || right2 < SOUND_PICS.length
          ? <Button onClick={() => { setChecked(true); playIfApproved(right2 === SOUND_PICS.length ? 'praise' : 'fb:retry:1') }} disabled={!chosen.size} className="w-full text-2xl">تحقّق</Button>
          : <Button onClick={() => onDone((score1 + 1) / 2)} className="w-full text-2xl">أنهيت النشاط ←</Button>}
      </Card>
    </div>
  )
}

/* ———————————————— 6) أكتب الحرف ———————————————— */
function Write({ onDone }: { onDone: (score: number) => void }) {
  const [ok, setOk] = useState(0)
  const [k, setK] = useState(0)
  const [msg, setMsg] = useState<{ t: string; ok: boolean }>()
  function result(r: TraceResult) {
    if (r === 'ok') { setOk(ok + 1); setMsg({ t: praise() + ' كتبتَ حرف الراء', ok: true }); bump('letters_traced'); bump('trace:ra') }
    else setMsg({ t: r === 'more' ? 'جميل! أكمل المرور على باقي الحرف' : 'حاول أن تبقى فوق الحرف الباهت، أنت قريب!', ok: false })
  }
  return (
    <div className="space-y-5">
      <ZaytounaSays mood="happy" size={84} say={['ln:ra', 'p:write']}>ابدأ من أعلى الحرف وانزل بانحناءة لطيفة إلى تحت السطر، هكذا: <span className="letter-xl text-3xl">ر</span></ZaytounaSays>
      <div className="grid items-start gap-6 md:grid-cols-[minmax(0,380px)_1fr]">
        <TraceCanvas char="ر" label="لوحة الكتابة: مرّر إصبعك فوق حرف الراء" onResult={result} resetKey={k} />
        <div className="space-y-4">
          <Feedback msg={msg} />
          <p className="text-lg">كتبتَ الحرف بنجاح: <b>{ok}</b> {ok >= 2 ? '🌟🌟' : ok === 1 ? '🌟' : ''}</p>
          {ok > 0 && <Button variant="soft" onClick={() => { setK(k + 1); setMsg(undefined) }}>اكتبه مرة أخرى</Button>}
          <Button onClick={() => onDone(Math.min(1, ok / 2 + 0.5))} disabled={!ok} className="w-full text-2xl">{ok ? 'التالي ←' : 'اكتب الحرف أولًا'}</Button>
          <button type="button" onClick={() => onDone(0.5)} className="text-sm text-ink-soft underline">
            للميسّر: الطفل لا يستطيع اللمس الدقيق — أشار إلى الحرف وسمّاه (بديل تعبير)
          </button>
        </div>
      </div>
    </div>
  )
}

/* ———————————————— 7) اختبار قصير ———————————————— */
type Q = { say: string[]; prompt: string; answer: string; options: string[]; pic?: ArtId; shown?: string; kind: 'letter' | 'word' | 'pic' | 'num' }
const QUIZ: Q[] = [
  { say: ['ln:ra', 'p:where'], kind: 'letter', prompt: 'أيّ هذه حرف الراء؟', answer: 'ر', options: ['ر', ...LOOKALIKES] },
  { say: ['ln:ra', 'q:which_pic'], kind: 'pic', prompt: 'أيّ صورة يبدأ اسمها بصوت الراء؟', answer: 'raai', options: ['raai', 'bab', 'dood'] },
  { say: ['q:missing', 'word:رامي'], kind: 'letter', prompt: 'أكمل الكلمة بالحرف الناقص:', pic: 'rami', shown: '…امي', answer: 'ر', options: ['ر', 'د', 'و'] },
  { say: ['ln:ra', 'q:which_word'], kind: 'word', prompt: 'في أيّ كلمة حرف الراء؟', answer: 'راما', options: ['راما', 'باب', 'دود'] },
  { say: ['ln:ra', 'q:count', 'word:راعي'], kind: 'num', prompt: 'كم مرة ورد حرف الراء في كلمة «راعي»؟', answer: '١', options: ['١', '٢', '٣'] },
]
function Quiz({ onDone }: { onDone: (stars: number) => void }) {
  const qs = useMemo(() => QUIZ.map((q) => ({ ...q, options: shuffle(q.options) })), [])
  const [i, setI] = useState(0)
  const [wrong, setWrong] = useState<Set<string>>(new Set())
  const [state, setState] = useState<'ask' | 'right' | 'shown'>('ask')
  const [stars, setStars] = useState(0)
  const [msg, setMsg] = useState<{ t: string; ok: boolean }>()
  const q = qs[i]
  function pick(o: string) {
    if (state !== 'ask' || wrong.has(o)) return
    if (o === q.answer) {
      if (!wrong.size) setStars(stars + 1)
      setState('right'); setMsg({ t: praise() + (wrong.size ? '' : ' ⭐'), ok: true })
    } else {
      const n = new Set(wrong).add(o); setWrong(n)
      if (n.size >= 2) { setState('shown'); setMsg({ t: 'لا بأس! هذا هو الجواب الصحيح، تذكّره معي', ok: false }) }
      else { setMsg({ t: retry(), ok: false }) }
    }
  }
  function next() {
    if (i + 1 >= qs.length) { onDone(stars); return }
    setI(i + 1); setWrong(new Set()); setState('ask'); setMsg(undefined)
  }
  return (
    <div className="space-y-5">
      <ZaytounaSays mood="think" size={84} say="p:quiz" auto={i === 0}>اختبار قصير من {qs.length} أسئلة. أنت قادر!</ZaytounaSays>
      <Card className="space-y-4">
        <div className="flex items-center justify-between"><span className="text-ink-soft">السؤال {i + 1} من {qs.length}</span><span aria-label={`النجوم ${stars}`}>{'⭐'.repeat(stars) || '☆'}</span></div>
        <h2 className="text-center text-2xl font-bold">{q.prompt}</h2>
        {i > 0 && <QuestionAudio key={i} say={q.say} />}
        {i === 0 && <div className="flex justify-center"><ListenButton clipId={q.say} label="اسمع السؤال" /></div>}
        {q.pic && <div className="flex flex-col items-center"><LessonArt id={q.pic} className="h-28 w-28" /><span className="letter-xl text-5xl">{q.shown}</span></div>}
        <div className={`grid gap-3 ${q.options.length === 4 ? 'grid-cols-4' : 'grid-cols-3'}`}>
          {q.options.map((o) => {
            const isAns = o === q.answer, show = state !== 'ask' && isAns
            return (
              <button key={o} type="button" data-opt={o} onClick={() => pick(o)} disabled={wrong.has(o) || state !== 'ask'} aria-label={q.kind === 'pic' ? `صورة ${q.options.indexOf(o) + 1}` : o}
                className={`tap flex items-center justify-center rounded-3xl p-3 ring-4 transition ${show ? 'bg-olive-100 ring-olive-700' : wrong.has(o) ? 'bg-beige-100 opacity-40 ring-beige-200' : 'bg-white ring-beige-200 hover:ring-olive-500'}`}>
                {q.kind === 'pic' ? <LessonArt id={o as ArtId} className="h-24 w-24" /> : <span className={`letter-xl ${q.kind === 'word' ? 'text-4xl' : 'text-6xl'}`}>{o}</span>}
              </button>
            )
          })}
        </div>
        <Feedback msg={msg} />
        {state !== 'ask' && <Button onClick={next} className="w-full text-2xl">{i + 1 >= qs.length ? 'أنهيت الاختبار ←' : 'السؤال التالي ←'}</Button>}
      </Card>
    </div>
  )
}

/* ———————————————— النهاية: الدرس التالي ———————————————— */
function Finish({ prog, onRestart, onRetryQuiz }: { prog: LetterProgress; onRestart: () => void; onRetryQuiz: () => void }) {
  const nav = useNavigate()
  const score = prog.steps['l1:quiz'] ?? 0
  const stars = Math.round(score * QUIZ.length)
  const listenSkipped = 'l1:listen_skipped' in prog.steps
  return (
    <div className="space-y-5 text-center">
      <ZaytounaSays mood="cheer" size={110} say={prog.mastered ? 'p:mastered' : 'p:finish'}>{prog.mastered ? 'رائع! أتقنتَ حرف الراء 🎉' : 'أحسنت! أنهيت الدرس الأول، وسنتدرّب على الراء أكثر في المراجعة'}</ZaytounaSays>
      <Card className="space-y-3">
        <p className="text-5xl" aria-label={`حصلت على ${stars} من ${QUIZ.length} نجوم`}>{'⭐'.repeat(stars)}{'☆'.repeat(QUIZ.length - stars)}</p>
        <p className="text-lg">حفظنا تقدّمك على هذا الجهاز ✅ {prog.mastered ? '— حرف الراء متقن' : ''}</p>
        {listenSkipped && <p className="text-sm text-gold-700">نشاط الاستماع لم يُنجز بعد لأن تسجيلاته لم تُعتمد — يمكنك العودة إليه من شريط الأنشطة.</p>}
      </Card>
      <Button onClick={() => nav(`/lesson/${NEXT.id}`)} className="w-full text-2xl">الدرس التالي: حرف {NEXT.name} ({NEXT.char}) ←</Button>
      <div className="flex flex-wrap justify-center gap-3">
        <Button variant="soft" onClick={onRetryQuiz}>أعد الاختبار</Button>
        <Button variant="ghost" onClick={onRestart}>أعد الدرس من البداية</Button>
        <Link to="/journey" className="tap inline-flex items-center rounded-2xl bg-white px-6 py-3 text-lg font-bold ring-1 ring-beige-200">🎒 رحلتي في التعلم</Link>
      </div>
    </div>
  )
}
