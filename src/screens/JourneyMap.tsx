import { useEffect, useState } from 'react'
import { lessonPath } from '../content/lesson1'
import { useNavigate } from 'react-router-dom'
import { ZaytounaSays } from '../brand/Zaytouna'
import { ln } from '../content/voice'
import { Screen } from '../components/Layout'
import { LinkButton } from '../components/ui'
import { LETTERS, REVIEWS } from '../content/curriculum'
import { useApp } from '../lib/AppState'
import { getAllProgress, getReviews, type LetterProgress, type ReviewResult } from '../lib/db'
import { dueReviews, leafStates, treeGrowth, type LeafState } from '../lib/pedagogy'

/**
 * خريطة الرحلة: شجرة زيتون تنمو مع الإتقان.
 * 6 أغصان = 6 مجموعات في الكتاب؛ 3 أوراق = 3 حروف؛ حبة زيتون = مراجعة المجموعة.
 */
const LEAF_FILL: Record<LeafState, string> = { locked: '#EFE6D2', open: '#FFFFFF', started: 'var(--color-olive-300)', mastered: 'var(--color-olive-700)' }
const LEAF_LABEL: Record<LeafState, string> = { locked: 'مغلق الآن', open: 'جاهز للتعلّم', started: 'بدأته', mastered: 'أتقنته' }

