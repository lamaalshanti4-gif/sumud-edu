import { useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { ZaytounaSays } from '../brand/Zaytouna'
import { Screen } from '../components/Layout'
import { QuizItem } from '../components/Quiz'
import { Badge, Button, Steps } from '../components/ui'
import { REVIEWS, letterById } from '../content/curriculum'
import { getProgress, saveProgress, saveReview } from '../lib/db'
import { useApp } from '../lib/AppState'
import { matchItem, shuffle, wordItem } from '../lib/items'
import { RULES } from '../lib/pedagogy'

/** مراجعة بعد كل 3 حروف (كما في الكتاب). الإتقان = 80% من المحاولة الأولى. */
export default function Review() {
  const g = Math.min(Math.max(Number(useParams().g ?? 0), 0), REVIEWS.length - 1)
  const r = REVIEWS[g]
  const nav = useNavigate()
  const { settings } = useApp()
  const letters = r.letters.map((id) => letterById(id)!)
  const [items] = useState(() => shuffle(letters.flatMap((l) => [matchItem(l), wordItem(l), matchItem(l)])).slice(0, 8))
  const [i, setI] = useState(0)
  const [ok, setOk] = useState(0)
  const [result, setResult] = useState<number>()

  async function done(first: boolean) {
    const c = ok + (first ? 1 : 0); setOk(c)
    if (i + 1 < items.length) { setI(i + 1); return }
    const score = c / items.length, passed = score >= RULES.masteryThreshold
    await saveReview({ group: g, score, passed, session: settings.sessionCount, at: Date.now() })
    if (passed) for (const l of letters) { const p = await getProgress(l.id); await saveProgress({ ...p, mastered: true }) }
    setResult(score)
  }

  return (
    <Screen title={`مراجعة: ${letters.map((l) => l.char).join(' ')}`} resumeLabel={`مراجعة المجموعة ${g + 1}`}>
      <div className="mb-4 flex justify-between text-ink-soft"><span>مراجعة الكتاب ص {r.page}</span><Badge source="book" /></div>
      {result === undefined ? (
        <>
          <div className="mb-6"><Steps total={items.length} current={i} /></div>
          <QuizItem key={i} item={items[i]} onDone={done} lead={i === 0 ? ['p:quiz'] : []} />
        </>
      ) : result >= RULES.masteryThreshold ? (
        <div className="space-y-6">
          <ZaytounaSays mood="cheer" size={120} say="p:review_pass">رائع! أتقنت هذه المجموعة. أضأتَ حبّة زيتون ذهبية في شجرتك!</ZaytounaSays>
          <Button onClick={() => nav('/map')} className="w-full text-2xl">إلى الشجرة</Button>
        </div>
      ) : (
        <div className="space-y-6">
          <ZaytounaSays mood="calm" size={120} say="p:review_more">عمل جميل! لنتدرّب قليلًا على هذه الحروف ثم نعود للمراجعة معًا.</ZaytounaSays>
          <div className="grid gap-3 sm:grid-cols-3">
            {letters.map((l) => <Button key={l.id} variant="soft" onClick={() => nav(`/letters/${l.id}`)}>حرف {l.char}</Button>)}
          </div>
        </div>
      )}
    </Screen>
  )
}
