import { useCallback, useEffect, useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { Screen } from '../components/Layout'
import { Button, Card } from '../components/ui'
import { LESSON1_CLIPS } from '../content/lesson1'
import { LESSONS, lessonById } from '../content/lessons'
import { loadManifest, localKey, playUrl, resolveClip, type ClipState } from '../lib/audio'
import { deleteAudioFile, getAudioFiles, getAudioReviews, saveAudioFile, saveAudioReview, type AudioFile } from '../lib/db'

/**
 * المرحلة 5 — تجهيز أصوات الدرس الأول (للمعلّم/الميسّر/الباحثة).
 * يستورد المعلّم ملفات MP3 المولّدة في ElevenLabs إلى هذا الجهاز، فيستمع إليها ويعتمدها أو يرفضها.
 * لا يُشغَّل أي تسجيل في الدرس قبل اعتماده. التسجيلات تُحفظ على الجهاز فتعمل دون إنترنت.
 */
// الدرس الأول في مشروع الأصوات الأول، والدروس 2–18 في مشروع «أصوات مكتبة الدروس»
const FLOW_URL_L1 = 'https://elevenlabs.io/app/flows/hV1TAV0u5PSoOaGWqXT7'
const FLOW_URL_LIB = 'https://elevenlabs.io/app/flows/M9AMCDYyxnoPSgstu2sE'
const STATE_LABEL: Record<ClipState, string> = {
  playable: 'معتمد ويعمل في الدرس', pending_review: 'بانتظار المراجعة', missing_file: 'لا يوجد ملف بعد', rejected: 'مرفوض', none: 'لا يوجد ملف بعد',
}

export default function LessonAudio() {
  // (المرحلة 6) الصفحة نفسها لكل درس: ?l=معرّف الحرف (الافتراضي: الدرس الأول)
  const [sp, setSp] = useSearchParams()
  const spec = lessonById(sp.get('l') ?? 'ra') ?? LESSONS[0]
  const clips = spec.id === 'ra' ? LESSON1_CLIPS : spec.clips
  const [files, setFiles] = useState<Record<string, AudioFile>>({})
  const [rev, setRev] = useState<Record<string, 'approved' | 'rejected'>>({})
  const [states, setStates] = useState<Record<string, ClipState>>({})
  const [err, setErr] = useState('')
  const [hints, setHints] = useState<Record<string, string>>({})
  useEffect(() => { loadManifest().then((m) => setHints(Object.fromEntries(m.clips.filter((c) => c.reviewHint).map((c) => [c.id, c.reviewHint!])))).catch(() => undefined) }, [])
  const flowUrl = spec.id === 'ra' ? FLOW_URL_L1 : FLOW_URL_LIB

  const load = useCallback(async () => {
    const f = Object.fromEntries((await getAudioFiles()).map((x) => [x.clipId, x]))
    setFiles(f)
    setRev(Object.fromEntries((await getAudioReviews().catch(() => [])).map((r) => [r.clipId, r.status])))
    const s: Record<string, ClipState> = {}
    for (const c of clips) s[c.id] = (await resolveClip(c.id)).state
    setStates(s)
  }, [clips])
  useEffect(() => { load() }, [load])

  async function importFile(clipId: string, file?: File) {
    setErr('')
    if (!file) return
    if (!file.type.startsWith('audio/') && !/\.(mp3|m4a|wav|ogg)$/i.test(file.name)) { setErr('الملف المختار ليس ملفًا صوتيًا.'); return }
    if (file.size > 5 * 1024 * 1024) { setErr('الملف كبير جدًا (الحد 5 ميغابايت).'); return }
    try { await saveAudioFile({ clipId, blob: file, name: file.name, at: Date.now() }); await load() }
    catch { setErr('تعذّر حفظ الملف على هذا الجهاز.') }
  }
  async function mark(f: AudioFile, status: 'approved' | 'rejected') {
    await saveAudioReview({ clipId: localKey(f.clipId, f.at), status, at: Date.now() }); await load()
  }
  async function remove(clipId: string) { await deleteAudioFile(clipId); await load() }
  const listen = (f: AudioFile) => { const u = URL.createObjectURL(f.blob); playUrl(u).catch(() => undefined).finally(() => setTimeout(() => URL.revokeObjectURL(u), 15000)) }

  const ready = clips.filter((c) => states[c.id] === 'playable').length

  return (
    <Screen title={spec.id === 'ra' ? 'تجهيز أصوات الدرس الأول' : `تجهيز أصوات الدرس ${spec.letter.lesson}: حرف ${spec.letter.name}`} wide>
      <label className="mb-4 flex flex-wrap items-center gap-2 font-bold">الدرس:
        <select value={spec.id} onChange={(e) => setSp({ l: e.target.value })} className="tap rounded-2xl bg-white px-4 py-2 ring-1 ring-beige-200">
          {LESSONS.map((x) => <option key={x.id} value={x.id}>الدرس {x.letter.lesson}: حرف {x.letter.name} ({x.letter.char})</option>)}
        </select>
      </label>
      <Card className="mb-4 space-y-2 bg-sun-soft">
        <p><b>كيف تعمل؟</b> افتح مشروع الأصوات في حسابك على <a href={flowUrl} target="_blank" rel="noreferrer" className="font-bold text-olive-700 underline">ElevenLabs</a>، ونزّل التسجيل المناسب لكل سطر بصيغة MP3 (اسم كل تسجيل هناك هو نفسه رمز السطر هنا، مثل word:دانا)، ثم اختره هنا. استمع إليه، واعتمده فقط إذا كان النطق الفصيح صحيحًا وواضحًا.</p>
        <p>التسجيلات تُحفظ على هذا الجهاز وتعمل دون إنترنت. الاعتماد محلي، ويُلغى تلقائيًا إذا استبدلت الملف.</p>
        <p><Link to="/audio-status" className="font-bold text-olive-700 underline">لوحة متابعة الأصوات لكل الدروس</Link></p>
        <p className="font-bold" role="status">جاهز في الدرس: {ready} من {clips.length}</p>
      </Card>
      {err && <p role="alert" className="mb-3 rounded-2xl bg-rose-soft p-3">{err}</p>}
      <div className="grid gap-3 md:grid-cols-2">
        {clips.map((c) => {
          const f = files[c.id]
          const r = f ? rev[localKey(c.id, f.at)] : undefined
          const st = states[c.id]
          return (
            <Card key={c.id} className="space-y-2">
              <div className="flex items-center justify-between gap-2">
                <span className="text-sm text-ink-soft">{c.use}</span>
                <span className={`rounded-full px-3 text-sm ${st === 'playable' ? 'bg-olive-100' : st === 'rejected' ? 'bg-rose-soft' : 'bg-beige-100'}`}>{st ? STATE_LABEL[st] : '…'}</span>
              </div>
              <p className="letter-xl text-3xl">{c.text}</p>
              <p className="text-xs text-ink-soft" dir="ltr">{c.id}</p>
              {hints[c.id] && <p className="rounded-xl bg-beige-100 p-2 text-sm">🔎 {hints[c.id]}</p>}
              <div className="flex flex-wrap items-center gap-2">
                <label className="tap inline-flex cursor-pointer items-center rounded-2xl bg-olive-100 px-5 py-2 font-bold text-olive-900 focus-within:outline focus-within:outline-4 focus-within:outline-gold-500">
                  📂 {f ? 'استبدل الملف' : 'اختر ملف التسجيل (MP3)'}
                  <input type="file" accept="audio/*,.mp3" aria-label={`ملف تسجيل: ${c.use}`} className="sr-only"
                    onChange={(e) => { importFile(c.id, e.target.files?.[0]); e.target.value = '' }} />
                </label>
                <span className="text-sm text-ink-soft">{f ? f.name : 'لم يُختر ملف بعد'}</span>
              </div>
              {f && (
                <div className="flex flex-wrap gap-2">
                  <Button variant="soft" onClick={() => listen(f)}>▶ استمع</Button>
                  <Button variant="ghost" onClick={() => mark(f, 'approved')} aria-pressed={r === 'approved'}>{r === 'approved' ? '✓ معتمد' : 'اعتماد'}</Button>
                  <Button variant="ghost" onClick={() => mark(f, 'rejected')} aria-pressed={r === 'rejected'}>{r === 'rejected' ? '✗ مرفوض' : 'رفض'}</Button>
                  <Button variant="ghost" onClick={() => remove(c.id)}>حذف</Button>
                </div>
              )}
            </Card>
          )
        })}
      </div>
      <p className="mt-6 text-center"><Link to={spec.path} className="font-bold text-olive-700 underline">← العودة إلى الدرس {spec.letter.lesson}</Link></p>
    </Screen>
  )
}
