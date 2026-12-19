/**
 * محتوى مأخوذ من كتاب «لغتنا الجميلة» – الصف الأول الأساسي – الجزء الأول
 * (مركز المناهج الفلسطيني، ط4، 2020). أرقام الصفحات = أرقام الصفحات المطبوعة في الكتاب.
 *
 * قاعدة الأمانة العلمية: كل عنصر يحمل `source`:
 *   'book'   = منقول من الكتاب كما هو (الكلمات والجمل تُكتب بالتشكيل الوارد في الكتاب فقط).
 *   'design' = إضافة تصميمية من الباحثة (اختبار تشخيصي، إملاء، ألعاب...) ولا تُنسب إلى المنهاج.
 */

export type Source = 'book' | 'design'

export interface Letter {
  id: string          // معرّف لاتيني ثابت للمسارات والملفات الصوتية
  char: string        // الحرف
  name: string        // اسم الحرف (يختلف عن صوته)
  lesson: number      // رقم الدرس في الكتاب
  page: number        // صفحة بداية الدرس في الكتاب
  words: string[]     // كلمات الدرس كما وردت في الكتاب
  sentences: { text: string; page: number }[]
  value?: string      // القيمة المستهدفة في الدرس (حيث تحققتُ منها)
  introduces?: { kind: 'long' | 'short'; mark: string; label: string; example: string }
}

export const LETTERS: Letter[] = [
  { id: 'ra', char: 'ر', name: 'راء', lesson: 1, page: 17, words: ['راعي', 'رامي', 'راما'], sentences: [],
    value: 'مراعاة قواعد الأمن والسلامة في الطريق',
    introduces: { kind: 'long', mark: 'ا', label: 'المدّ بالألف', example: 'را' } },
  { id: 'dal', char: 'د', name: 'دال', lesson: 2, page: 23, words: ['دانا', 'دور', 'دار', 'دود'], sentences: [],
    value: 'تقدير مكانة مدينة القدس الدينية والتاريخية',
    introduces: { kind: 'long', mark: 'و', label: 'المدّ بالواو', example: 'دو' } },
  { id: 'ba', char: 'ب', name: 'باء', lesson: 3, page: 29, words: ['باب', 'بوم', 'بير'], sentences: [{ text: 'باب داري بير', page: 33 }],
    value: 'تعميق الارتباط بالأرض وفلاحتها',
    introduces: { kind: 'long', mark: 'ي', label: 'المدّ بالياء', example: 'بي' } },
  { id: 'mim', char: 'م', name: 'ميم', lesson: 4, page: 39, words: ['ديما', 'ناموس', 'رامي'], sentences: [{ text: 'دار رامي', page: 43 }],
    value: 'إدراك أهمية المزرعة وتربية المواشي والطيور' },
  { id: 'nun', char: 'ن', name: 'نون', lesson: 5, page: 45, words: ['نادر', 'نور', 'راني', 'نَديم', 'رنين'],
    sentences: [{ text: 'نامَ نَديم', page: 50 }, { text: 'دينار نورا', page: 50 }],
    value: 'الحرص على سلامة الجسم',
    introduces: { kind: 'short', mark: 'َ', label: 'الفتحة', example: 'نَ' } },
  { id: 'sin', char: 'س', name: 'سين', lesson: 6, page: 53, words: ['سامي', 'سوس', 'سيما'],
    sentences: [{ text: 'درس نسيم', page: 58 }, { text: 'سار سمير', page: 58 }],
    value: 'تقدير اهتمام الوالدين بأبنائهم وإسعادهم' },
  { id: 'zay', char: 'ز', name: 'زاي', lesson: 7, page: 65, words: ['نزار', 'زير', 'مازِن'],
    sentences: [{ text: 'زارَ مازِن دارَ سَمير', page: 70 }],
    value: 'مشاركة الأصدقاء في مناسباتهم السعيدة',
    introduces: { kind: 'short', mark: 'ِ', label: 'الكسرة', example: 'زِ' } },
  { id: 'ha', char: 'ح', name: 'حاء', lesson: 8, page: 73, words: ['حامد', 'حور', 'حيتان'],
    sentences: [{ text: 'رَبح حامد', page: 78 }, { text: 'سبح باسم', page: 78 }] },
  { id: 'lam', char: 'ل', name: 'لام', lesson: 9, page: 81, words: ['بلال', 'لولو', 'حليب'],
    sentences: [{ text: 'لبس بلال', page: 86 }, { text: 'درس نبيل', page: 86 }] },
  { id: 'ta', char: 'ت', name: 'تاء', lesson: 10, page: 93, words: ['تالا', 'توت', 'تين', 'تُراب'],
    sentences: [{ text: 'درس تميم', page: 99 }, { text: 'درست تالا', page: 99 }],
    introduces: { kind: 'short', mark: 'ُ', label: 'الضمة', example: 'تُ' } },
  { id: 'jim', char: 'ج', name: 'جيم', lesson: 11, page: 103, words: ['جابر', 'جود', 'ناجي'],
    sentences: [{ text: 'رسم جلال دار حنين', page: 109 }],
    introduces: { kind: 'short', mark: 'ْ', label: 'السكون', example: 'جْ' } },
  { id: 'fa', char: 'ف', name: 'فاء', lesson: 12, page: 113, words: ['فارس', 'فول', 'فيل'],
    sentences: [{ text: 'فرحت منال', page: 118 }, { text: 'رسم فادي', page: 118 }] },
  { id: 'ayn', char: 'ع', name: 'عين', lesson: 13, page: 125, words: ['عازف', 'عود', 'سعيد'],
    sentences: [{ text: 'جاع سعيد', page: 130 }, { text: 'عامر لاعب سريع', page: 130 }] },
  { id: 'shin', char: 'ش', name: 'شين', lesson: 14, page: 133, words: ['شادي', 'عاشور', 'رشيد'],
    sentences: [{ text: 'شادي شاعر', page: 138 }, { text: 'شربت فرح شراب توت', page: 138 }] },
  { id: 'sad', char: 'ص', name: 'صاد', lesson: 15, page: 141, words: ['صالح', 'صوص', 'عصير'],
    sentences: [{ text: 'صامت صباح', page: 146 }, { text: 'عصفور صابر جميل', page: 146 }] },
  { id: 'qaf', char: 'ق', name: 'قاف', lesson: 16, page: 153, words: ['قاسم', 'نقود', 'فقير'],
    sentences: [{ text: 'سنابل قمح', page: 158 }, { text: 'صندوق نقود', page: 158 }, { text: 'حقلي جميل', page: 158 }] },
  { id: 'tha', char: 'ث', name: 'ثاء', lesson: 17, page: 161, words: ['ثابت', 'منثور', 'ثيران'],
    sentences: [{ text: 'ثابت صديق عثمان', page: 166 }, { text: 'حرث مازن حقل عادل', page: 166 }] },
  { id: 'kha', char: 'خ', name: 'خاء', lesson: 18, page: 169, words: ['خالد', 'صخور', 'نخيل'],
    sentences: [{ text: 'بستان نخيل', page: 174 }, { text: 'خاتم خلود جميل', page: 174 }] },
]

