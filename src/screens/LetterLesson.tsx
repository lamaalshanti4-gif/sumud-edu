import { useEffect, useState } from 'react'
import { play } from '../lib/audio'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { ZaytounaSays } from '../brand/Zaytouna'
import { Screen } from '../components/Layout'
import { QuizItem } from '../components/Quiz'
import { AudioButton, Badge, Button, Card, ListenButton, Steps } from '../components/ui'
import { ln } from '../content/voice'
import { LETTERS, LONG_VOWELS, SHORT_VOWELS, bare, letterById, letterForms, splitLetters } from '../content/curriculum'
import { getProgress, saveProgress, type LetterProgress } from '../lib/db'
import { useApp } from '../lib/AppState'
import { matchItem, wordItem, type Item } from '../lib/items'
import { LESSON_STEPS, RULES } from '../lib/pedagogy'

/**
 * درس مصغّر لكل حرف (3–7 دقائق) بخمس خطوات قصيرة (Mayer: التجزئة والإشارات).
 * الحركات والمدود تظهر فقط إذا كان الكتاب قد قدّمها حتى هذا الدرس.
 */
export default function LetterLesson() {
  const { id = 'ra' } = useParams()
  const nav = useNavigate()
  const { settings } = useApp()
  const l = letterById(id) ?? LETTERS[0]
  const [step, setStep] = useState(0)
  const [prog, setProg] = useState<LetterProgress>()
  useEffect(() => { getProgress(l.id).then((p) => { setProg(p); const done = LESSON_STEPS.findIndex((s) => !(s.id in p.steps)); setStep(done < 0 ? 0 : done) }) }, [l.id])

  async function complete(stepId: string, score = 1, extra: Partial<LetterProgress> = {}) {
    const p = { ...(prog ?? (await getProgress(l.id))), ...extra, lastSeenSession: settings.sessionCount }
    p.steps = { ...p.steps, [stepId]: Math.max(score, p.steps[stepId] ?? 0) }
    await saveProgress(p); setProg(p)
  }
  const next = async () => { await complete(LESSON_STEPS[step].id); setStep(step + 1) }

  const shorts = SHORT_VOWELS.filter((v) => v.lesson <= l.lesson)
  const longs = LONG_VOWELS.filter((v) => v.lesson <= l.lesson)
  const forms = letterForms(l.char)
  const S = LESSON_STEPS[step]

  return (
    <Screen title={`حرف ${l.name} (${l.char})`} resumeLabel={`حرف ${l.name}`}>
      <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
        <span className="text-ink-soft">الدرس {l.lesson} في الكتاب · ص {l.page}</span>
        <Badge source="book" />
      </div>
      {step < LESSON_STEPS.length && <div className="mb-6"><Steps total={LESSON_STEPS.length} current={step} labels={LESSON_STEPS.map((s) => s.label)} /><p className="mt-2 text-center font-bold text-olive-700">{S.label}</p></div>}

      {S?.id === 'meet' && (
        <div className="space-y-6">
          <ZaytounaSays mood="happy" size={80} say={['p:meet', ln(l.id)]}>هيّا نتعرّف حرفًا جديدًا: حرف <b>{l.name}</b>!</ZaytounaSays>
          <Card className="text-center">
            <div className="letter-xl text-[9rem] leading-none text-olive-900">{l.char}</div>
            <div className="mt-4 grid gap-4 sm:grid-cols-2">
              <div className="rounded-3xl bg-olive-100 p-4">
                <p className="text-ink-soft">اسمُ الحرف</p>
                <p className="letter-xl text-5xl text-olive-900">{l.name}</p>
              </div>
              <div className="rounded-3xl bg-sky-soft p-4">
                <p className="text-ink-soft">صوتُ الحرف</p>
                <p className="letter-xl text-5xl text-ink">{l.char}ْ</p>
              </div>
            </div>
            <div className="mt-4"><ListenButton clipId={`name_sound:${l.id}`} label="اسمع الاسم والصوت" big /></div>
          </Card>
          <Card>
            <h2 className="mb-3 text-lg font-bold">أشكال الحرف في الكلمة</h2>
            <div className="grid grid-cols-4 gap-3 text-center">
              {([['منفصل', forms.isolated], ['في الأول', forms.initial], ['في الوسط', forms.medial], ['في الآخر', forms.final]] as const).map(([lab, f]) => (
                <div key={lab} className="rounded-2xl bg-beige-50 p-2"><div className="letter-xl text-5xl">{f}</div><div className="text-sm text-ink-soft">{lab}</div></div>
              ))}
            </div>
          </Card>
          {l.value && <p className="text-ink-soft">قيمة الدرس في الكتاب: {l.value}</p>}
          <Button onClick={next} className="w-full text-2xl">التالي</Button>
        </div>
      )}

      {S?.id === 'harakat' && (
        <div className="space-y-6">
          {shorts.length ? (
            <>
              <ZaytounaSays mood="happy" size={80} say="p:harakat">الحركة تغيّر صوت الحرف. انظر إلى العلامة الملوّنة!</ZaytounaSays>
              <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
                {shorts.map((v) => (
                  <Card key={v.name} className="text-center">
                    <div className="letter-xl text-7xl">{l.char}<span className="text-gold-700">{v.mark}</span></div>
                    <p className="font-bold">{v.name}</p>
                    <AudioButton clip={`syl:${l.char}${v.mark}`} label="استمع" compact />
                    <p className="text-xs text-ink-soft">قُدِّمت في الدرس {v.lesson} (ص {v.page})</p>
                  </Card>
                ))}
              </div>
              <div className="text-center"><ListenButton clipId={shorts.map((v) => `syl:${l.char}${v.mark}`)} label="اسمع الحركات كلّها" /></div>
            </>
          ) : (
            <ZaytounaSays mood="calm" size={80}>في كتابنا تبدأ الحركات القصيرة في الدرس الخامس مع <b>الفتحة</b>. الآن نتعلّم الحرف مع المدّ.</ZaytounaSays>
          )}
          <Button onClick={next} className="w-full text-2xl">التالي</Button>
        </div>
      )}

      {S?.id === 'mudood' && (
        <div className="space-y-6">
          <ZaytounaSays mood="happy" size={80} say="p:mudood">نمدّ الصوت مع الألف والواو والياء.</ZaytounaSays>
          <div className="grid grid-cols-3 gap-4">
            {longs.map((v) => (
              <Card key={v.mark} className="text-center">
                <div className="letter-xl text-7xl">{l.char}<span className="text-gold-700">{v.mark}</span></div>
                <p className="font-bold">{v.name}</p>
                <AudioButton clip={`syl:${l.char}${v.mark}`} label="استمع" compact />
              </Card>
            ))}
          </div>
          <div className="text-center"><ListenButton clipId={longs.map((v) => `syl:${l.char}${v.mark}`)} label="اسمع المدود كلّها" /></div>
          <Button onClick={next} className="w-full text-2xl">التالي</Button>
        </div>
      )}

      {S?.id === 'words' && <WordsStep l={l} onNext={next} />}

      {S?.id === 'check' && <CheckStep l={l} onDone={async (score, errorsInRow) => { await complete('check', score, { checkScore: score, errorsInRow }); setStep(LESSON_STEPS.length) }} />}

      {step >= LESSON_STEPS.length && (
        <div className="space-y-6">
          <ZaytounaSays mood="cheer" size={110} say="p:finish">أحسنت! أنهيت درس حرف <b>{l.name}</b>. نمت ورقة جديدة في شجرتك!</ZaytounaSays>
          <div className="grid gap-3 sm:grid-cols-3">
            <Button onClick={() => nav('/writing?l=' + l.id)} variant="soft">أكتب الحرف بإصبعي</Button>
            <Button onClick={() => nav('/reading?l=' + l.id)} variant="soft">أركّب كلمات</Button>
            <Button onClick={() => nav('/map')}>إلى الشجرة</Button>
          </div>
          <Button variant="ghost" onClick={() => setStep(0)}>أعد الدرس</Button>
        </div>
      )}
    </Screen>
  )
}

