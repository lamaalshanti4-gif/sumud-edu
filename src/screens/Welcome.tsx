import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { ZaytounaSays } from '../brand/Zaytouna'
import { Screen } from '../components/Layout'
import { Button } from '../components/ui'
import { saveProfile } from '../lib/db'
import { useApp } from '../lib/AppState'

/** لقب مستعار + رمز — لا اسم حقيقي، لا عمر، لا موقع (حماية بيانات الطفل) */
const AVATARS = ['🌿', '🌞', '🐦', '🌼', '⭐', '🍉', '🐢', '🌙']
const NICKS = ['نحلة', 'عصفور', 'نجمة', 'قمر', 'وردة', 'غيمة']

export default function Welcome() {
  const nav = useNavigate()
  const { profile, setProfile } = useApp()
  const [avatar, setAvatar] = useState(profile?.avatar ?? AVATARS[0])
  const [nick, setNick] = useState(profile?.nickname ?? NICKS[0])

  async function go() {
    const p = { id: profile?.id ?? crypto.randomUUID(), nickname: nick, avatar, createdAt: profile?.createdAt ?? Date.now() }
    await saveProfile(p); setProfile(p); nav('/diagnostic')
  }

  return (
    <Screen title="مرحبًا بك">
      <div className="space-y-8">
        <ZaytounaSays mood="cheer" size={130} say="welcome">
          <p>مَرْحَبًا يا صَديقي! أَنا <b>زَيْتونَة</b>، وَسَأُرافِقُكَ في رِحْلَةِ الحُروف.</p>
        </ZaytounaSays>

        <fieldset>
          <legend className="mb-3 text-xl font-bold">اختر رمزك</legend>
          <div className="flex flex-wrap gap-3">
            {AVATARS.map((a) => (
              <button key={a} onClick={() => setAvatar(a)} aria-pressed={avatar === a} aria-label={`الرمز ${a}`}
                className={`tap h-20 w-20 rounded-3xl text-4xl ring-2 ${avatar === a ? 'bg-olive-100 ring-olive-700' : 'bg-white ring-beige-200'}`}>{a}</button>
            ))}
          </div>
        </fieldset>

        <fieldset>
          <legend className="mb-3 text-xl font-bold">اختر لقبك</legend>
          <div className="flex flex-wrap gap-3">
            {NICKS.map((n) => (
              <button key={n} onClick={() => setNick(n)} aria-pressed={nick === n}
                className={`tap rounded-2xl px-5 text-xl ring-2 ${nick === n ? 'bg-olive-100 ring-olive-700' : 'bg-white ring-beige-200'}`}>{n}</button>
            ))}
          </div>
          <p className="mt-2 text-sm text-ink-soft">لا نطلب اسمك الحقيقي. كل شيء يُحفظ على هذا الجهاز فقط.</p>
        </fieldset>

        <div className="flex flex-wrap gap-3">
          <Button onClick={go} className="text-2xl">هيّا نبدأ {avatar}</Button>
        </div>
      </div>
    </Screen>
  )
}
