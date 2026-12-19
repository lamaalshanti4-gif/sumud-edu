/**
 * المرحلة 6 — سجلّ مكتبة الدروس.
 * كل درس يُبنى تلقائيًا من بيانات الكتاب في curriculum.ts (الحرف، كلمات الدرس، جمله، المدود والحركات المقدَّمة حتى الدرس).
 * لا توجد هنا كلمات جديدة: كل كلمة تظهر في الأنشطة مأخوذة من LETTERS[].words (كلمات الكتاب).
 *
 * لإضافة درس جديد مستقبلًا: أضف الحرف وكلماته إلى LETTERS في curriculum.ts (مع رقم الدرس والصفحة)،
 * ويمكن اختياريًا إضافة رسم لكلمة محسوسة في PICS أدناه. تُبنى صفحة الدرس وأنشطته واختباره تلقائيًا.
 */
import { LETTERS, LONG_VOWELS, REVIEWS, SHORT_VOWELS, SONGS, bare, withAl, type Letter } from './curriculum'
import type { PicId } from '../brand/WordArt'

export type Skill = 'letters' | 'phonological' | 'syllables' | 'words' | 'reading' | 'writing'
export const SKILLS: { id: Skill; label: string; icon: string; hint: string }[] = [
  { id: 'letters', label: 'الحروف', icon: '🔤', hint: 'شكل الحرف واسمه وتمييزه' },
  { id: 'phonological', label: 'الوعي الصوتي', icon: '👂', hint: 'سماع صوت الحرف في الكلمة' },
  { id: 'syllables', label: 'المقاطع', icon: '🧩', hint: 'الحرف مع المدود والحركات' },
  { id: 'words', label: 'الكلمات', icon: '🖼️', hint: 'كلمات الدرس وصورها' },
  { id: 'reading', label: 'القراءة', icon: '📖', hint: 'جمل الدرس من الكتاب' },
  { id: 'writing', label: 'الكتابة', icon: '✍️', hint: 'كتابة الحرف وإكمال الكلمة' },
]

/** نوع الكلمة لاختيار الرسم: محسوس (له رسم خاص) أو اسم علم (طفل/طفلة) */
export interface WordInfo { word: string; key: string; pic?: PicId; kind: 'object' | 'name' | 'other' }

/** رسوم كلمات الكتاب (المفتاح = الكلمة دون تشكيل). الكلمات غير المذكورة تُعرض نصًا فقط. */
const PICS: Record<string, { pic: PicId; kind: 'object' | 'name' }> = {
  'راعي': { pic: 'raai', kind: 'object' }, 'دار': { pic: 'dar', kind: 'object' }, 'دود': { pic: 'dood', kind: 'object' },
  'باب': { pic: 'bab', kind: 'object' }, 'بوم': { pic: 'bum', kind: 'object' }, 'بير': { pic: 'bir', kind: 'object' },
  'ناموس': { pic: 'namoos', kind: 'object' }, 'زير': { pic: 'zir', kind: 'object' }, 'حيتان': { pic: 'hitan', kind: 'object' },
  'حليب': { pic: 'halib', kind: 'object' }, 'توت': { pic: 'toot', kind: 'object' }, 'تين': { pic: 'teen', kind: 'object' },
  'تراب': { pic: 'turab', kind: 'object' }, 'فول': { pic: 'fool', kind: 'object' }, 'فيل': { pic: 'feel', kind: 'object' },
  'عازف': { pic: 'aazif', kind: 'object' }, 'عود': { pic: 'oud', kind: 'object' }, 'صوص': { pic: 'soos', kind: 'object' },
  'عصير': { pic: 'aseer', kind: 'object' }, 'نقود': { pic: 'nuqood', kind: 'object' }, 'ثيران': { pic: 'thiran', kind: 'object' },
  'صخور': { pic: 'sukhur', kind: 'object' }, 'نخيل': { pic: 'nakheel', kind: 'object' },
  // أسماء أعلام من الكتاب: رسم طفل/طفلة عام (لا يُستخدم في أنشطة التعرّف بالصورة لأنه لا يميّز الاسم)
  ...Object.fromEntries(['رامي', 'نادر', 'راني', 'نديم', 'سامي', 'نزار', 'مازن', 'حامد', 'بلال', 'جابر', 'ناجي', 'فارس', 'سعيد', 'شادي', 'عاشور', 'رشيد', 'صالح', 'قاسم', 'ثابت', 'خالد'].map((n) => [n, { pic: 'boy' as PicId, kind: 'name' as const }])),
  ...Object.fromEntries(['راما', 'دانا', 'ديما', 'سيما', 'حور', 'تالا'].map((n) => [n, { pic: 'girl' as PicId, kind: 'name' as const }])),
}
export const wordInfo = (word: string): WordInfo => { const key = bare(word); const p = PICS[key]; return { word, key, pic: p?.pic, kind: p?.kind ?? 'other' } }

/** كل كلمات الكتاب (الجزء الأول) مع رقم درسها */
export const BOOK_WORDS = LETTERS.flatMap((l) => l.words.map((w) => ({ ...wordInfo(w), lesson: l.lesson })))
  .filter((w, i, a) => a.findIndex((x) => x.key === w.key) === i)
export const hasLetter = (word: string, ch: string) => bare(word).includes(ch)
export const countLetter = (word: string, ch: string) => [...bare(word)].filter((c) => c === ch).length

