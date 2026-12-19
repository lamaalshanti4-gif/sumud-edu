import { useMemo, useState } from 'react'
import { ZaytounaSays } from '../brand/Zaytouna'
import { Screen } from '../components/Layout'
import { AutoWord, Badge, Button, Card, ListenButton, praise } from '../components/ui'
import { play } from '../lib/audio'
import { LETTERS, bare, splitLetters } from '../content/curriculum'
import { shuffle } from '../lib/items'
import { bump } from '../lib/db'

/**
 * الإملاء المسموع (إضافة تصميمية تستخدم كلمات الكتاب):
 * يسمع الطفل الكلمة (MP3 معتمد) أو يقرؤها الميسّر، ثم يكتبها بلوحة حروف كبيرة.
 * لوحة الحروف: الحروف الثمانية عشر + حروف المدّ.
 */
const KEYS = [...LETTERS.map((l) => l.char), 'ا', 'و', 'ي']

export default function Dictation() {
  const words = useMemo(() => shuffle(LETTERS.slice(0, 6).flatMap((l) => l.words)), [])
  const [i, setI] = useState(0)
  const [typed, setTyped] = useState<string[]>([])
  const [reveal, setReveal] = useState(false)
  const [checked, setChecked] = useState<boolean>()
  const [good, setGood] = useState('')
  const word = words[i % words.length]
  const target = splitLetters(bare(word))

  function check() { const ok = typed.join('') === target.join(''); setChecked(ok); if (ok) { setGood(praise()); bump('dictation_correct') } else void play('fb:retry:1') }
  function next() { setI(i + 1); setTyped([]); setReveal(false); setChecked(undefined) }

  return (
    <Screen title="إملاء مسموع" resumeLabel="الإملاء المسموع">
      <div className="mb-3 flex justify-end"><Badge source="design" /></div>
      <div className="space-y-5">
        <ZaytounaSays mood="happy" size={80} say="dictation_intro">اِسْتَمِعْ جَيِّدًا، ثُمَّ اكْتُبِ الكَلِمَة.</ZaytounaSays>
        <Card className="flex flex-wrap items-center justify-between gap-3">
          <ListenButton clipId={`word:${bare(word)}`} label="اسمع الكلمة" big />
          <AutoWord id={`word:${bare(word)}`} skip={i === 0} />
          <div className="text-left">
            <button onClick={() => setReveal(!reveal)} className="tap rounded-xl px-3 text-sm text-olive-700 underline" aria-expanded={reveal}>
              {reveal ? 'إخفاء' : 'للميسّر: أظهر الكلمة لقراءتها'}
            </button>
            {reveal && <p className="letter-xl text-3xl">{word}</p>}
          </div>
        </Card>
        <div className="flex min-h-24 flex-wrap items-center justify-center gap-2 rounded-3xl bg-white p-3 ring-2 ring-beige-200" aria-live="polite" aria-label="ما كتبته">
          {typed.length ? typed.map((c, k) => <span key={k} className="letter-xl text-6xl">{c}</span>) : <span className="text-ink-soft">اكتب هنا بالضغط على الحروف</span>}
        </div>
        <div className="grid grid-cols-7 gap-2 sm:grid-cols-11" role="group" aria-label="لوحة الحروف">
          {KEYS.map((k, idx) => (
            <button key={idx} onClick={() => { setTyped([...typed, k]); setChecked(undefined) }} className="tap letter-xl rounded-2xl bg-white text-3xl ring-2 ring-beige-200 hover:ring-olive-500">{k}</button>
          ))}
        </div>
        <div className="flex flex-wrap justify-center gap-3">
          <Button variant="ghost" onClick={() => setTyped(typed.slice(0, -1))} disabled={!typed.length}>امسح حرفًا</Button>
          <Button onClick={check} disabled={!typed.length}>تحقّق</Button>
          <Button variant="soft" onClick={next}>كلمة أخرى</Button>
        </div>
        {checked !== undefined && (
          <Card className={checked ? 'bg-olive-100' : 'bg-sun-soft'}>
            {checked ? <p className="text-2xl font-bold">{good} كتبتَ «{word}»</p> : (
              <div>
                <p className="text-xl">اقتربت! جرّب مرة أخرى. لنقارن معًا حرفًا حرفًا:</p>
                <div className="mt-2 flex flex-wrap gap-2">
                  {target.map((c, k) => (
                    <span key={k} className={`letter-xl grid h-16 w-14 place-items-center rounded-xl text-4xl ${typed[k] === c ? 'bg-olive-100' : 'bg-white ring-2 ring-gold-500'}`}>{c}</span>
                  ))}
                </div>
                <p className="mt-2 text-sm text-ink-soft">الحروف ذات الإطار الذهبي تحتاج انتباهًا. لا بأس، جرّب مرة أخرى.</p>
              </div>
            )}
          </Card>
        )}
      </div>
    </Screen>
  )
}
