/**
 * المرحلة 5 — الدرس التفاعلي الأول: حرف الراء (ر)
 * المصدر: «لغتنا الجميلة» – الصف الأول – الجزء الأول، الدرس 1 (ص 17).
 *
 * من الكتاب: الحرف ر، كلمات الدرس (راعي، رامي، راما)، المدّ بالألف (را)، قيمة الدرس.
 * كلمات التمييز غير المحتوية على الراء (باب، دود) وكلمة (دار) من كلمات الدرسين 2 و3 في الكتاب نفسه،
 * ولا تُقدَّم هنا للقراءة بل للاستماع والتمييز الصوتي فقط.
 * الرسوم التوضيحية والأنشطة وأسئلة الاختبار: تصميم تعليمي من المنصة (لا تُنسب إلى المنهاج).
 */
import { letterById } from './curriculum'

export const L1 = letterById('ra')!

export type ArtId = 'raai' | 'rami' | 'rama' | 'dar' | 'bab' | 'dood'

export interface PicWord { word: string; art: ArtId; hasRa: boolean; clip: string; note: string; fromLesson: number }

/** أمثلة مصوّرة لكلمات تبدأ بالراء — كلمات الدرس 1 في الكتاب */
export const EXAMPLES: PicWord[] = [
  { word: 'راعي', art: 'raai', hasRa: true, clip: 'word:راعي', note: 'الراعي يرعى الغنم', fromLesson: 1 },
  { word: 'رامي', art: 'rami', hasRa: true, clip: 'word:رامي', note: 'رامي صديقنا', fromLesson: 1 },
  { word: 'راما', art: 'rama', hasRa: true, clip: 'word:راما', note: 'راما صديقتنا', fromLesson: 1 },
]

/** كلمات نشاط الاستماع والتمييز: «هل تسمع صوت الراء؟» */
export const LISTEN: PicWord[] = [
  ...EXAMPLES,
  { word: 'دار', art: 'dar', hasRa: true, clip: 'word:دار', note: 'الراء في آخر الكلمة', fromLesson: 2 },
  { word: 'باب', art: 'bab', hasRa: false, clip: 'word:باب', note: 'لا راء فيها', fromLesson: 3 },
  { word: 'دود', art: 'dood', hasRa: false, clip: 'word:دود', note: 'لا راء فيها', fromLesson: 2 },
]

/** حروف قريبة الشكل لتدريب التمييز البصري (ر ز و د) — تمييز بالشكل فقط، لا تُدرَّس أسماؤها هنا */
export const LOOKALIKES = ['ز', 'و', 'د']

/** التسجيلات التي يحتاجها الدرس (تُولَّد في ElevenLabs وتُراجع بشريًا قبل التشغيل) */
export const LESSON1_CLIPS: { id: string; text: string; use: string }[] = [
  { id: 'l1:sound', text: 'را', use: 'صوت الحرف مع المدّ بالألف' },
  { id: 'name_sound:ra', text: 'هَذا حَرْفُ الرّاء. اِسْمُهُ: راء. وَصَوْتُهُ: رْ.', use: 'اسم الحرف وصوته' },
  { id: 'l1:listen_prompt', text: 'اِسْتَمِعْ جَيِّدًا: هَلْ تَسْمَعُ صَوْتَ الرّاءِ في الكَلِمَة؟', use: 'تعليمات نشاط الاستماع' },
  ...LISTEN.map((w) => ({ id: w.clip, text: w.word, use: `كلمة «${w.word}»` })),
]

export const LESSON1_STEPS = [
  { id: 'meet', label: 'أتعرّف الحرف', icon: '👀' },
  { id: 'examples', label: 'كلمات مصوّرة', icon: '🖼️' },
  { id: 'listen', label: 'أستمع وأميّز', icon: '👂' },
  { id: 'choose', label: 'أختار الحرف', icon: '👆' },
  { id: 'match', label: 'أطابق بالصورة', icon: '🔗' },
  { id: 'write', label: 'أكتب الحرف', icon: '✍️' },
  { id: 'quiz', label: 'اختبار قصير', icon: '⭐' },
] as const
export type L1Step = (typeof LESSON1_STEPS)[number]['id']

/** مسار درس الحرف التفاعلي (المرحلة 6: كل الحروف لها صفحة درس تفاعلية؛ الدرس المصغّر القديم يبقى على /letters/:id) */
export const lessonPath = (letterId: string) => `/lesson/${letterId}`