/** مجموعات حروف متشابهة الشكل (من حروف الجزء الأول فقط) — للتمييز البصري */
const SHAPE_GROUPS = [['ب', 'ت', 'ث', 'ن'], ['ج', 'ح', 'خ'], ['د', 'ر', 'ز'], ['س', 'ش'], ['ص', 'س'], ['ع', 'ف', 'ق'], ['ف', 'ق'], ['ل', 'ن'], ['م', 'س']]
export function lookalikes(ch: string, n = 3): string[] {
  const near = [...new Set(SHAPE_GROUPS.filter((g) => g.includes(ch)).flat())].filter((c) => c !== ch)
  const rest = LETTERS.map((l) => l.char).filter((c) => c !== ch && !near.includes(c))
  return [...near, ...rest].slice(0, n)
}

export interface LessonSpec {
  id: string
  letter: Letter
  index: number               // ترتيبه في الكتاب (0..17)
  unit: number                // المجموعة (كل 3 دروس ثم مراجعة)
  path: string
  words: WordInfo[]           // كلمات الدرس من الكتاب
  objects: WordInfo[]         // كلمات كتاب محسوسة (لها رسم) فيها الحرف — من أي درس
  distractorObjects: WordInfo[] // كلمات كتاب محسوسة ليس فيها الحرف
  distractorWords: WordInfo[] // كلمات كتاب ليس فيها الحرف
  listenDistractors: WordInfo[] // ثلاث كلمات تمييز ثابتة (من أقرب الدروس) لنشاط الاستماع
  clips: { id: string; text: string; use: string }[] // التسجيلات التي يحتاجها الدرس
  syllables: { text: string; label: string }[]
  sentences: { text: string; page: number }[]
  skills: Skill[]
  next?: { path: string; label: string }
}

/** المقاطع المتاحة حتى هذا الدرس فقط (وفق ترتيب ظهور المدود والحركات في الكتاب) */
function syllablesFor(l: Letter) {
  const longs = LONG_VOWELS.filter((v) => v.lesson <= l.lesson).map((v) => ({ text: l.char + v.mark, label: v.name }))
  const shorts = SHORT_VOWELS.filter((v) => v.lesson <= l.lesson).map((v) => ({ text: l.char + v.mark, label: v.name }))
  return [...longs, ...shorts]
}


const unitOf = (id: string) => REVIEWS.findIndex((r) => r.letters.includes(id))

export const LESSONS: LessonSpec[] = LETTERS.map((l, index) => {
  const words = l.words.map(wordInfo)
  const objects = BOOK_WORDS.filter((w) => w.kind === 'object' && hasLetter(w.word, l.char))
  const distractorObjects = BOOK_WORDS.filter((w) => w.kind === 'object' && !hasLetter(w.word, l.char))
  const distractorWords = BOOK_WORDS.filter((w) => !hasLetter(w.word, l.char))
  const syllables = syllablesFor(l)
  const listenDistractors = [...distractorWords].sort((a, b) => Math.abs(a.lesson - l.lesson) - Math.abs(b.lesson - l.lesson) || a.lesson - b.lesson).slice(0, 3)
  const clips = [
    { id: `name_sound:${l.id}`, text: `هَذا حَرْفُ ${withAl(l.name)}. اِسْمُهُ: ${l.name}. وَصَوْتُهُ: ${l.char}ْ.`, use: 'اسم الحرف وصوته' },
    ...syllables.map((x) => ({ id: `syl:${x.text}`, text: x.text, use: `مقطع: ${x.label}` })),
    ...words.map((w) => ({ id: `word:${w.word}`, text: w.word, use: `كلمة الدرس «${w.word}»` })),
    ...listenDistractors.map((w) => ({ id: `word:${w.word}`, text: w.word, use: `كلمة تمييز «${w.word}» (من الدرس ${w.lesson})` })),
    ...l.sentences.map((x) => ({ id: `sentence:${x.text}`, text: x.text, use: `جملة الكتاب ص ${x.page}` })),
  ]
  const skills: Skill[] = ['letters', 'phonological', 'words', 'writing']
  if (syllables.length >= 2) skills.splice(2, 0, 'syllables')
  if (l.sentences.length) skills.splice(skills.indexOf('writing'), 0, 'reading')
  const u = unitOf(l.id)
  const lastInUnit = REVIEWS[u].letters.at(-1) === l.id
  const nextLetter = LETTERS[index + 1]
  return {
    id: l.id, letter: l, index, unit: u, path: l.id === 'ra' ? '/lesson/ra' : `/lesson/${l.id}`,
    words, objects, distractorObjects, distractorWords, listenDistractors, clips, syllables, sentences: l.sentences, skills,
    next: lastInUnit ? { path: `/review/${u}`, label: `مراجعة المجموعة ${u + 1}` }
      : nextLetter ? { path: nextLetter.id === 'ra' ? '/lesson/ra' : `/lesson/${nextLetter.id}`, label: `الدرس التالي: حرف ${nextLetter.name} (${nextLetter.char})` } : undefined,
  }
})
export const lessonById = (id: string) => LESSONS.find((x) => x.id === id)

/** مهارات الدرس الأول المتكامل (صفحة المرحلة 5) */
LESSONS[0].skills = ['letters', 'phonological', 'words', 'writing']

/** الأناشيد في الكتاب تُعرض في موضعها من التسلسل (تُؤدّى مع المعلّم؛ لا نضيف نصوصها) */
export const songsBefore = (page: number, prevPage: number) => SONGS.filter((s) => s.page < page && s.page >= prevPage)
