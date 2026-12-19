/**
 * نظام الأصوات المركزي — الكتالوج الموحّد للتسجيلات المطلوبة.
 *
 * يُبنى آليًا من محتوى الدروس نفسه (الدرس 1 + مكتبة الدروس 2–18) ومن عبارات المنصة العامة،
 * فلا تُكتب قائمة الأصوات يدويًا. كل تسجيل له معرّف ثابت (id) هو نفسه الذي تطلبه أزرار الاستماع.
 * التكرار يُمنع بالمعرّف: الكلمة التي تظهر في أكثر من درس تُولَّد مرة واحدة وتُسجَّل دروسها كلها.
 *
 * هذا الملف يُستخدم في الواجهة (لوحة المتابعة) وفي سكربتات التوليد (scripts/audio) معًا.
 */
import { LESSON1_CLIPS } from './lesson1'
import { LESSONS } from './lessons'
import { VOICE_LINES } from './voice'

export type ClipKind = 'name_sound' | 'syl' | 'word' | 'sentence' | 'prompt' | 'feedback' | 'letter_name' | 'sel'
export interface CatalogEntry {
  id: string
  text: string           // النص المرسل للتوليد (دون أي وسوم أوامر)
  kind: ClipKind
  lessons: string[]      // معرّفات الدروس التي تستخدمه ('common' = عام في المنصة)
  uses: string[]
}

/**
 * أسماء بديلة لتسجيلات موجودة (لا تُولَّد مرة ثانية):
 * l1:sound هو المقطع «را» نفسه.
 */
export const CLIP_ALIASES: Record<string, string> = { 'l1:sound': 'syl:را' }

function kindOf(id: string): ClipKind {
  const p = id.split(':')[0]
  if (p === 'name_sound' || p === 'syl' || p === 'word' || p === 'sentence') return p
  return 'prompt'
}

export interface CatalogConflict { id: string; texts: string[] }

/** يبني الكتالوج: قائمة واحدة بلا تكرار، مع تقرير بأي معرّف ظهر بنصّين مختلفين */
export function buildCatalog(): { entries: CatalogEntry[]; conflicts: CatalogConflict[] } {
  const map = new Map<string, CatalogEntry>()
  const conflicts = new Map<string, Set<string>>()
  const add = (lesson: string, c: { id: string; text: string; use: string; kind?: ClipKind }) => {
    const e = map.get(c.id)
    if (!e) { map.set(c.id, { id: c.id, text: c.text, kind: c.kind ?? kindOf(c.id), lessons: [lesson], uses: [c.use] }); return }
    if (e.text !== c.text) (conflicts.get(c.id) ?? conflicts.set(c.id, new Set([e.text])).get(c.id)!).add(c.text)
    if (!e.lessons.includes(lesson)) e.lessons.push(lesson)
    if (!e.uses.includes(c.use)) e.uses.push(c.use)
  }
  for (const c of VOICE_LINES) add('common', c)
  for (const c of LESSON1_CLIPS) if (!CLIP_ALIASES[c.id]) add('ra', c)
  for (const l of LESSONS) for (const c of l.clips) add(l.id, c)
  return { entries: [...map.values()], conflicts: [...conflicts].map(([id, t]) => ({ id, texts: [...t] })) }
}

/** ترتيب الدروس كما في الكتاب (للوحة المتابعة) */
export const LESSON_ORDER: { id: string; label: string }[] = [
  { id: 'common', label: 'عبارات عامة' },
  ...LESSONS.map((l) => ({ id: l.id, label: `الدرس ${l.letter.lesson}: ${l.letter.name}` })),
]

/** بصمة نصّ التسجيل: إذا تغيّر النص بعد التوليد يُعدّ الملف قديمًا ويحتاج إعادة توليد (FNV-1a، تعمل في المتصفح وNode) */
export function textHash(text: string) {
  let h = 0x811c9dc5
  for (const ch of text.normalize('NFC')) { h ^= ch.codePointAt(0)!; h = Math.imul(h, 0x01000193) >>> 0 }
  return h.toString(16).padStart(8, '0')
}
/** مسار ملف التسجيل المولَّد داخل public/audio (اسم آمن غير عربي، ثابت لكل معرّف) */
export function genFilePath(e: Pick<CatalogEntry, 'id' | 'kind' | 'lessons'>) {
  const folder = e.lessons[0] === 'common' ? 'common' : e.lessons[0]
  return `gen/${folder}/${e.kind}-${textHash(e.id)}.mp3`
}
