import { useEffect, useState } from 'react'
import { ZaytounaSays } from '../brand/Zaytouna'
import { Screen } from '../components/Layout'
import { Button, Card, LinkButton } from '../components/ui'
import { useApp } from '../lib/AppState'
import { downloadForOffline, offlineStatus } from '../lib/offline'

/** وضع الطوارئ وعدم الاتصال: تنزيل الدروس، الوضع الخفيف، الاستكمال من آخر نقطة */
export default function Offline() {
  const { settings, update, online } = useApp()
  const [st, setSt] = useState<{ installed: boolean; usageMB?: number }>()
  const [busy, setBusy] = useState(false)
  const [msg, setMsg] = useState('')
  useEffect(() => { offlineStatus().then(setSt) }, [])

  async function download() {
    setBusy(true); setMsg('جارٍ تنزيل الدروس… لا تغلق الصفحة.')
    const r = await downloadForOffline()
    setMsg(r === 'ready' ? 'تم! الدروس محفوظة على جهازك وتعمل دون إنترنت.' : r === 'unsupported' ? 'هذا المتصفح لا يدعم العمل دون اتصال. جرّب متصفح Chrome أو Firefox حديثًا.' : 'لم يكتمل التنزيل هنا. افتح المنصة من رابطها المباشر (وليس من داخل نافذة معاينة) ثم أعد المحاولة.')
    setSt(await offlineStatus()); setBusy(false)
  }

  return (
    <Screen title="وضع الطوارئ وبلا إنترنت">
      <div className="space-y-5">
        <ZaytounaSays mood="calm" size={90}>{online ? 'نزّل الدروس الآن مرة واحدة، لتتعلّم لاحقًا حتى لو انقطع الإنترنت.' : 'أنت الآن دون اتصال. الدروس التي نزّلتها تعمل بشكل طبيعي.'}</ZaytounaSays>
        <Card className="space-y-3">
          <h2 className="text-xl font-bold">١. تنزيل الدروس للاستخدام دون إنترنت</h2>
          <p className="text-ink-soft">الحالة: {st?.installed ? 'الدروس محفوظة على هذا الجهاز ✓' : 'لم تُنزَّل بعد'}{st?.usageMB !== undefined ? ` · المساحة المستخدمة ≈ ${st.usageMB.toFixed(1)} م.ب` : ''}</p>
          <Button onClick={download} disabled={busy || !online} className="text-xl">📥 نزّل الدروس</Button>
          <p role="status" aria-live="polite">{msg}</p>
        </Card>
        <Card className="space-y-3">
          <h2 className="text-xl font-bold">٢. الوضع الخفيف (توفير البيانات والبطارية)</h2>
          <p className="text-ink-soft">يوقف الحركة والزخارف والظلال، ويجعل الخلفية بيضاء بسيطة.</p>
          <Button variant={settings.lite ? 'primary' : 'soft'} aria-pressed={settings.lite} onClick={() => update({ lite: !settings.lite })}>
            {settings.lite ? 'الوضع الخفيف مفعّل ✓' : 'فعّل الوضع الخفيف'}
          </Button>
        </Card>
        <Card className="space-y-3">
          <h2 className="text-xl font-bold">٣. أكمل من حيث توقفت</h2>
          {settings.lastPath ? <LinkButton to={settings.lastPath}>العودة إلى: {settings.lastLabel ?? 'آخر درس'}</LinkButton> : <p className="text-ink-soft">لم تبدأ أي درس بعد.</p>}
        </Card>
        <Card className="bg-beige-100">
          <h2 className="text-lg font-bold">نصائح للميسّرين في الطوارئ</h2>
          <ul className="list-inside list-disc space-y-1">
            <li>الدرس الواحد 3–7 دقائق؛ يمكن التوقف في أي خطوة دون فقدان التقدّم.</li>
            <li>جهاز واحد يكفي لعدة أطفال بالتناوب؛ استخدم «تصدير/استيراد» في شاشة التقدّم.</li>
            <li>لا تسجيل دخول ولا بيانات شخصية؛ كل شيء محفوظ على الجهاز فقط.</li>
          </ul>
        </Card>
      </div>
    </Screen>
  )
}
