import { LETTERS, bare, type Letter } from '../content/curriculum'

export const shuffle = <T,>(a: T[]) => { const b = [...a]; for (let i = b.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [b[i], b[j]] = [b[j], b[i]] } return b }
const pick = <T,>(a: T[], n: number) => shuffle(a).slice(0, n)

export interface Item { kind: 'match' | 'word'; letter: Letter; prompt: string; target: string; options: string[] }

/** «أين الحرف المماثل؟» — تمييز بصري لا يتطلب قراءة التعليمات */
export function matchItem(l: Letter, nOptions = 3): Item {
  const others = pick(LETTERS.filter((x) => x.id !== l.id).map((x) => x.char), nOptions - 1)
  return { kind: 'match', letter: l, prompt: `أين حرف ${l.name}؟`, target: l.char, options: shuffle([l.char, ...others]) }
}

/** «أيّ كلمة فيها الحرف؟» — كلمات الكتاب فقط */
export function wordItem(l: Letter, nOptions = 3): Item {
  const target = pick(l.words, 1)[0]
  const pool = LETTERS.flatMap((x) => x.words).filter((w) => !bare(w).includes(l.char))
  return { kind: 'word', letter: l, prompt: `أيّ كلمة فيها حرف ${l.name} (${l.char})؟`, target, options: shuffle([target, ...pick(pool, nOptions - 1)]) }
}