/** مراجعة بعد كل ثلاثة دروس كما في الكتاب */
export const REVIEWS = [
  { group: 0, page: 36, letters: ['ra', 'dal', 'ba'] },
  { group: 1, page: 61, letters: ['mim', 'nun', 'sin'] },
  { group: 2, page: 90, letters: ['zay', 'ha', 'lam'] },
  { group: 3, page: 122, letters: ['ta', 'jim', 'fa'] },
  { group: 4, page: 150, letters: ['ayn', 'shin', 'sad'] },
  { group: 5, page: 179, letters: ['qaf', 'tha', 'kha'] },
]

export const SONGS = [
  { title: 'مدرستي', page: 16 }, { title: 'الفلاح', page: 35 }, { title: 'زقزق يا عصفور', page: 60 },
  { title: 'أفديك يا وطني', page: 89 }, { title: 'أمي وأبي', page: 121 }, { title: 'هيّا', page: 149 },
  { title: 'وطني', page: 178 },
]

/** الحركات القصيرة بترتيب ظهورها في الكتاب */
export const SHORT_VOWELS = [
  { mark: 'َ', name: 'الفتحة', lesson: 5, page: 49 },
  { mark: 'ِ', name: 'الكسرة', lesson: 7, page: 69 },
  { mark: 'ُ', name: 'الضمة', lesson: 10, page: 97 },
  { mark: 'ْ', name: 'السكون', lesson: 11, page: 107 },
]

/** المدود بترتيب ظهورها: ا (د1) و (د2) ي (د3) */
export const LONG_VOWELS = [
  { mark: 'ا', name: 'المدّ بالألف', lesson: 1 },
  { mark: 'و', name: 'المدّ بالواو', lesson: 2 },
  { mark: 'ي', name: 'المدّ بالياء', lesson: 3 },
]

/** مهارات غير مقررة في الجزء الأول — لا تُدرَّس في المنصة حتى لا يُنسب للمنهاج ما ليس فيه */
export const NOT_IN_PART_ONE = ['التنوين', 'الشدة', 'ال التعريف', 'التاء المربوطة', 'الهمزة', 'الحروف: ط ظ ض ذ غ ك هـ']

/** اسم الحرف معرّفًا بأل مع الشدّة في الحروف الشمسية: الدّال، النّون، الباء… */
const SUN = new Set([...'تثدذرزسشصضطظلن'])
export const withAl = (name: string) => (SUN.has(name[0]) ? 'ال' + name[0] + 'ّ' + name.slice(1) : 'ال' + name)

export const letterById = (id: string) => LETTERS.find((l) => l.id === id)
export const groupOf = (letterId: string) => REVIEWS.find((r) => r.letters.includes(letterId))!

/** يفكك الكلمة إلى حروف (مع إبقاء الحركة ملتصقة بحرفها) */
export function splitLetters(word: string): string[] {
  const out: string[] = []
  for (const ch of word.replace(/\s/g, '')) {
    if (/[ً-ْ]/.test(ch) && out.length) out[out.length - 1] += ch
    else out.push(ch)
  }
  return out
}

/** يزيل التشكيل للمقارنة */
export const bare = (s: string) => s.replace(/[ً-ْ]/g, '')

/** الحروف التي لا تتصل بما بعدها */
const NON_JOINERS = new Set(['ا', 'د', 'ذ', 'ر', 'ز', 'و'])
const ZWJ = '‍'
/** أشكال الحرف حسب موقعه في الكلمة */
export function letterForms(ch: string) {
  const joinsNext = !NON_JOINERS.has(ch)
  return {
    isolated: ch,
    initial: joinsNext ? ch + ZWJ : ch,
    medial: joinsNext ? ZWJ + ch + ZWJ : ZWJ + ch,
    final: ZWJ + ch,
  }
}
