import { useState } from 'react'
import { ZaytounaSays } from '../brand/Zaytouna'
import { Screen } from '../components/Layout'
import { Badge, Button, Card } from '../components/ui'
import { addMood, type Mood } from '../lib/db'
import { play } from '../lib/audio'

/**
 * ركن «كيف أشعر اليوم؟» — تعلّم اجتماعي-عاطفي (SEL).
 * لا تشخيص، لا أسئلة عن الأحداث، لا نصوص حرّة، لا أي بيانات حسّاسة:
 * يُحفظ فقط رمز الشعور وتاريخه على الجهاز. كل شعور مقبول ويقابله نشاط تهدئة لطيف.
 */
const MOODS: { id: Mood; face: string; label: string; reply: string }[] = [
  { id: 'happy', face: '😊', label: 'سعيد', reply: 'يسعدني أنك سعيد! هيّا نشارك فرحتنا مع الحروف.' },
  { id: 'calm', face: '😌', label: 'هادئ', reply: 'جميل أن تشعر بالهدوء. لنتعلّم بهدوء معًا.' },
  { id: 'tired', face: '🥱', label: 'متعب', reply: 'لا بأس أن نتعب. يمكننا أخذ درس قصير جدًا اليوم، أو أن نرتاح قليلًا.' },
  { id: 'sad', face: '😢', label: 'حزين', reply: 'كل المشاعر مقبولة. أنا هنا معك. هل نتنفّس معًا ببطء؟' },
  { id: 'scared', face: '😟', label: 'قلق', reply: 'أنت لست وحدك. لنتنفّس معًا ببطء، ويمكنك أن تتحدث مع شخص كبير تثق به.' },
]

export default function Feelings() {
  const [m, setM] = useState<(typeof MOODS)[number]>()
  const [breathe, setBreathe] = useState(false)
  async function pick(x: (typeof MOODS)[number]) { setM(x); void play(`mood:${x.id}`); setBreathe(false); await addMood(x.id) }
  return (
    <Screen title="كيف أشعر اليوم؟">
      <div className="mb-3 flex justify-end"><Badge source="design" /></div>
      <div className="space-y-6">
        <ZaytounaSays mood="calm" size={90} say="p:feelings">كيف تشعر اليوم؟ اختر الوجه الذي يشبهك.</ZaytounaSays>
        <div className="grid grid-cols-3 gap-3 sm:grid-cols-5" role="radiogroup" aria-label="المشاعر">
          {MOODS.map((x) => (
            <button key={x.id} role="radio" aria-checked={m?.id === x.id} onClick={() => pick(x)}
              className={`tap flex flex-col items-center rounded-3xl py-4 ring-2 ${m?.id === x.id ? 'bg-olive-100 ring-olive-700' : 'bg-white ring-beige-200'}`}>
              <span className="text-6xl" aria-hidden="true">{x.face}</span><span className="text-xl font-bold">{x.label}</span>
            </button>
          ))}
        </div>
        {m && (
          <Card className="space-y-4">
            <p className="text-2xl" aria-live="polite">{m.reply}</p>
            {(m.id === 'sad' || m.id === 'scared' || m.id === 'tired') && (
              <Button variant="soft" onClick={() => setBreathe(!breathe)} aria-pressed={breathe}>{breathe ? 'انتهينا' : 'تنفّس مع زيتونة'}</Button>
            )}
            {breathe && (
              <div className="flex flex-col items-center gap-3 py-4">
                <div className="anim-breathe grid h-48 w-48 place-items-center rounded-full bg-olive-100 ring-4 ring-olive-300">
                  <span className="text-center text-xl">شهيق… <br />زفير…</span>
                </div>
                <p className="text-ink-soft">نتنفّس مع الدائرة: عندما تكبر نأخذ نفسًا، وعندما تصغر نُخرجه ببطء.</p>
              </div>
            )}
          </Card>
        )}
        <p className="text-sm text-ink-soft">للميسّر: هذا الركن ليس أداة تقييم نفسي. يُحفظ رمز الشعور فقط على هذا الجهاز. إن تكرّرت مشاعر صعبة، تُظهر شاشة التقدّم تذكيرًا لطيفًا بالتواصل مع مختص دعم نفسي-اجتماعي.</p>
      </div>
    </Screen>
  )
}
