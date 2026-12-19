import { useState } from 'react'
import { Zaytouna } from '../brand/Zaytouna'
import type { Item } from '../lib/items'
import { ln } from '../content/voice'
import { QuestionAudio, praise, retry } from './ui'

/** ما يُنطق للسؤال: اسم الحرف ثم التعليمة المسجّلة */
export const itemSay = (item: Item) => [ln(item.letter.id), item.kind === 'match' ? 'p:where' : 'q:which_word']

/**
 * مهمة اختيار واحدة مع تغذية راجعة إيجابية فقط.
 * الخطأ لا يُعاقَب: يُخفى الخيار غير الصحيح بلطف ويُعاد المحاولة (تعلّم بلا خطأ).
 */
export function QuizItem({ item, onDone, lead = [] }: { item: Item; onDone: (firstTryCorrect: boolean) => void; lead?: string[] }) {
  const [tried, setTried] = useState<string[]>([])
  const [msg, setMsg] = useState<{ text: string; ok: boolean }>()
  function choose(o: string) {
    if (msg?.ok) return
    if (o === item.target) {
      setMsg({ text: praise(), ok: true })
      setTimeout(() => { onDone(tried.length === 0); setTried([]); setMsg(undefined) }, 1400)
    } else {
      setTried([...tried, o]); setMsg({ text: retry(), ok: false })
    }
  }
  return (
    <div className="space-y-5">
      <div className="text-center">
        <p className="text-xl text-ink-soft">{item.prompt}</p>
        <QuestionAudio say={[...lead, ...itemSay(item)]} />
        <div className="letter-xl text-7xl text-olive-900" aria-hidden="true">{item.kind === 'match' ? item.target : item.letter.char}</div>
      </div>
      <div className={`grid gap-4 ${item.options.length === 2 ? 'grid-cols-2' : 'grid-cols-3'}`} role="group" aria-label="الخيارات">
        {item.options.map((o) => {
          const hidden = tried.includes(o)
          const right = msg?.ok && o === item.target
          return (
            <button key={o} onClick={() => choose(o)} disabled={hidden} aria-hidden={hidden || undefined}
              className={`tap rounded-3xl py-6 ring-2 transition ${hidden ? 'opacity-25' : ''} ${right ? 'bg-olive-100 ring-olive-700' : 'bg-white ring-beige-200 hover:ring-olive-500'} ${item.kind === 'match' ? 'letter-xl text-7xl' : 'text-4xl font-bold'}`}>{o}</button>
          )
        })}
      </div>
      <div className="flex min-h-24 items-center justify-center gap-3" aria-live="polite">
        {msg && <><Zaytouna mood={msg.ok ? 'cheer' : 'think'} size={70} /><p className="text-2xl font-bold text-olive-900">{msg.text}</p></>}
      </div>
    </div>
  )
}
