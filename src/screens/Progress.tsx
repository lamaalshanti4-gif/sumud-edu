import { useEffect, useRef, useState } from 'react'
import { Screen } from '../components/Layout'
import { Button, Card, LinkButton } from '../components/ui'
import { LETTERS, REVIEWS } from '../content/curriculum'
import { exportAll, getAllProgress, getMoods, getReviews, importAll, resetAll, type LetterProgress, type MoodEntry, type ReviewResult } from '../lib/db'
import { useApp } from '../lib/AppState'
import { RULES, treeGrowth } from '../lib/pedagogy'

/** متابعة التقدّم: للطفل (أوراق ونجوم) وللميسّر (تفاصيل، تصدير/استيراد) */
export default function Progress() {
  const { profile, settings } = useApp()
  const [prog, setProg] = useState<LetterProgress[]>([])
  const [revs, setRevs] = useState<ReviewResult[]>([])
  const [moods, setMoods] = useState<MoodEntry[]>([])
  const [note, setNote] = useState('')
  const file = useRef<HTMLInputElement>(null)
  const load = () => { getAllProgress().then(setProg); getReviews().then(setRevs); getMoods().then(setMoods) }
  useEffect(load, [])

  const by = Object.fromEntries(prog.map((p) => [p.letterId, p]))
  const mastered = prog.filter((p) => p.mastered).length
  const recent = moods.sort((a, b) => a.at - b.at).slice(-RULES.sadStreakFlag)
  const flag = recent.length === RULES.sadStreakFlag && recent.every((m) => m.mood === 'sad' || m.mood === 'scared')

  async function doExport() {
    const blob = new Blob([JSON.stringify(await exportAll(), null, 2)], { type: 'application/json' })
    const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = `sumud-progress-${new Date().toISOString().slice(0, 10)}.json`; a.click()
    setNote('تم حفظ ملف التقدّم.')
  }
  async function doImport(f?: File) {
    if (!f) return
    try { await importAll(JSON.parse(await f.text())); setNote('تم استيراد التقدّم. أعد فتح التطبيق لتحديث كل الشاشات.'); load() } catch { setNote('تعذّر قراءة الملف — تأكد أنه ملف تقدّم من صُمود.') }
  }

  return (
    <Screen title="تقدّمي" wide>
      <div className="grid gap-5 lg:grid-cols-3">
        <Card className="lg:col-span-2">
          <h2 className="mb-1 text-xl font-bold">{profile ? `${profile.avatar} ${profile.nickname}` : 'المتعلّم'}</h2>
          <p className="text-ink-soft">أتقنتَ {mastered} من {LETTERS.length} حرفًا · نموّ الشجرة {Math.round(treeGrowth(prog) * 100)}٪ · عدد الجلسات {settings.sessionCount}</p>
          <div className="mt-3 h-4 overflow-hidden rounded-full bg-beige-100" role="progressbar" aria-valuenow={mastered} aria-valuemin={0} aria-valuemax={LETTERS.length} aria-label="الحروف المتقنة">
            <div className="h-full rounded-full bg-olive-500" style={{ width: `${(mastered / LETTERS.length) * 100}%` }} />
          </div>
          <div className="mt-5 grid grid-cols-3 gap-3 sm:grid-cols-6">
            {LETTERS.map((l) => {
              const p = by[l.id]
              const steps = p ? Object.keys(p.steps).length : 0
              return (
                <div key={l.id} className={`rounded-2xl p-2 text-center ring-1 ${p?.mastered ? 'bg-olive-100 ring-olive-500' : 'bg-white ring-beige-200'}`}>
                  <div className="letter-xl text-4xl">{l.char}</div>
                  <div className="text-sm" aria-label={`${steps} من 5 خطوات`}>{'●'.repeat(steps)}{'○'.repeat(5 - steps)}</div>
                  {p?.checkScore !== undefined && <div className="text-xs text-ink-soft">التحقق {Math.round(p.checkScore * 100)}٪</div>}
                </div>
              )
            })}
          </div>
        </Card>
        <div className="space-y-5">
          <Card>
            <h2 className="mb-2 text-lg font-bold">المراجعات (إتقان ≥ 80٪)</h2>
            <ul className="space-y-1">
              {REVIEWS.map((r) => { const x = revs.find((v) => v.group === r.group); return (
                <li key={r.group} className="flex justify-between"><span>المجموعة {r.group + 1}</span><span>{x ? `${Math.round(x.score * 100)}٪ ${x.passed ? '✓' : '· تدرّب أكثر'}` : '—'}</span></li>
              ) })}
            </ul>
          </Card>
          {flag && (
            <Card className="bg-sky-soft/60">
              <h2 className="text-lg font-bold">تذكير لطيف للميسّر</h2>
              <p>اختار الطفل مشاعر صعبة في آخر {RULES.sadStreakFlag} جلسات. هذا ليس تشخيصًا. يُستحسن قضاء وقت هادئ معه، والتواصل مع مختص الدعم النفسي-الاجتماعي المتاح.</p>
            </Card>
          )}
          <Card>
            <h2 className="mb-2 text-lg font-bold">للميسّر: نقل التقدّم دون إنترنت</h2>
            <div className="flex flex-wrap gap-2">
              <Button variant="soft" onClick={doExport}>تصدير ملف</Button>
              <Button variant="ghost" onClick={() => file.current?.click()}>استيراد ملف</Button>
              <input ref={file} type="file" accept="application/json" className="hidden" onChange={(e) => doImport(e.target.files?.[0])} />
            </div>
            <details className="mt-3"><summary className="tap cursor-pointer py-2 text-sm text-ink-soft">مسح كل البيانات من هذا الجهاز</summary>
              <Button variant="ghost" className="mt-2" onClick={async () => { await resetAll(); setNote('تم المسح.'); load() }}>تأكيد المسح</Button>
            </details>
            <p className="mt-2 text-sm" role="status">{note}</p>
          </Card>
          <LinkButton to="/audio-review" variant="ghost" className="w-full">مراجعة التسجيلات الصوتية (للمختصين)</LinkButton>
        </div>
      </div>
    </Screen>
  )
}
