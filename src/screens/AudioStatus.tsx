import { useCallback, useEffect, useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { Screen } from '../components/Layout'
import { Button, Card } from '../components/ui'
import { buildCatalog, LESSON_ORDER, textHash, type CatalogEntry } from '../content/audioCatalog'
import { clearClipCache, fileExists, loadManifest, localKey, playUrl, type Clip } from '../lib/audio'
import { getAudioFiles, getAudioReviews, saveAudioReview, type AudioFile } from '../lib/db'

/**
 * لوحة متابعة الأصوات: كم تسجيلًا تحتاجه الدروس، وكم منها موجود ومعتمد، وكم يحتاج مراجعة أو مفقود.
 * القائمة تُبنى آليًا من محتوى الدروس (audioCatalog). الحالة تُحسب من البيان والملفات الموجودة فعلًا
 * ومن قرارات المراجعة على هذا الجهاز. لا توليد ولا مفاتيح هنا: التوليد بسكربت على جهاز الباحثة.
 */
type St = 'approved' | 'generated' | 'needs_review' | 'rejected' | 'stale' | 'missing'
const LABEL: Record<St, string> = { approved: 'معتمد', generated: 'مولَّد ويعمل', needs_review: 'يحتاج مراجعة', rejected: 'مرفوض', stale: 'نصّه تغيّر', missing: 'مفقود' }
const TONE: Record<St, string> = { approved: 'bg-olive-100', generated: 'bg-sky-soft', needs_review: 'bg-sun-soft', rejected: 'bg-rose-soft', stale: 'bg-beige-100', missing: 'bg-beige-100' }
interface Row { e: CatalogEntry; st: St; take?: Clip; imported?: AudioFile; decisionKey?: string }

export default function AudioStatus() {
  const { entries } = useMemo(() => buildCatalog(), [])
  const [rows, setRows] = useState<Row[] | null>(null)
  const [filter, setFilter] = useState<St | 'all'>('all')
  const [lesson, setLesson] = useState('all')

  const load = useCallback(async () => {
    const m = await loadManifest().catch(() => ({ clips: [] as Clip[] }))
    const rev = Object.fromEntries((await getAudioReviews().catch(() => [])).map((r) => [r.clipId, r.status]))
    const imp = Object.fromEntries((await getAudioFiles().catch(() => [])).map((f) => [f.clipId, f]))
    const out: Row[] = []
    for (const e of entries) {
      const takes = m.clips.filter((c) => c.id === e.id)
      const present: Clip[] = []
      for (const c of takes) if (await fileExists(c.file)) present.push(c)
      const imported = imp[e.id]
      const decided = (c: Clip): Clip['status'] => (rev[c.id + (c.take ? ':' + c.take : '')] as Clip['status'] | undefined) ?? c.status
      let st: St = 'missing'; let take: Clip | undefined; let decisionKey: string | undefined
      const ok = present.find((c) => decided(c) === 'approved')
      const gen = present.find((c) => c.take === 'gen') as (Clip & { textHash?: string }) | undefined
      if (imported && rev[localKey(e.id, imported.at)] === 'approved') st = 'approved'
      else if (ok) { st = 'approved'; take = ok }
      else if (gen?.textHash && gen.textHash !== textHash(e.text)) { st = 'stale'; take = gen }
      else if (present.some((c) => decided(c) === 'generated')) { st = 'generated'; take = present.find((c) => decided(c) === 'generated') }
      else if (present.some((c) => decided(c) === 'needs_review')) { st = 'needs_review'; take = present.find((c) => decided(c) === 'needs_review') }
      else if (imported) st = rev[localKey(e.id, imported.at)] === 'rejected' ? 'rejected' : 'needs_review'
      else if (present.length) { st = 'rejected'; take = present[0] }
      take ??= present[0]
      if (take) decisionKey = take.id + (take.take ? ':' + take.take : '')
      out.push({ e, st, take, imported, decisionKey })
    }
    setRows(out)
  }, [entries])
  useEffect(() => { load() }, [load])

  const count = (rs: Row[], s: St) => rs.filter((r) => r.st === s).length
  const shown = (rows ?? []).filter((r) => (filter === 'all' || r.st === filter) && (lesson === 'all' || r.e.lessons[0] === lesson))

  async function decide(r: Row, status: 'approved' | 'rejected') {
    const key = r.take ? r.decisionKey! : r.imported ? localKey(r.e.id, r.imported.at) : null
    if (!key) return
    await saveAudioReview({ clipId: key, status, at: Date.now() }); clearClipCache(); await load()
  }
  function listen(r: Row) {
    if (r.take) return playUrl(new URL('audio/' + r.take.file, document.baseURI).href).catch(() => undefined)
    if (r.imported) { const u = URL.createObjectURL(r.imported.blob); playUrl(u).catch(() => undefined).finally(() => setTimeout(() => URL.revokeObjectURL(u), 15000)) }
  }
  async function exportDecisions() {
    const m = await loadManifest()
    const rev = await getAudioReviews().catch(() => [])
    const keys = new Map(m.clips.map((c) => [c.id + (c.take ? ':' + c.take : ''), c]))
    const decisions = rev.filter((x) => keys.has(x.clipId)).map((x) => ({ id: keys.get(x.clipId)!.id, take: keys.get(x.clipId)!.take, status: x.status, at: new Date(x.at).toISOString() }))
    const a = document.createElement('a')
    a.href = URL.createObjectURL(new Blob([JSON.stringify({ decisions }, null, 1)], { type: 'application/json' }))
    a.download = 'sumud-audio-decisions.json'; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 5000)
  }

  const all = rows ?? []
  return (
    <Screen title="لوحة متابعة الأصوات" wide>
      <p className="mb-4 text-ink-soft">قائمة موحّدة بكل تسجيل تحتاجه الدروس، مبنية آليًا من محتوى الدروس دون تكرار. لا يُشغَّل أي تسجيل في الدروس قبل اعتماده.</p>
      {!rows ? <p role="status">جارٍ فحص الملفات…</p> : (
        <>
          <div className="mb-4 grid grid-cols-2 gap-3 md:grid-cols-6">
            <Card className="text-center"><div className="text-3xl font-bold" data-testid="n-required">{all.length}</div><div>مطلوب</div></Card>
            {(['approved', 'generated', 'needs_review', 'rejected', 'stale', 'missing'] as St[]).map((s) => (
              <Card key={s} className={`text-center ${TONE[s]}`}><div className="text-3xl font-bold" data-testid={`n-${s}`}>{count(all, s)}</div><div>{LABEL[s]}</div></Card>
            ))}
          </div>
          <Card className="mb-4 overflow-x-auto">
            <table className="w-full text-center text-sm">
              <thead><tr className="font-bold"><th className="p-1 text-start">الدرس</th><th>مطلوب</th><th>يعمل</th><th>مراجعة</th><th>مرفوض</th><th>مفقود</th></tr></thead>
              <tbody>{LESSON_ORDER.map((l) => { const rs = all.filter((r) => r.e.lessons[0] === l.id); return rs.length ? (
                <tr key={l.id} data-lesson-row={l.id} className="border-t border-beige-200"><td className="p-1 text-start">{l.label}</td><td>{rs.length}</td><td>{count(rs, 'approved') + count(rs, 'generated')}</td><td>{count(rs, 'needs_review')}</td><td>{count(rs, 'rejected')}</td><td>{count(rs, 'missing') + count(rs, 'stale')}</td></tr>) : null })}</tbody>
            </table>
          </Card>
          <div className="mb-3 flex flex-wrap items-center gap-2">
            {(['all', 'generated', 'needs_review', 'missing', 'rejected', 'stale', 'approved'] as const).map((s) => (
              <button key={s} type="button" onClick={() => setFilter(s)} aria-pressed={filter === s} className={`tap rounded-full px-4 py-1 font-bold ring-1 ring-beige-200 ${filter === s ? 'bg-olive-700 text-white' : 'bg-white'}`}>{s === 'all' ? 'الكل' : LABEL[s]}</button>
            ))}
            <select value={lesson} onChange={(e) => setLesson(e.target.value)} aria-label="الدرس" className="tap rounded-2xl bg-white px-3 py-1 ring-1 ring-beige-200">
              <option value="all">كل الدروس</option>{LESSON_ORDER.map((l) => <option key={l.id} value={l.id}>{l.label}</option>)}
            </select>
            <Button variant="soft" onClick={exportDecisions}>⬇ تنزيل قرارات المراجعة</Button>
          </div>
          <div className="grid gap-2 md:grid-cols-2">
            {shown.map((r) => (
              <div key={r.e.id} data-clip={r.e.id} data-state={r.st}><Card className="h-full space-y-1">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs text-ink-soft" dir="ltr">{r.e.id}</span>
                  <span className={`rounded-full px-3 text-sm ${TONE[r.st]}`}>{LABEL[r.st]}</span>
                </div>
                <p className="letter-xl text-2xl">{r.e.text}</p>
                <p className="text-xs text-ink-soft">{r.e.uses.join('؛ ')}</p>
                {(r.take || r.imported) && (
                  <div className="flex flex-wrap gap-2">
                    <Button variant="soft" onClick={() => listen(r)}>▶ استمع</Button>
                    {r.st !== 'approved' && <Button variant="ghost" onClick={() => decide(r, 'approved')}>اعتماد</Button>}
                    {r.st !== 'rejected' && <Button variant="ghost" onClick={() => decide(r, 'rejected')}>رفض</Button>}
                  </div>
                )}
              </Card></div>
            ))}
          </div>
          {!shown.length && <p className="text-center text-ink-soft">لا توجد تسجيلات بهذه الحالة.</p>}
        </>
      )}
      <p className="mt-6 text-center"><Link to="/lesson-audio" className="font-bold text-olive-700 underline">تجهيز أصوات الدرس (استيراد ملفات يدويًا)</Link></p>
    </Screen>
  )
}
