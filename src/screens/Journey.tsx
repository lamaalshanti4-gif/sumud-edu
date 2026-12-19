import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { Zaytouna } from '../brand/Zaytouna'
import { Screen } from '../components/Layout'
import { Button } from '../components/ui'
import { LETTERS, LONG_VOWELS, REVIEWS, SHORT_VOWELS } from '../content/curriculum'
import { lessonPath } from '../content/lesson1'
import { useApp } from '../lib/AppState'
import { getActivity, getAllProgress, getReviews, type Activity, type LetterProgress, type ReviewResult } from '../lib/db'
import { downloadForOffline, offlineStatus } from '../lib/offline'
import { dueReviews, leafStates, treeGrowth } from '../lib/pedagogy'

/**
 * «رحلتي في التعلم» — لوحة الطالب الرئيسية (المرحلة 4).
 * كل رقم هنا محسوب من نشاط الطفل الفعلي المخزّن على الجهاز، وكل بطاقة تفتح نشاطًا يعمل.
 */
interface Data { prog: LetterProgress[]; revs: ReviewResult[]; act: Record<string, Activity> }

function Ring({ value, total }: { value: number; total: number }) {
  const r = 42, c = 2 * Math.PI * r, f = total ? value / total : 0
  return (
    <svg viewBox="0 0 100 100" className="h-28 w-28" role="img" aria-label={`أتقنت ${value} من ${total} حرفًا`}>
      <circle cx="50" cy="50" r={r} fill="none" stroke="var(--color-beige-200)" strokeWidth="10" />
      <circle cx="50" cy="50" r={r} fill="none" stroke="var(--color-olive-500)" strokeWidth="10" strokeLinecap="round"
        strokeDasharray={`${c * f} ${c}`} transform="rotate(-90 50 50)" />
      <text x="50" y="48" textAnchor="middle" fontSize="24" fontWeight="700" fill="var(--color-olive-900)">{value}</text>
      <text x="50" y="68" textAnchor="middle" fontSize="12" fill="var(--color-ink-soft)">من {total}</text>
    </svg>
  )
}

