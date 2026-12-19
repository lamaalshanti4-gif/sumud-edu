import { Link } from 'react-router-dom'
import { Logo } from '../brand/Logo'
import { Portrait } from '../brand/Portrait'
import { Zaytouna } from '../brand/Zaytouna'
import { LinkButton } from '../components/ui'
import { useApp } from '../lib/AppState'

export default function Home() {
  const { settings, profile } = useApp()
  const start = profile ? (settings.diagnosticDone ? '/map' : '/diagnostic') : '/welcome'
  return (
    <div className="min-h-dvh bg-beige-50">
      <div className="tatreez-band decor" aria-hidden="true" />
      <main id="main" className="mx-auto flex max-w-5xl flex-col gap-10 px-5 py-8">
        <header className="flex flex-wrap items-center justify-between gap-3">
          <Logo size={64} />
          <nav aria-label="روابط سريعة" className="flex flex-wrap gap-1 text-base">
            <Link className="tap inline-flex items-center whitespace-nowrap rounded-xl px-3 hover:bg-beige-100" to="/library">📚 مكتبة الدروس</Link>
            <Link className="tap inline-flex items-center whitespace-nowrap rounded-xl px-3 hover:bg-beige-100" to="/platform">عن المنصة</Link>
            <Link className="tap inline-flex items-center whitespace-nowrap rounded-xl px-3 hover:bg-beige-100" to="/offline">بلا إنترنت</Link>
            <Link className="tap inline-flex items-center whitespace-nowrap rounded-xl px-3 hover:bg-beige-100" to="/about">عن المشروع</Link>
            <Link className="tap inline-flex items-center whitespace-nowrap rounded-xl px-3 hover:bg-beige-100" to="/researcher">عن الباحثة</Link>
          </nav>
        </header>

        <section className="grid items-center gap-8 md:grid-cols-[1.2fr_1fr]">
          <div className="space-y-5">
            <p className="font-display text-gold-700">لطلبة الصف الأول — في البيت، في الخيمة، في مركز الإيواء</p>
            <h1 className="text-4xl font-bold leading-snug text-olive-900 md:text-5xl">من الحرفِ الأوّل…<br />نُعيد بناءَ المستقبل</h1>
            <p className="max-w-prose text-xl text-ink-soft">
              صُمود منصّة لتأسيس القراءة والكتابة مبنيّة على كتاب «لغتنا الجميلة» للصف الأول.
              دروس قصيرة (3–7 دقائق)، تعمل دون إنترنت، دون تسجيل دخول، وتحفظ التقدّم على الجهاز.
            </p>
            <div className="flex flex-wrap gap-3">
              <LinkButton to={start} className="px-8 py-4 text-2xl">ابدأ رحلة التعلّم</LinkButton>
              {profile && <LinkButton to="/journey" variant="gold">🎒 رحلتي في التعلم</LinkButton>}
              {settings.lastPath && profile && (
                <LinkButton to={settings.lastPath} variant="soft">أكمل من حيث توقفت{settings.lastLabel ? `: ${settings.lastLabel}` : ''}</LinkButton>
              )}
            </div>
          </div>
          <div className="relative mx-auto">
            <div className="decor absolute inset-0 -z-0 m-auto h-64 w-64 rounded-full bg-sun-soft" aria-hidden="true" />
            <div className="relative"><Zaytouna mood="cheer" size={220} label="زيتونة ترحّب بك" /></div>
          </div>
        </section>

        <section aria-label="ما يميّز صُمود" className="grid gap-4 sm:grid-cols-3">
          {[
            ['دروس قصيرة', 'كل درس من 3 إلى 7 دقائق، ويُستكمل من آخر نقطة.'],
            ['تعمل دون إنترنت', 'نزّل الدروس مرة واحدة، ثم تعلّم في أي مكان.'],
            ['آمنة ولطيفة', 'بلا حسابات ولا بيانات شخصية، وتشجيع دائم بلا عقاب.'],
          ].map(([t, d]) => (
            <div key={t} className="rounded-3xl bg-white p-5 ring-1 ring-beige-200">
              <h2 className="text-xl font-bold text-olive-700">{t}</h2>
              <p className="text-ink-soft">{d}</p>
            </div>
          ))}
        </section>

        <section aria-labelledby="researcher-intro" className="relative overflow-hidden rounded-[2rem] bg-olive-900 text-beige-50 ring-1 ring-gold-500/40">
          <div className="tatreez-band decor opacity-60" aria-hidden="true" />
          <div className="grid items-center gap-8 px-6 py-8 md:grid-cols-[auto_minmax(0,1fr)] md:px-10">
            <Portrait size={210} />
            <div className="space-y-3">
              <p className="font-display text-[#E9C878]">الباحثة ومطوّرة المشروع</p>
              <h2 id="researcher-intro" className="text-3xl font-bold">لمى نشأت الشنطي</h2>
              <p className="text-lg text-beige-100">باحثة ماجستير في المناهج وطرق التدريس بالجامعة الإسلامية بغزة، معلمة ومتخصصة في التعليم الأساسي، وحاصلة على المركز الأول عربيًا في البحث التعليمي برعاية جامعة قطر.</p>
              <p className="text-beige-100">إشراف: الأستاذ الدكتور مجدي سعيد عقل · مساق تصميم المحتوى الرقمي</p>
              <Link to="/researcher" className="tap inline-flex items-center gap-2 rounded-2xl bg-gold-500 px-6 py-3 text-lg font-bold text-ink hover:brightness-95">تعرّف إلى الباحثة</Link>
            </div>
          </div>
        </section>

        <footer className="border-t border-beige-200 pt-4 text-sm text-ink-soft">
          إعداد الباحثة: لمى نشأت الشنطي · إشراف: الأستاذ الدكتور مجدي سعيد عقل · مساق تصميم المحتوى الرقمي
        </footer>
      </main>
    </div>
  )
}