export default function JourneyMap() {
  const nav = useNavigate()
  const { settings, profile } = useApp()
  const [progress, setProgress] = useState<LetterProgress[]>([])
  const [reviews, setReviews] = useState<ReviewResult[]>([])
  useEffect(() => { getAllProgress().then(setProgress); getReviews().then(setReviews) }, [])

  const states = leafStates(progress, settings.placementLevel ?? 0)
  const growth = treeGrowth(progress)
  const scale = 0.8 + growth * 0.2
  const due = dueReviews(reviews, settings.sessionCount)
  const nextLetter = LETTERS.find((l) => states[l.id] === 'open' || states[l.id] === 'started')

  const branches = REVIEWS.map((r, g) => {
    const side = g % 2 === 0 ? 1 : -1 // يمين ثم يسار (RTL: الرحلة تبدأ من اليمين)
    const y0 = 330 - g * 45
    const x1 = 200 + side * 150, y1 = y0 - 55
    return { r, g, side, y0, x1, y1 }
  })

  const go = (id: string, st: LeafState) => { if (st !== 'locked') nav(`/letters/${id}`) }

  return (
    <Screen title="شجرة الزيتون" back={false} wide>
      <div className="grid gap-6 lg:grid-cols-[1.4fr_1fr]">
        <div className="rounded-[var(--radius-card)] bg-gradient-to-b from-sky-soft/60 to-beige-50 p-2 ring-1 ring-beige-200">
          <svg viewBox="0 0 400 440" className="mx-auto w-full max-w-[560px]" role="group" aria-label={`شجرة الزيتون: أتقنت ${progress.filter((p) => p.mastered).length} من ${LETTERS.length} حرفًا`}>
            <ellipse cx="200" cy="420" rx="160" ry="16" fill="var(--color-beige-200)" />
            <g style={{ transform: `scale(${scale})`, transformOrigin: '200px 420px' }}>
              <path d="M188 420 C192 380 182 330 196 280 C204 240 196 160 200 110 L206 110 C210 170 214 240 208 290 C200 340 214 380 214 420 Z" fill="#8B6B43" />
              {branches.map(({ r, g, side, y0, x1, y1 }) => {
                const reviewDone = reviews.find((x) => x.group === g)?.passed
                return (
                  <g key={g}>
                    <path d={`M200 ${y0} Q${200 + side * 70} ${y0 - 10} ${x1} ${y1}`} stroke="#8B6B43" strokeWidth="7" fill="none" strokeLinecap="round" />
                    {r.letters.map((id, k) => {
                      const t = 0.35 + k * 0.28
                      const bx = 200 + side * 150 * t, by = y0 - 55 * t * t - 4
                      const up = k % 2 === 0 ? -1 : 1
                      const st = states[id]
                      const l = LETTERS.find((x) => x.id === id)!
                      return (
                        <g key={id} role="link" tabIndex={st === 'locked' ? -1 : 0} aria-disabled={st === 'locked'}
                          aria-label={`حرف ${l.name} — ${LEAF_LABEL[st]}`} className={st === 'locked' ? '' : 'cursor-pointer'}
                          onClick={() => go(id, st)} onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); go(id, st) } }}>
                          <g transform={`translate(${bx} ${by + up * 20}) rotate(${side * (up < 0 ? -25 : 20)})`}>
                            <ellipse rx="28" ry="17" fill={LEAF_FILL[st]} stroke="var(--color-olive-700)" strokeWidth={st === 'open' ? 3 : 1.5} strokeDasharray={st === 'locked' ? '4 3' : undefined} />
                          </g>
                          <text x={bx} y={by + up * 20 + 8} textAnchor="middle" fontSize="24" fontWeight="700"
                            fill={st === 'mastered' ? '#fff' : st === 'locked' ? '#9A8F7A' : 'var(--color-olive-900)'} style={{ fontFamily: 'var(--font-body)' }}>{l.char}</text>
                        </g>
                      )
                    })}
                    <g role="link" tabIndex={0} aria-label={`مراجعة المجموعة ${g + 1}${reviewDone ? ' — أتقنتها' : ''}`} className="cursor-pointer"
                      onClick={() => nav(`/review/${g}`)} onKeyDown={(e) => { if (e.key === 'Enter') nav(`/review/${g}`) }}>
                      <ellipse cx={x1 + side * 14} cy={y1 + 4} rx="13" ry="17" fill={reviewDone ? 'var(--color-gold-500)' : '#fff'} stroke="var(--color-gold-700)" strokeWidth="2.5" />
                    </g>
                  </g>
                )
              })}
            </g>
          </svg>
          <div className="flex flex-wrap justify-center gap-3 pb-2 text-sm" aria-hidden="true">
            {(['open', 'started', 'mastered', 'locked'] as LeafState[]).map((s) => (
              <span key={s} className="inline-flex items-center gap-1"><span className="inline-block h-4 w-6 rounded-full ring-1 ring-olive-700" style={{ background: LEAF_FILL[s] }} />{LEAF_LABEL[s]}</span>
            ))}
            <span className="inline-flex items-center gap-1"><span className="inline-block h-4 w-4 rounded-full bg-gold-500" /> مراجعة</span>
          </div>
        </div>

        <div className="space-y-4">
          <ZaytounaSays mood="happy" size={90} say={nextLetter ? ['p:map_next', ln(nextLetter.id)] : undefined}>
            {profile ? `أهلًا يا ${profile.nickname} ${profile.avatar}! ` : ''}
            {nextLetter ? <>ورقتك التالية: حرف <b>{nextLetter.name}</b>.</> : 'شجرتك مكتملة! يمكنك المراجعة دائمًا.'}
          </ZaytounaSays>
          {nextLetter && <LinkButton to={lessonPath(nextLetter.id)} className="w-full text-2xl">تابع: حرف {nextLetter.char}</LinkButton>}
          <LinkButton to="/journey" variant="gold" className="w-full">🎒 رحلتي في التعلم</LinkButton>
          {due.length > 0 && (
            <div className="rounded-3xl bg-sun-soft p-4">
              <p className="font-bold">مراجعة اليوم (تكرار متباعد)</p>
              {due.map((r) => <LinkButton key={r.group} to={`/review/${r.group}`} variant="gold" className="mt-2 w-full">راجع المجموعة {r.group + 1}</LinkButton>)}
            </div>
          )}
          <nav aria-label="أنشطة" className="grid grid-cols-2 gap-3">
            {[
              ['/letters', 'الحروف والحركات', '🔤'], ['/reading', 'أقرأ وأركّب', '🧩'], ['/writing', 'أكتب بإصبعي', '✍️'], ['/dictation', 'إملاء مسموع', '👂'],
              ['/games', 'ألعاب', '🎈'], ['/feelings', 'كيف أشعر اليوم؟', '🌤️'], ['/progress', 'تقدّمي', '🌳'],
              ['/library', 'مكتبة الدروس', '📚'], ['/offline', 'بلا إنترنت', '📥'], ['/platform', 'عن المنصة', '🫒'], ['/about', 'عن المشروع', 'ℹ️'],
            ].map(([to, label, icon]) => (
              <LinkButton key={to} to={to} variant="ghost" className="flex-col !gap-1 py-4 text-base"><span className="text-3xl" aria-hidden="true">{icon}</span>{label}</LinkButton>
            ))}
          </nav>
        </div>
      </div>
    </Screen>
  )
}
