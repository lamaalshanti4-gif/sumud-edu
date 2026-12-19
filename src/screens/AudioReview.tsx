import { useEffect, useState } from 'react'
import { Screen } from '../components/Layout'
import { Button, Card } from '../components/ui'
import { clearClipCache, fileExists, loadManifest, playUrl, type Clip, type Manifest } from '../lib/audio'
import { getAudioReviews, saveAudioReview, type AudioReview as AR } from '../lib/db'

/**
 * شاشة المراجعة البشرية للتسجيلات (للمختص/المعلّم):
 * يستمع المراجع لكل نسخة ويعتمدها أو يرفضها. الاعتماد هنا محلي على هذا الجهاز؛
 * الاعتماد النهائي يُثبَّت في public/audio/manifest.json (status: approved).
 */
export default function AudioReview() {
  const [m, setM] = useState<Manifest>()
  const [have, setHave] = useState<Record<string, boolean>>({})
  const [rev, setRev] = useState<Record<string, AR>>({})
  useEffect(() => {
    loadManifest().then(async (mm) => {
      setM(mm)
      const h: Record<string, boolean> = {}
      for (const c of mm.clips) h[c.file] = await fileExists(c.file)
      setHave(h)
    })
    getAudioReviews().then((r) => setRev(Object.fromEntries(r.map((x) => [x.clipId, x]))))
  }, [])
  const key = (c: Clip) => c.id + (c.take ? ':' + c.take : '')
  async function mark(c: Clip, status: 'approved' | 'rejected') {
    const r = { clipId: key(c), status, at: Date.now() }
    await saveAudioReview(r); clearClipCache(); setRev({ ...rev, [r.clipId]: r })
  }
  return (
    <Screen title="مراجعة التسجيلات الصوتية" wide>
      <Card className="mb-4 bg-sun-soft">
        <p><b>قاعدة:</b> التسجيلات المولّدة من ElevenLabs تعمل في الدروس مباشرة، ويُوقَف أي تسجيل فورًا عند رفضه هنا (ثم يُعاد توليده). تحقّق من: صحة النطق الفصيح، التمييز بين اسم الحرف وصوته، وضوح الحركة (لا تُبتلع)، طول المدّ، ودفء النبرة.</p>
        {m && <p className="mt-1 text-sm">الصوت: {m.voice.name} · النموذج: {m.voice.model} · وُلِّد: {m.generatedAt}</p>}
      </Card>
      <div className="grid gap-3 md:grid-cols-2">
        {m?.clips.map((c) => {
          const r = rev[key(c)]
          const present = have[c.file]
          return (
            <Card key={key(c)} className="space-y-2">
              <div className="flex items-center justify-between gap-2">
                <span className="text-sm text-ink-soft">{c.purpose} · نسخة {c.take ?? '-'}</span>
                <span className={`rounded-full px-3 text-sm ${r?.status === 'approved' || c.status === 'approved' ? 'bg-olive-100' : r?.status === 'rejected' ? 'bg-rose-soft' : 'bg-beige-100'}`}>
                  {r?.status === 'approved' || c.status === 'approved' ? 'معتمد' : r?.status === 'rejected' ? 'مرفوض' : c.status === 'generated' ? 'مولَّد ويعمل' : 'بانتظار المراجعة'}
                </span>
              </div>
              <p className="letter-xl text-2xl">{c.text}</p>
              {c.reviewHint && <p className="text-sm text-gold-700">⚑ {c.reviewHint}</p>}
              <div className="flex flex-wrap gap-2">
                <Button variant="soft" disabled={!present} onClick={() => playUrl(new URL('audio/' + c.file, document.baseURI).href)}>{present ? '▶ استمع' : 'الملف غير مضاف بعد'}</Button>
                <Button variant="ghost" disabled={!present} onClick={() => mark(c, 'approved')}>اعتماد</Button>
                <Button variant="ghost" disabled={!present} onClick={() => mark(c, 'rejected')}>رفض</Button>
              </div>
              <p className="text-xs text-ink-soft" dir="ltr">public/audio/{c.file}</p>
            </Card>
          )
        })}
      </div>
    </Screen>
  )
}
