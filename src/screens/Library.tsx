import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { ZaytounaSays } from '../brand/Zaytouna'
import { Screen } from '../components/Layout'
import { Badge, Card } from '../components/ui'
import { REVIEWS, SONGS } from '../content/curriculum'
import { LESSON1_STEPS } from '../content/lesson1'
import { LESSONS, SKILLS, type LessonSpec, type Skill } from '../content/lessons'
import { useApp } from '../lib/AppState'
import { getAllProgress, getReviews, type LetterProgress, type ReviewResult } from '../lib/db'
import { leafStates, type LeafState } from '../lib/pedagogy'
import { stepsFor } from './LessonPage'

/**
 * المرحلة 6 — مكتبة الدروس: كل دروس الجزء الأول ومراجعاته بترتيب الكتاب،
 * مع تصنيف بالمهارات ومؤشر للمنجز والمتبقي محسوب من تقدّم الطفل المحفوظ على الجهاز.
 */
type Status = 'done' | 'progress' | 'open' | 'locked'
const STATUS: Record<Status, { label: string; icon: string; cls: string }> = {
  done: { label: 'منجز', icon: '✅', cls: 'bg-olive-100 ring-olive-500' },
  progress: { label: 'قيد التعلّم', icon: '⏳', cls: 'bg-sun-soft ring-gold-500' },
  open: { label: 'متاح', icon: '▶', cls: 'bg-white ring-beige-200' },
  locked: { label: 'مقفل', icon: '🔒', cls: 'bg-beige-100 ring-beige-200 [&_.letter-xl]:text-ink-soft' },
}

function lessonStatus(s: LessonSpec, p: LetterProgress | undefined, leaf: LeafState): { st: Status; doneSteps: number; total: number } {
  const keys = s.id === 'ra' ? LESSON1_STEPS.map((x) => 'l1:' + x.id) : stepsFor(s).map((x) => 'lx:' + x)
  const doneSteps = keys.filter((k) => p && k in p.steps).length
  const st: Status = p?.checkScore !== undefined ? 'done' : leaf === 'locked' ? 'locked' : doneSteps || (p && Object.keys(p.steps).length) ? 'progress' : 'open'
  return { st, doneSteps, total: keys.length }
}

