import { Link } from 'react-router-dom'
import { Screen } from '../components/Layout'
import { Badge, Card } from '../components/ui'
import { LETTERS, LONG_VOWELS, REVIEWS, SHORT_VOWELS } from '../content/curriculum'
import { lessonPath } from '../content/lesson1'

/** فهرس الحروف والحركات والمدود بترتيب الكتاب */
export default function LettersIndex() {
  return (
    <Screen title="الحروف والحركات والمدود" wide>
      <div className="mb-4 flex justify-end"><Badge source="book" /></div>
      <div className="space-y-5">
        {REVIEWS.map((r) => (
          <Card key={r.group}>
            <h2 className="mb-3 font-bold text-olive-700">المجموعة {r.group + 1} <span className="text-sm font-normal text-ink-soft">(مراجعتها ص {r.page})</span></h2>
            <div className="grid grid-cols-3 gap-3">
              {r.letters.map((id) => { const l = LETTERS.find((x) => x.id === id)!; return (
                <Link key={id} to={lessonPath(id)} className="tap rounded-3xl bg-beige-50 p-3 text-center ring-1 ring-beige-200 hover:ring-olive-500">
                  <div className="letter-xl text-6xl">{l.char}</div>
                  <div className="font-bold">{l.name}</div>
                  <div className="text-xs text-ink-soft">الدرس {l.lesson} · ص {l.page}</div>
                  {id === 'ra' && <div className="mt-1 rounded-full bg-sun-soft px-2 text-xs font-bold text-gold-700">✨ درس تفاعلي متكامل</div>}
                </Link>
              ) })}
            </div>
          </Card>
        ))}
        <Card>
          <h2 className="mb-2 font-bold text-olive-700">المدود والحركات بترتيب ظهورها في الكتاب</h2>
          <ul className="grid gap-2 sm:grid-cols-2">
            {LONG_VOWELS.map((v) => <li key={v.mark}><span className="letter-xl text-2xl">{v.mark}</span> {v.name} — الدرس {v.lesson}</li>)}
            {SHORT_VOWELS.map((v) => <li key={v.name}><span className="letter-xl text-2xl">ـ{v.mark}</span> {v.name} — الدرس {v.lesson} (ص {v.page})</li>)}
          </ul>
        </Card>
      </div>
    </Screen>
  )
}
