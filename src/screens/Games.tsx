import { useEffect, useMemo, useState } from 'react'
import { Zaytouna } from '../brand/Zaytouna'
import { Screen } from '../components/Layout'
import { AudioButton, Badge, Button, praise } from '../components/ui'
import { ln } from '../content/voice'
import { autoPlay, play } from '../lib/audio'
import { LETTERS } from '../content/curriculum'
import { shuffle } from '../lib/items'
import { bump } from '../lib/db'

/** ألعاب هادئة بلا مؤقّت ولا خسارة: «اقطف الحرف» و«الذاكرة» (إضافة تصميمية) */
export default function Games() {
  const [g, setG] = useState<'pick' | 'memory'>('pick')
  return (
    <Screen title="ألعاب الحروف" resumeLabel="الألعاب">
      <div className="mb-4 flex flex-wrap justify-between gap-2"><div role="tablist" className="flex gap-2">
        {([['pick', 'اقطف الزيتونة'], ['memory', 'لعبة الذاكرة']] as const).map(([k, t]) => (
          <button key={k} role="tab" aria-selected={g === k} onClick={() => setG(k)}
            className={`tap rounded-2xl px-5 font-bold ${g === k ? 'bg-olive-700 text-white' : 'bg-white ring-1 ring-beige-200'}`}>{t}</button>
        ))}
      </div><Badge source="design" /></div>
      {g === 'pick' ? <PickGame /> : <MemoryGame />}
    </Screen>
  )
}

function PickGame() {
  const [round, setRound] = useState(0)
  const { target, cells } = useMemo(() => {
    const t = LETTERS[Math.floor(Math.random() * 9)]
    const others = LETTERS.filter((l) => l.id !== t.id).map((l) => l.char)
    const cells = shuffle([...Array(4).fill(t.char), ...shuffle(others).slice(0, 8)]).map((c, i) => ({ c, i }))
    return { target: t, cells }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [round])
  const [picked, setPicked] = useState<number[]>([])
  const [cheer, setCheer] = useState('')
  useEffect(() => { autoPlay(['p:pick_game', ln(target.id)]) }, [target.id, round])
  const total = cells.filter((x) => x.c === target.char).length
  const found = picked.filter((i) => cells[i].c === target.char).length
  const done = found === total
  useEffect(() => { if (done) { bump('games_played'); setCheer(praise()) } }, [done, round])
  return (
    <div className="space-y-5">
      <div className="flex items-center gap-3"><Zaytouna mood={done ? 'cheer' : 'happy'} size={80} />
        <p className="text-xl" aria-live="polite">{done ? `${cheer} قطفتَ كل زيتونات حرف ${target.name}!` : <>اقطف كل زيتونة عليها حرف <b className="letter-xl text-3xl">{target.char}</b> ({found}/{total})</>}</p>
      </div>
      {!done && <AudioButton clip={['p:pick_game', ln(target.id)]} label="اسمع التعليمة" compact />}
      <div className="grid grid-cols-4 gap-3">
        {cells.map(({ c, i }) => {
          const on = picked.includes(i) && c === target.char
          return (
            <button key={`${round}-${i}`} onClick={() => { if (c !== target.char) { void play(ln(LETTERS.find((x) => x.char === c)!.id)); return } if (!on) { setPicked((p) => (p.includes(i) ? p : [...p, i])); void play(ln(target.id)) } }} aria-label={`زيتونة عليها حرف ${c}${on ? '، قُطفت' : ''}`}
              className={`tap letter-xl aspect-[4/5] rounded-[50%] text-4xl ring-2 transition ${on ? 'bg-olive-700 text-white ring-olive-900' : 'bg-olive-100 ring-olive-300 hover:ring-olive-700'}`}>{c}</button>
          )
        })}
      </div>
      {done && <Button onClick={() => { setRound(round + 1); setPicked([]) }} className="w-full">جولة جديدة</Button>}
    </div>
  )
}

function MemoryGame() {
  const [seed, setSeed] = useState(0)
  const cards = useMemo(() => {
    const ls = shuffle(LETTERS.slice(0, 9)).slice(0, 4)
    // زوج = الحرف + كلمة من الكتاب فيها الحرف (ربط الشكل بالكلمة)
    return shuffle(ls.flatMap((l) => [{ k: l.id, face: l.char, letter: true }, { k: l.id, face: l.words[0], letter: false }])).map((c, i) => ({ ...c, i }))
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [seed])
  const [open, setOpen] = useState<number[]>([])
  const [matched, setMatched] = useState<string[]>([])
  const [cheer, setCheer] = useState('')
  useEffect(() => { autoPlay('p:memory') }, [seed])
  function flip(i: number) {
    if (open.includes(i) || open.length === 2 || matched.includes(cards[i].k)) return
    const o = [...open, i]; setOpen(o)
    const c = cards[i]; void play(c.letter ? ln(c.k) : `word:${c.face}`)
    if (o.length === 2) {
      if (cards[o[0]].k === cards[o[1]].k) { const m = [...matched, cards[i].k]; setMatched(m); setOpen([]); if (m.length === cards.length / 2) { bump('games_played'); setCheer(praise()) } }
      else setTimeout(() => setOpen([]), 1100)
    }
  }
  const done = matched.length === cards.length / 2
  return (
    <div className="space-y-5">
      <div className="flex items-center gap-3"><Zaytouna mood={done ? 'cheer' : 'think'} size={80} />
        <p className="text-xl" aria-live="polite">{done ? cheer + ' وجدتَ كل الأزواج!' : 'اقلب بطاقتين: حرف وكلمة فيها هذا الحرف.'}</p></div>
      <AudioButton clip="p:memory" label="اسمع التعليمة" compact />
      <div className="grid grid-cols-4 gap-3">
        {cards.map((c) => {
          const show = open.includes(c.i) || matched.includes(c.k)
          return (
            <button key={`${seed}-${c.i}`} onClick={() => flip(c.i)} aria-label={show ? c.face : 'بطاقة مقلوبة'}
              className={`tap aspect-square rounded-3xl ring-2 ${show ? 'bg-white ring-olive-500' : 'bg-olive-700 ring-olive-900'} ${matched.includes(c.k) ? 'opacity-70' : ''}`}>
              {show ? <span className={`letter-xl ${c.letter ? 'text-5xl' : 'text-2xl font-bold'}`}>{c.face}</span> : <span aria-hidden="true" className="text-3xl">🫒</span>}
            </button>
          )
        })}
      </div>
      {done && <Button onClick={() => { setSeed(seed + 1); setOpen([]); setMatched([]) }} className="w-full">العب مرة أخرى</Button>}
    </div>
  )
}
