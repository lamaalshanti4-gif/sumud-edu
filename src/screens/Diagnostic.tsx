import { useMemo, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { ZaytounaSays } from '../brand/Zaytouna'
import { Screen } from '../components/Layout'
import { Badge, Button, Card, QuestionAudio, Steps } from '../components/ui'
import { itemSay } from '../components/Quiz'
import { LETTERS, REVIEWS } from '../content/curriculum'
import { useApp } from '../lib/AppState'
import { matchItem, shuffle, wordItem, type Item } from '../lib/items'
import { RULES } from '../lib/pedagogy'

/**
 * الاختبار التشخيصي (إضافة تصميمية — ليس جزءًا من الكتاب):
 * 6 مستويات بترتيب حروف الكتاب (3 حروف لكل مستوى)، 6 مهام لكل مستوى.
 * يتوقف عند أول مستوى أقل من 60% ويضع الطفل عنده. لا درجات تُعرض للطفل.
 */
function levelItems(level: number): Item[] {
  const ls = REVIEWS[level].letters.map((id) => LETTERS.find((l) => l.id === id)!)
  return shuffle(ls.flatMap((l) => [matchItem(l), wordItem(l)]))
}

export default function Diagnostic() {
  const nav = useNavigate()
  const { update } = useApp()
  const [phase, setPhase] = useState<'intro' | 'run' | 'done'>('intro')
  const [level, setLevel] = useState(0)
  const [idx, setIdx] = useState(0)
  const [correct, setCorrect] = useState(0)
  const [placement, setPlacement] = useState(0)
  const items = useMemo(() => levelItems(level), [level])
  const item = items[idx]

  async function finish(place: number) {
    setPlacement(place); setPhase('done')
    await update({ diagnosticDone: true, placementLevel: place })
  }

  function answer(opt: string) {
    const ok = opt === item.target
    const c = correct + (ok ? 1 : 0)
    if (idx + 1 < items.length) { setCorrect(c); setIdx(idx + 1); return }
    const score = c / items.length
    if (score < RULES.diagnosticPass || level === REVIEWS.length - 1) finish(score < RULES.diagnosticPass ? level : REVIEWS.length)
    else { setLevel(level + 1); setIdx(0); setCorrect(0) }
  }

  return (
    <Screen title="لنتعرّف إلى ما تعرفه" resumeLabel="الاختبار التشخيصي">
      <div className="mb-4 flex justify-end"><Badge source="design" /></div>
      {phase === 'intro' && (
        <div className="space-y-6">
          <ZaytounaSays mood="happy" say="p:diag_intro">هذه ليست امتحانًا! سنلعب لعبة صغيرة لنعرف من أين نبدأ.</ZaytounaSays>
          <Card className="bg-sky-soft/40">
            <h2 className="text-lg font-bold">للميسّر/ولي الأمر</h2>
            <p>اقرأ السؤال للطفل بصوت هادئ. لا تُصحّح أثناء اللعب. يتوقف النشاط تلقائيًا عند أول مستوى يحتاج فيه الطفل إلى دعم (أقل من 60%)، ويبدأ التعلّم من هناك. المدة: 3–6 دقائق.</p>
          </Card>
          <div className="flex flex-wrap gap-3">
            <Button onClick={() => setPhase('run')} className="text-2xl">هيّا نلعب</Button>
            <Button variant="ghost" onClick={() => finish(0)}>ابدأ من الحرف الأول مباشرة</Button>
          </div>
        </div>
      )}

      {phase === 'run' && item && (
        <div className="space-y-6">
          <Steps total={REVIEWS.length} current={level} labels={REVIEWS.map((_, i) => `المستوى ${i + 1}`)} />
          <Card className="text-center">
            <p className="mb-2 text-xl text-ink-soft">{item.prompt}</p>
            <QuestionAudio key={`${level}-${idx}`} say={itemSay(item)} />
            {item.kind === 'match' && <div className="letter-xl text-8xl text-olive-900" aria-hidden="true">{item.target}</div>}
            {item.kind === 'word' && <div className="letter-xl text-6xl text-olive-900" aria-hidden="true">{item.letter.char}</div>}
          </Card>
          <div className="grid grid-cols-3 gap-4" role="group" aria-label="الخيارات">
            {item.options.map((o) => (
              <button key={o} onClick={() => answer(o)}
                className={`tap rounded-3xl bg-white py-6 ring-2 ring-beige-200 hover:ring-olive-500 ${item.kind === 'match' ? 'letter-xl text-7xl' : 'text-4xl font-bold'}`}>{o}</button>
            ))}
          </div>
          <p className="text-center text-ink-soft">السؤال {idx + 1} من {items.length}</p>
        </div>
      )}

      {phase === 'done' && (
        <div className="space-y-6">
          <ZaytounaSays mood="cheer" say="p:diag_done">أحسنت! عرفنا من أين نبدأ. شجرتك تنتظرك!</ZaytounaSays>
          <Card>
            <h2 className="text-lg font-bold">نتيجة التوجيه (للميسّر)</h2>
            <p>
              {placement >= REVIEWS.length
                ? 'أتقن الطفل مهام المستويات الستة. يُنصح بالبدء بالمراجعات لتثبيت التعلّم.'
                : placement === 0
                  ? 'يبدأ الطفل من الدرس الأول (حرف الراء).'
                  : `يبدأ الطفل من المستوى ${placement + 1}: الحروف ${REVIEWS[placement].letters.map((id) => LETTERS.find((l) => l.id === id)!.char).join(' ، ')}. الحروف السابقة متاحة للمراجعة.`}
            </p>
          </Card>
          <Button onClick={() => nav('/map')} className="text-2xl">إلى شجرة الزيتون</Button>
        </div>
      )}
    </Screen>
  )
}