export default function Journey() {
  const { profile, settings, online, update } = useApp()
  const [d, setD] = useState<Data>()
  const [off, setOff] = useState<{ installed: boolean }>()
  const [dl, setDl] = useState('')
  useEffect(() => {
    Promise.all([getAllProgress().catch(() => []), getReviews().catch(() => []), getActivity()]).then(([prog, revs, act]) => setD({ prog, revs, act }))
    offlineStatus().then(setOff).catch(() => setOff({ installed: false }))
  }, [])
  if (!d) return <Screen title="رحلتي في التعلم"><p role="status">جارٍ التحميل…</p></Screen>

  const st = leafStates(d.prog, settings.placementLevel ?? 0)
  const mastered = d.prog.filter((p) => p.mastered)
  const masteredIds = new Set(mastered.map((p) => p.letterId))
  const started = d.prog.filter((p) => Object.keys(p.steps).length).length
  const next = LETTERS.find((l) => st[l.id] === 'open' || st[l.id] === 'started')
  const nextReview = REVIEWS.find((r) => r.letters.every((id) => d.prog.find((p) => p.letterId === id)?.checkScore !== undefined) && !d.revs.find((x) => x.group === r.group)?.passed)
  const due = dueReviews(d.revs, settings.sessionCount)
  const n = (k: string) => d.act[k]?.count ?? 0
  const lessonOf = (n: number) => LETTERS.find((l) => l.lesson === n)!.id

  // المهارات المتقنة: مرتبطة بتسلسل الكتاب (الحركة/المدّ متقن عندما يُتقن الحرف الذي قُدّم معه)
  const skills = [
    ...LONG_VOWELS.map((v) => ({ t: v.name, ok: masteredIds.has(lessonOf(v.lesson)), how: `بإتقان مراجعة الدرس ${v.lesson}` })),
    ...SHORT_VOWELS.map((v) => ({ t: v.name, ok: masteredIds.has(lessonOf(v.lesson)), how: `بإتقان مراجعة الدرس ${v.lesson}` })),
    { t: 'تركيب الكلمات', ok: n('words_built') >= 5, how: `ركّبتَ ${n('words_built')} من 5 كلمات` },
    { t: 'الكتابة بالإصبع', ok: n('letters_traced') >= 5, how: `كتبتَ ${n('letters_traced')} من 5 حروف` },
    { t: 'الإملاء المسموع', ok: n('dictation_correct') >= 3, how: `${n('dictation_correct')} من 3 كلمات صحيحة` },
    { t: 'نجم التدريبات', ok: (d.act['drills_done']?.best ?? 0) >= 4, how: `أفضل نتيجة ${d.act['drills_done']?.best ?? 0} من 5 نجوم` },
  ]

  const sections = [
    { to: '/library', icon: '📚', title: 'مكتبة الدروس', sub: 'كل دروس الكتاب بالترتيب: المنجز والمتبقي', color: 'bg-beige-100' },
    { to: '/letters', icon: 'أ', title: 'الحروف العربية', sub: `${mastered.length}/18 متقن · ${started} بدأتها`, color: 'bg-olive-100', big: true },
    { to: '/reading', icon: '🧩', title: 'القراءة وتكوين المقاطع والكلمات', sub: `${n('words_built')} كلمة ركّبتها`, color: 'bg-sky-soft' },
    { to: '/writing', icon: '✍️', title: 'الكتابة والتعرّف على الحروف', sub: `${n('letters_traced')} حرفًا كتبته`, color: 'bg-sun-soft' },
    { to: '/games', icon: '🎈', title: 'ألعاب تعليمية', sub: `${n('games_played')} لعبة أنهيتها`, color: 'bg-rose-soft' },
    { to: '/practice', icon: '⭐', title: 'تدريبات قصيرة واختبارات فورية', sub: `${n('drills_done')} تدريب · أفضل ${d.act['drills_done']?.best ?? 0}/5`, color: 'bg-olive-100' },
    { to: '/dictation', icon: '👂', title: 'إملاء مسموع', sub: `${n('dictation_correct')} كلمة صحيحة`, color: 'bg-sky-soft' },
  ]

  return (
    <Screen title="رحلتي في التعلم" back={false} wide resumeLabel="رحلتي في التعلم">
      <div className="space-y-6">
        {/* الترحيب والتقدم */}
        <section className="grid items-center gap-5 rounded-[2rem] bg-white p-5 ring-1 ring-beige-200 md:grid-cols-[auto_minmax(0,1fr)_auto]">
          <Zaytouna mood="cheer" size={110} />
          <div>
            <h2 className="text-3xl font-bold text-olive-900">{profile ? `أهلًا يا ${profile.nickname} ${profile.avatar}` : 'أهلًا بك!'}</h2>
            <p className="text-lg text-ink-soft">{next ? <>درسك التالي: حرف <b className="text-olive-900">{next.name} ({next.char})</b> — الدرس {next.lesson} في كتابك.</> : 'أكملت كل حروف الجزء الأول! راجعها متى شئت.'}</p>
            <div className="mt-3 flex flex-wrap gap-2">
              {next && <Link to={lessonPath(next.id)} className="tap inline-flex items-center rounded-2xl bg-olive-700 px-6 text-xl font-bold text-white hover:bg-olive-900">▶ تابع التعلّم</Link>}
              {!profile && <Link to="/welcome" className="tap inline-flex items-center rounded-2xl bg-gold-500 px-6 text-lg font-bold">اختر رمزك ولقبك</Link>}
              {profile && !settings.diagnosticDone && <Link to="/diagnostic" className="tap inline-flex items-center rounded-2xl bg-gold-500 px-6 text-lg font-bold">لعبة «من أين أبدأ؟»</Link>}
              <Link to="/map" className="tap inline-flex items-center rounded-2xl bg-olive-100 px-5 text-lg font-bold text-olive-900">🌳 شجرتي</Link>
            </div>
          </div>
          <div className="flex flex-col items-center">
            <Ring value={mastered.length} total={LETTERS.length} />
            <span className="text-sm text-ink-soft">نموّ الشجرة {Math.round(treeGrowth(d.prog) * 100)}٪</span>
          </div>
        </section>

        {/* خطة اليوم: 3 خطوات قصيرة */}
        <section aria-labelledby="today">
          <h2 id="today" className="mb-3 text-2xl font-bold text-olive-900">خطتي اليوم (حوالي 7 دقائق)</h2>
          <ol className="grid gap-3 md:grid-cols-3">
            {[
              next ? { to: lessonPath(next.id), t: `درس حرف ${next.char}`, s: 'درس تفاعلي من مكتبة الدروس' } : { to: '/letters', t: 'راجع حرفًا تحبه', s: 'من فهرس الحروف' },
              due[0] ? { to: `/review/${due[0].group}`, t: `مراجعة المجموعة ${due[0].group + 1}`, s: 'حان وقت التذكّر' }
                : nextReview ? { to: `/review/${nextReview.group}`, t: `مراجعة المجموعة ${nextReview.group + 1}`, s: 'لتلمع حبّة زيتون ذهبية' }
                : { to: '/reading', t: 'ركّب كلمة', s: 'من كلمات كتابك' },
              { to: '/practice?t=mix', t: 'اختبار سريع', s: '5 أسئلة ونجوم' },
            ].map((x, k) => (
              <li key={k}><Link to={x.to} className="tap flex items-center gap-3 rounded-3xl bg-white p-4 ring-2 ring-beige-200 hover:ring-olive-500">
                <span className="grid h-10 w-10 shrink-0 place-items-center rounded-full bg-gold-500 font-bold">{k + 1}</span>
                <span><span className="block text-lg font-bold text-olive-900">{x.t}</span><span className="block text-sm text-ink-soft">{x.s}</span></span>
              </Link></li>
            ))}
          </ol>
        </section>

        {/* الأقسام */}
        <section aria-labelledby="sections">
          <h2 id="sections" className="mb-3 text-2xl font-bold text-olive-900">أقسام التعلّم</h2>
          <div className="grid grid-cols-2 gap-3 lg:grid-cols-3">
            {sections.map((s) => (
              <Link key={s.to} to={s.to} className={`tap flex flex-col items-center gap-2 rounded-3xl p-5 text-center ring-1 ring-beige-200 transition hover:-translate-y-0.5 hover:ring-olive-500 ${s.color}`}>
                <span className={`grid h-16 w-16 place-items-center rounded-2xl bg-white text-4xl ${s.big ? 'letter-xl text-olive-900' : ''}`} aria-hidden="true">{s.icon}</span>
                <span className="text-lg font-bold leading-snug text-olive-900">{s.title}</span>
                <span className="text-sm text-ink-soft">{s.sub}</span>
              </Link>
            ))}
          </div>
        </section>

        {/* المهارات التي أتقنها */}
        <section aria-labelledby="skills" className="rounded-[2rem] bg-white p-5 ring-1 ring-beige-200">
          <div className="mb-3 flex flex-wrap items-baseline justify-between gap-2">
            <h2 id="skills" className="text-2xl font-bold text-olive-900">مهاراتي</h2>
            <Link to="/progress" className="text-olive-700 underline">التفاصيل الكاملة</Link>
          </div>
          <div className="mb-4">
            <p className="mb-2 font-bold">الحروف التي أتقنتها ({mastered.length})</p>
            <div className="flex flex-wrap gap-2">
              {LETTERS.map((l) => (
                <span key={l.id} title={`حرف ${l.name}`} aria-label={`حرف ${l.name}: ${masteredIds.has(l.id) ? 'أتقنته' : 'لم يُتقن بعد'}`}
                  className={`letter-xl grid h-12 w-12 place-items-center rounded-full text-2xl ${masteredIds.has(l.id) ? 'bg-olive-700 text-white' : 'bg-beige-100 text-ink-soft'}`}>{l.char}</span>
              ))}
            </div>
          </div>
          <ul className="grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
            {skills.map((s) => (
              <li key={s.t} className={`flex items-center gap-3 rounded-2xl p-3 ${s.ok ? 'bg-olive-100' : 'bg-beige-50'}`}>
                <span className={`grid h-9 w-9 shrink-0 place-items-center rounded-full text-lg ${s.ok ? 'bg-gold-500' : 'bg-beige-200'}`} aria-hidden="true">{s.ok ? '★' : '☆'}</span>
                <span><span className="block font-bold">{s.t} <span className="sr-only">{s.ok ? '(أتقنتها)' : '(قيد التعلّم)'}</span></span><span className="block text-sm text-ink-soft">{s.ok ? 'أتقنتها' : s.how}</span></span>
              </li>
            ))}
          </ul>
        </section>

        {/* الطوارئ وضعف الإنترنت */}
        <section aria-labelledby="ready" className="grid gap-3 rounded-[2rem] bg-beige-100 p-5 md:grid-cols-[minmax(0,1fr)_auto] md:items-center">
          <div>
            <h2 id="ready" className="text-xl font-bold text-olive-900">{off?.installed ? '✓ كل الأنشطة جاهزة دون إنترنت' : 'جهّز الأنشطة للعمل دون إنترنت'}</h2>
            <p className="text-ink-soft">{online ? 'متصل الآن.' : 'أنت دون اتصال — الأنشطة المنزّلة تعمل.'} الدروس والألعاب والتدريبات كلها تعمل على الجهاز ولا تحتاج إلى الإنترنت بعد التنزيل.</p>
            <p role="status" aria-live="polite" className="text-sm">{dl}</p>
          </div>
          <div className="flex flex-wrap gap-2">
            {!off?.installed && <Button onClick={async () => { setDl('جارٍ التنزيل…'); const r = await downloadForOffline(); setDl(r === 'ready' ? 'تم! الأنشطة محفوظة على جهازك.' : 'تعذّر التنزيل هنا — افتح المنصة من رابطها المباشر ثم أعد المحاولة.'); setOff(await offlineStatus().catch(() => ({ installed: false }))) }} disabled={!online}>📥 نزّل الأنشطة</Button>}
            <Button variant={settings.lite ? 'primary' : 'ghost'} aria-pressed={settings.lite} onClick={() => update({ lite: !settings.lite })}>🔋 {settings.lite ? 'الوضع الخفيف مفعّل' : 'وفّر البطارية'}</Button>
          </div>
        </section>
      </div>
    </Screen>
  )
}
