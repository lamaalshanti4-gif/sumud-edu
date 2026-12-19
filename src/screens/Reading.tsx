import { useMemo, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import { ZaytounaSays } from '../brand/Zaytouna'
import { Screen } from '../components/Layout'
import { AudioButton, Badge, Button, Card, ListenButton, praise, retry } from '../components/ui'
import { play } from '../lib/audio'
import { LETTERS, LONG_VOWELS, SHORT_VOWELS, bare, letterById, splitLetters } from '../content/curriculum'
import { shuffle } from '../lib/items'
import { ln } from '../content/voice'
import { bump } from '../lib/db'

/**
 * القراءة التفاعلية: (1) تركيب مقطع = حرف + حركة/مدّ  (2) تركيب كلمة من حروفها
 * يحاكي نشاطَي «نركّب ونقرأ» و«نحلّل/نركّب» في الكتاب. بالنقر لا بالسحب (WCAG 2.5.7).
 */
export default function Reading() {
  const [sp] = useSearchParams()
  const focus = letterById(sp.get('l') ?? '') ?? LETTERS[0]
  const [tab, setTab] = useState<'syllable' | 'word'>('syllable')
  return (
    <Screen title="أقرأ وأركّب" resumeLabel="القراءة والتركيب">
      <div className="mb-4 flex justify-between"><div role="tablist" className="flex gap-2">
        {([['syllable', 'أركّب مقطعًا'], ['word', 'أركّب كلمة']] as const).map(([k, t]) => (
          <button key={k} role="tab" aria-selected={tab === k} onClick={() => setTab(k)}
            className={`tap rounded-2xl px-5 font-bold ${tab === k ? 'bg-olive-700 text-white' : 'bg-white ring-1 ring-beige-200'}`}>{t}</button>
        ))}
      </div><Badge source="book" /></div>
      {tab === 'syllable' ? <SyllableBuilder focus={focus.id} /> : <WordBuilder focus={focus.id} />}
    </Screen>
  )
}

function SyllableBuilder({ focus }: { focus: string }) {
  const [letter, setLetter] = useState(focus)
  const l = letterById(letter)!
  // فقط ما قدّمه الكتاب حتى درس هذا الحرف
  const marks = [...LONG_VOWELS.filter((v) => v.lesson <= l.lesson).map((v) => ({ m: v.mark, n: v.name })), ...SHORT_VOWELS.filter((v) => v.lesson <= l.lesson).map((v) => ({ m: v.mark, n: v.name }))]
  const [mark, setMark] = useState(marks[0].m)
  const syll = l.char + (marks.some((x) => x.m === mark) ? mark : marks[0].m)
  return (
    <div className="space-y-5">
      <ZaytounaSays mood="happy" size={80} say="p:syl_build">اختر حرفًا، ثم اختر حركة أو مدًّا، واقرأ المقطع!</ZaytounaSays>
      <Card>
        <h2 className="mb-2 font-bold">١. الحرف</h2>
        <div className="flex flex-wrap gap-2">{LETTERS.map((x) => (
          <button key={x.id} onClick={() => { setLetter(x.id); void play(ln(x.id)) }} aria-pressed={letter === x.id} aria-label={`حرف ${x.name}`}
            className={`tap letter-xl w-14 rounded-2xl text-3xl ring-2 ${letter === x.id ? 'bg-olive-100 ring-olive-700' : 'bg-white ring-beige-200'}`}>{x.char}</button>
        ))}</div>
      </Card>
      <Card>
        <h2 className="mb-2 font-bold">٢. الحركة أو المدّ</h2>
        <div className="flex flex-wrap gap-2">{marks.map((x) => (
          <button key={x.m} onClick={() => { setMark(x.m); void play(`syl:${l.char}${x.m}`) }} aria-pressed={mark === x.m}
            className={`tap rounded-2xl px-4 text-lg ring-2 ${mark === x.m ? 'bg-sun-soft ring-gold-700' : 'bg-white ring-beige-200'}`}>{x.n}</button>
        ))}</div>
        {marks.length < 7 && <p className="mt-2 text-sm text-ink-soft">تظهر هنا الحركات والمدود التي قدّمها الكتاب حتى الدرس {l.lesson} فقط.</p>}
      </Card>
      <div className="text-center" aria-live="polite">
        <div className="letter-xl inline-block rounded-[2rem] bg-white px-12 text-[8rem] leading-[1.4] text-olive-900 ring-2 ring-olive-300">{syll}</div>
        <div className="mt-3"><AudioButton clip={`syl:${syll}`} label="اسمع المقطع" big /></div>
      </div>
    </div>
  )
}

function WordBuilder({ focus }: { focus: string }) {
  // كلمات الحروف المتاحة حتى الحرف المحدد
  const pool = useMemo(() => { const l = letterById(focus)!; return LETTERS.filter((x) => x.lesson <= Math.max(l.lesson, 1)).flatMap((x) => x.words) }, [focus])
  const [word, setWord] = useState(() => pool[pool.length - 1])
  const parts = splitLetters(word)
  const [tiles, setTiles] = useState(() => shuffle(parts.map((p, i) => ({ p, i }))))
  const [built, setBuilt] = useState<number[]>([])
  const [msg, setMsg] = useState('')
  const done = built.length === parts.length

  function newWord() {
    const w = shuffle(pool.filter((x) => x !== word))[0] ?? word
    setWord(w); void play(`word:${bare(w)}`); setTiles(shuffle(splitLetters(w).map((p, i) => ({ p, i })))); setBuilt([]); setMsg('')
  }
  function tap(t: { p: string; i: number }) {
    if (built.includes(t.i)) return
    // نقبل أي نسخة من الحرف الصحيح التالي (قد يتكرر الحرف في الكلمة)
    const expected = parts[built.length]
    if (bare(t.p) === bare(expected)) {
      const nb = [...built, t.i]; setBuilt(nb)
      setMsg(nb.length === parts.length ? praise() : '')
      if (nb.length === parts.length) bump('words_built')
    } else setMsg(retry())
  }
  return (
    <div className="space-y-5">
      <ZaytounaSays mood="happy" size={80} say="p:word_build">رتّب الحروف لتكوّن الكلمة. ابدأ من اليمين!</ZaytounaSays>
      <Card className="text-center">
        <p className="text-ink-soft">الكلمة:</p>
        <div className="letter-xl text-6xl">{word}</div>
        <div className="mt-2"><ListenButton clipId={`word:${bare(word)}`} /></div>
      </Card>
      <div className="flex min-h-24 flex-wrap justify-center gap-2 rounded-3xl bg-olive-100/60 p-3" aria-label="الكلمة التي تبنيها" aria-live="polite">
        {parts.map((_, k) => (
          <span key={k} className="letter-xl grid h-20 w-16 place-items-center rounded-2xl bg-white text-5xl ring-1 ring-beige-200">{built[k] !== undefined ? parts[k] : ''}</span>
        ))}
      </div>
      <div className="flex flex-wrap justify-center gap-3" role="group" aria-label="الحروف">
        {tiles.map((t) => (
          <button key={t.i} onClick={() => tap(t)} disabled={built.includes(t.i) || done}
            className="tap letter-xl h-20 w-16 rounded-2xl bg-white text-5xl ring-2 ring-beige-200 hover:ring-olive-500 disabled:opacity-30">{t.p}</button>
        ))}
      </div>
      <p className="min-h-10 text-center text-2xl font-bold text-olive-900" aria-live="polite">{msg}</p>
      <div className="flex justify-center gap-3">
        <Button variant="ghost" onClick={() => { setBuilt([]); setMsg('') }}>من جديد</Button>
        <Button onClick={newWord}>كلمة أخرى</Button>
      </div>
    </div>
  )
}
