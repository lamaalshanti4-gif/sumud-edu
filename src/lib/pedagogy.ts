import { LETTERS, REVIEWS } from '../content/curriculum'
import type { LetterProgress, ReviewResult } from './db'

/** قواعد القرارات التربوية المعتمدة في المرحلة الأولى — في مكان واحد ليسهل تعديلها */
export const RULES = {
  diagnosticPass: 0.6,     // يتوقف الاختبار التشخيصي عند أول مستوى أقل من 60%
  errorsBeforeRemedial: 2, // بعد خطأين متتاليين يظهر مسار علاجي مصغّر
  masteryThreshold: 0.8,   // إتقان المراجعة 80%
  spacedSessions: [1, 3, 7], // مراجعة متباعدة بعد 1 و3 و7 جلسات
  sadStreakFlag: 3,        // تنبيه للميسّر بعد 3 جلسات متتالية بمشاعر صعبة (دون تشخيص)
}

export const LESSON_STEPS = [
  { id: 'meet', label: 'أتعرّف الحرف', minutes: 1 },
  { id: 'harakat', label: 'الحركات', minutes: 1 },
  { id: 'mudood', label: 'المدود', minutes: 1 },
  { id: 'words', label: 'كلمات الدرس', minutes: 2 },
  { id: 'check', label: 'تحقّق قصير', minutes: 2 },
] as const

/** حالة الحرف على الخريطة */
export type LeafState = 'locked' | 'open' | 'started' | 'mastered'

export function leafStates(progress: LetterProgress[], placementLevel = 0): Record<string, LeafState> {
  const byId = Object.fromEntries(progress.map((p) => [p.letterId, p]))
  const out: Record<string, LeafState> = {}
  let unlocked = true
  LETTERS.forEach((l, i) => {
    const p = byId[l.id]
    const placedPast = Math.floor(i / 3) < placementLevel
    if (p?.mastered || (placedPast && !p)) out[l.id] = p?.mastered ? 'mastered' : 'open'
    else if (p && Object.keys(p.steps).length) out[l.id] = 'started'
    else out[l.id] = unlocked ? 'open' : 'locked'
    // يُفتح الحرف التالي بعد إتمام التحقق في الحرف الحالي، أو إذا كان ضمن مستوى تجاوزه التشخيص
    if (!(p?.checkScore !== undefined || placedPast)) unlocked = false
  })
  return out
}

/** المراجعات المستحقة وفق التكرار المتباعد */
export function dueReviews(results: ReviewResult[], sessionCount: number) {
  return results
    .filter((r) => r.passed)
    .filter((r) => RULES.spacedSessions.some((gap) => sessionCount - r.session === gap))
    .map((r) => REVIEWS[r.group])
}

export function treeGrowth(progress: LetterProgress[]) {
  return progress.filter((p) => p.mastered).length / LETTERS.length
}