function WordsStep({ l, onNext }: { l: ReturnType<typeof letterById> & {}; onNext: () => void }) {
  const [sel, setSel] = useState<string>(l.words[0])
  return (
    <div className="space-y-6">
      <ZaytounaSays mood="happy" size={80} say={['p:words', ln(l.id)]}>اضغط على الكلمة لتراها حرفًا حرفًا. أين حرف <b>{l.char}</b>؟</ZaytounaSays>
      <div className="flex flex-wrap justify-center gap-3">
        {l.words.map((w) => (
          <button key={w} onClick={() => { setSel(w); void play(`word:${bare(w)}`) }} aria-pressed={sel === w}
            className={`tap rounded-3xl px-6 py-3 text-4xl font-bold ring-2 ${sel === w ? 'bg-olive-100 ring-olive-700' : 'bg-white ring-beige-200'}`}>{w}</button>
        ))}
      </div>
      <Card className="text-center">
        <div className="letter-xl text-7xl">{sel}</div>
        <div className="mt-3 flex flex-wrap justify-center gap-2" dir="rtl" aria-label="حروف الكلمة">
          {splitLetters(sel).map((ch, i) => (
            <span key={i} className={`letter-xl grid h-20 w-16 place-items-center rounded-2xl text-5xl ${bare(ch) === l.char ? 'bg-gold-500/30 ring-2 ring-gold-700' : 'bg-beige-50 ring-1 ring-beige-200'}`}>{ch}</span>
          ))}
        </div>
        <div className="mt-3"><ListenButton clipId={`word:${bare(sel)}`} label="اسمع الكلمة" /></div>
      </Card>
      {l.sentences.length > 0 && (
        <Card>
          <h2 className="mb-2 text-lg font-bold">جمل الدرس</h2>
          {l.sentences.map((s) => <div key={s.text} className="flex flex-wrap items-center gap-3"><p className="letter-xl text-4xl">{s.text} <span className="text-sm font-normal text-ink-soft">(ص {s.page})</span></p><AudioButton clip={`sentence:${s.text}`} label="اسمع الجملة" compact /></div>)}
        </Card>
      )}
      <Button onClick={onNext} className="w-full text-2xl">التالي</Button>
    </div>
  )
}