export default function Library() {
  const { settings } = useApp()
  const [d, setD] = useState<{ prog: LetterProgress[]; revs: ReviewResult[] }>()
  const [skill, setSkill] = useState<Skill | 'all'>('all')
  useEffect(() => { Promise.all([getAllProgress().catch(() => []), getReviews().catch(() => [])]).then(([prog, revs]) => setD({ prog, revs })) }, [])
  if (!d) return <Screen title="مكتبة الدروس"><p role="status">جارٍ تحميل المكتبة…</p></Screen>

  const leaf = leafStates(d.prog, settings.placementLevel ?? 0)
  const byId = Object.fromEntries(d.prog.map((p) => [p.letterId, p]))
  const info = Object.fromEntries(LESSONS.map((s) => [s.id, lessonStatus(s, byId[s.id], leaf[s.id])]))
  const lessonsDone = LESSONS.filter((s) => info[s.id].st === 'done').length
  const reviewsDone = REVIEWS.filter((r) => d.revs.find((x) => x.group === r.group)?.passed).length
  const total = LESSONS.length + REVIEWS.length, doneAll = lessonsDone + reviewsDone
  const nextLesson = LESSONS.find((s) => info[s.id].st === 'progress' || info[s.id].st === 'open')
  const shown = (s: LessonSpec) => skill === 'all' || s.skills.includes(skill)

  return (
    <Screen title="مكتبة الدروس" wide resumeLabel="مكتبة الدروس">
      <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
        <p className="text-ink-soft">«لغتنا الجميلة» – الصف الأول – الجزء الأول · 18 درسًا و6 مراجعات بترتيب الكتاب</p>
        <Badge source="book" />
      </div>

      <Card className="mb-5 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h2 className="text-xl font-bold">ماذا أنجزت؟</h2>
          {nextLesson && <Link to={nextLesson.path} className="tap inline-flex items-center rounded-2xl bg-olive-700 px-6 py-3 text-lg font-bold text-white hover:bg-olive-900">▶ تابع: الدرس {nextLesson.letter.lesson} (حرف {nextLesson.letter.char})</Link>}
        </div>
        <div className="h-5 overflow-hidden rounded-full bg-beige-200" role="progressbar" aria-label="الدروس والمراجعات المنجزة" aria-valuemin={0} aria-valuemax={total} aria-valuenow={doneAll}>
          <div className="h-full rounded-full bg-olive-500 transition-all" style={{ width: `${(doneAll / total) * 100}%` }} />
        </div>
        <div className="grid gap-3 text-center sm:grid-cols-3">
          <div className="rounded-2xl bg-olive-100 p-3"><p className="text-3xl font-bold" data-testid="lessons-done">{lessonsDone} / {LESSONS.length}</p><p className="text-ink-soft">دروس منجزة</p></div>
          <div className="rounded-2xl bg-sky-soft p-3"><p className="text-3xl font-bold" data-testid="reviews-done">{reviewsDone} / {REVIEWS.length}</p><p className="text-ink-soft">مراجعات منجزة</p></div>
          <div className="rounded-2xl bg-sun-soft p-3"><p className="text-3xl font-bold" data-testid="remaining">{total - doneAll}</p><p className="text-ink-soft">متبقٍّ</p></div>
        </div>
      </Card>

      <div className="mb-5 flex flex-wrap gap-2" role="group" aria-label="تصنيف الدروس حسب المهارة">
        <button type="button" onClick={() => setSkill('all')} aria-pressed={skill === 'all'} className={`tap rounded-full px-4 py-2 font-bold ring-2 ${skill === 'all' ? 'bg-olive-700 text-white ring-olive-700' : 'bg-white ring-beige-200'}`}>كل الدروس ({LESSONS.length})</button>
        {SKILLS.map((k) => (
          <button key={k.id} type="button" onClick={() => setSkill(k.id)} aria-pressed={skill === k.id} title={k.hint}
            className={`tap rounded-full px-4 py-2 font-bold ring-2 ${skill === k.id ? 'bg-olive-700 text-white ring-olive-700' : 'bg-white ring-beige-200'}`}>
            {k.icon} {k.label} ({LESSONS.filter((s) => s.skills.includes(k.id)).length})
          </button>
        ))}
      </div>
      {skill !== 'all' && <p className="mb-4 rounded-2xl bg-beige-100 p-3 text-ink-soft">تعرض الدروس التي تتضمن نشاط «{SKILLS.find((k) => k.id === skill)!.label}»: {SKILLS.find((k) => k.id === skill)!.hint}.</p>}

      <div className="space-y-6">
        {REVIEWS.map((r, u) => {
          const lessons = LESSONS.filter((s) => s.unit === u)
          const first = lessons[0].letter.page, prevReview = u ? REVIEWS[u - 1].page : 0
          const songsStart = SONGS.filter((s) => s.page < first && s.page > prevReview)
          const songsEnd = SONGS.filter((s) => s.page > lessons.at(-1)!.letter.page && s.page < r.page)
          const res = d.revs.find((x) => x.group === r.group)
          const reviewOpen = r.letters.every((id) => byId[id]?.checkScore !== undefined)
          const visible = lessons.filter(shown)
          if (!visible.length && skill !== 'all') return null
          return (
            <section key={u} aria-labelledby={`unit-${u}`} className="rounded-[2rem] bg-white/60 p-4 ring-1 ring-beige-200">
              <div className="mb-3 flex flex-wrap items-baseline justify-between gap-2">
                <h2 id={`unit-${u}`} className="text-xl font-bold text-olive-900">المجموعة {u + 1}: {lessons.map((s) => s.letter.char).join(' · ')}</h2>
                <span className="text-sm text-ink-soft">الدروس {lessons[0].letter.lesson}–{lessons.at(-1)!.letter.lesson} · ص {first}–{r.page}</span>
              </div>
              {skill === 'all' && songsStart.map((s) => <SongNote key={s.title} title={s.title} page={s.page} />)}
              <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
                {visible.map((s) => {
                  const it = info[s.id], m = STATUS[it.st]
                  const body = (
                    <>
                      <div className="flex items-start justify-between gap-2">
                        <span className="letter-xl text-6xl leading-none text-olive-900">{s.letter.char}</span>
                        <span className="rounded-full bg-white/80 px-3 py-0.5 text-sm font-bold">{m.icon} {m.label}</span>
                      </div>
                      <p className="mt-1 text-lg font-bold">الدرس {s.letter.lesson}: حرف {s.letter.name}</p>
                      <p className="text-sm text-ink-soft">ص {s.letter.page} · {s.words.map((w) => w.word).join('، ')}</p>
                      <p className="mt-2 flex flex-wrap gap-1" aria-label="مهارات الدرس">{s.skills.map((k) => { const x = SKILLS.find((y) => y.id === k)!; return <span key={k} title={x.label} className={`rounded-full px-2 text-xs ${skill === k ? 'bg-olive-700 text-white' : 'bg-beige-100'}`}>{x.icon} {x.label}</span> })}</p>
                      <div className="mt-2 h-2 overflow-hidden rounded-full bg-beige-200" aria-hidden="true"><div className="h-full bg-olive-500" style={{ width: `${(it.doneSteps / it.total) * 100}%` }} /></div>
                      <p className="text-xs text-ink-soft">{it.doneSteps} من {it.total} أنشطة</p>
                    </>
                  )
                  return it.st === 'locked'
                    ? <div key={s.id} data-lesson={s.id} data-status={it.st} className={`rounded-3xl p-4 ring-2 ${m.cls}`} aria-label={`الدرس ${s.letter.lesson} مقفل — أنهِ الدرس السابق أولًا`}>{body}</div>
                    : <Link key={s.id} to={s.path} data-lesson={s.id} data-status={it.st} className={`tap block rounded-3xl p-4 ring-2 transition hover:-translate-y-0.5 hover:ring-olive-700 ${m.cls}`}>{body}</Link>
                })}
              </div>
              {skill === 'all' && songsEnd.map((s) => <SongNote key={s.title} title={s.title} page={s.page} />)}
              {skill === 'all' && (reviewOpen
                ? <Link to={`/review/${u}`} data-review={u} className={`tap mt-3 flex items-center justify-between rounded-3xl p-4 ring-2 ${res?.passed ? 'bg-olive-100 ring-olive-500' : 'bg-sky-soft ring-sky-soft'}`}>
                    <span className="text-lg font-bold">🔁 مراجعة المجموعة {u + 1} (ص {r.page})</span>
                    <span className="font-bold">{res?.passed ? `✅ منجزة · ${Math.round(res.score * 100)}%` : res ? `حاول مجددًا · ${Math.round(res.score * 100)}%` : '▶ ابدأ'}</span>
                  </Link>
                : <div data-review={u} className="mt-3 flex items-center justify-between rounded-3xl bg-beige-100 p-4 ring-2 ring-beige-200"><span className="text-lg font-bold">🔒 مراجعة المجموعة {u + 1} (ص {r.page})</span><span className="text-sm">تُفتح بعد إنهاء دروسها الثلاثة</span></div>)}
            </section>
          )
        })}
      </div>
      <div className="mt-6"><ZaytounaSays mood="happy" size={70}>كل درس يُحفظ تقدّمه على هذا الجهاز، فتستطيع أن تكمل لاحقًا من حيث توقفت، حتى دون إنترنت.</ZaytounaSays></div>
    </Screen>
  )
}

function SongNote({ title, page }: { title: string; page: number }) {
  return <p className="my-2 rounded-2xl bg-sun-soft/50 px-4 py-2 text-ink-soft">🎵 نشيد «{title}» — ص {page} في الكتاب (يُؤدّى مع المعلّم)</p>
}