/** التحقق القصير مع مسار علاجي مصغّر بعد خطأين متتاليين */
function CheckStep({ l, onDone }: { l: NonNullable<ReturnType<typeof letterById>>; onDone: (score: number, errorsInRow: number) => void }) {
  const [items, setItems] = useState<Item[]>(() => [matchItem(l), wordItem(l), matchItem(l)])
  const [i, setI] = useState(0)
  const [firstTry, setFirstTry] = useState(0)
  const [streak, setStreak] = useState(0)
  const [remedial, setRemedial] = useState(false)

  function done(ok: boolean) {
    const s = ok ? 0 : streak + 1
    const ft = firstTry + (ok ? 1 : 0)
    setStreak(s); setFirstTry(ft)
    let list = items
    if (s >= RULES.errorsBeforeRemedial && !remedial) {
      // المسار العلاجي المصغّر: خطوة أصغر (خياران بدل ثلاثة) مع تلميح بصري
      setRemedial(true)
      list = [...items.slice(0, i + 1), matchItem(l, 2), wordItem(l, 2)]
      setItems(list)
    }
    if (i + 1 < list.length) setI(i + 1)
    else onDone(ft / list.length, s)
  }

  return (
    <div className="space-y-4">
      {remedial && (
        <Card className="bg-sun-soft">
          <p className="text-lg"><b>لنمشِ خطوة أصغر معًا:</b> انظر جيدًا إلى شكل حرف {l.name}: <span className="letter-xl text-4xl">{l.char}</span>. الآن خياران فقط.</p>
          <Link to="/writing" className="text-olive-700 underline">أو جرّب كتابته بإصبعك أولًا</Link>
        </Card>
      )}
      <QuizItem key={i} item={items[i]} onDone={done} />
    </div>
  )
}
