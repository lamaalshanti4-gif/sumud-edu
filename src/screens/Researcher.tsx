import { Link } from 'react-router-dom'
import { LogoMark } from '../brand/Logo'
import { Portrait } from '../brand/Portrait'
import { Screen } from '../components/Layout'

/** صفحة «عن الباحثة ومطوّرة المشروع» — النصوص كما كتبتها الباحثة */
const CREDENTIALS = [
  { t: 'باحثة ماجستير في المناهج وطرق التدريس بالجامعة الإسلامية بغزة.', icon: 'cap' },
  { t: 'معلمة ومتخصصة في التعليم الأساسي.', icon: 'book' },
  { t: 'حاصلة على المركز الأول عربيًا في البحث التعليمي برعاية جامعة قطر.', icon: 'star' },
  { t: 'مهتمة بالابتكار التربوي وتصميم المحتوى الرقمي وتوظيف الذكاء الاصطناعي في التعليم.', icon: 'spark' },
] as const

function Icon({ k }: { k: (typeof CREDENTIALS)[number]['icon'] }) {
  const p = { fill: 'none', stroke: 'currentColor', strokeWidth: 1.8, strokeLinecap: 'round' as const, strokeLinejoin: 'round' as const }
  return (
    <svg width="26" height="26" viewBox="0 0 24 24" aria-hidden="true">
      {k === 'cap' && <><path {...p} d="M2 9l10-5 10 5-10 5z" /><path {...p} d="M6 11v5c2 2 10 2 12 0v-5" /></>}
      {k === 'book' && <><path {...p} d="M3 5c3-1 6-1 9 1v14c-3-2-6-2-9-1z" /><path {...p} d="M21 5c-3-1-6-1-9 1v14c3-2 6-2 9-1z" /></>}
      {k === 'star' && <path {...p} d="M12 3l2.7 5.6 6.1.9-4.4 4.3 1 6.1L12 17l-5.4 2.9 1-6.1-4.4-4.3 6.1-.9z" />}
      {k === 'spark' && <><path {...p} d="M12 3v4M12 17v4M3 12h4M17 12h4" /><path {...p} d="M12 8l1.5 2.5L16 12l-2.5 1.5L12 16l-1.5-2.5L8 12l2.5-1.5z" /></>}
    </svg>
  )
}

/** فاصل زخرفي: غصن زيتون صغير بين خطين ذهبيين */
export function OliveDivider({ className = '' }: { className?: string }) {
  return (
    <div className={`flex items-center justify-center gap-3 ${className}`} aria-hidden="true">
      <span className="h-px w-16 bg-gradient-to-l from-gold-500 to-transparent" />
      <svg width="54" height="20" viewBox="0 0 54 20"><path d="M4 10 H50" stroke="var(--color-gold-500)" strokeWidth="1.5" />
        {[12, 22, 32, 42].map((x, i) => <path key={x} d="M0 0 C3 -4 9 -4 12 0 C9 4 3 4 0 0Z" transform={`translate(${x} 10) rotate(${i % 2 ? 35 : -35})`} fill="var(--color-olive-500)" />)}
        <circle cx="27" cy="10" r="2.5" fill="var(--color-gold-500)" /></svg>
      <span className="h-px w-16 bg-gradient-to-r from-gold-500 to-transparent" />
    </div>
  )
}

export default function Researcher() {
  return (
    <Screen title="عن الباحثة ومطوّرة المشروع" wide>
      <article className="overflow-hidden rounded-[2rem] ring-1 ring-gold-500/40">
        {/* الرأس الفاخر: خلفية زيتونية داكنة بخيوط ذهبية */}
        <header className="relative bg-olive-900 px-6 pb-12 pt-10 text-beige-50 md:px-12">
          <div className="tatreez-band decor absolute inset-x-0 top-0 opacity-60" />
          <svg className="decor pointer-events-none absolute -left-10 -top-10 h-72 w-72 opacity-[.12]" viewBox="0 0 100 100" aria-hidden="true">
            <circle cx="50" cy="50" r="48" fill="none" stroke="#D4A23A" strokeWidth=".6" /><circle cx="50" cy="50" r="38" fill="none" stroke="#D4A23A" strokeWidth=".6" />
            <circle cx="50" cy="50" r="28" fill="none" stroke="#D4A23A" strokeWidth=".6" />
          </svg>
          <div className="relative grid items-center gap-10 md:grid-cols-[minmax(0,1fr)_auto]">
            <div className="space-y-4">
              <p className="font-display tracking-wide text-[#E9C878]">صُمود – SUMUD EDU · الباحثة ومطوّرة المشروع</p>
              <h2 className="text-4xl font-bold leading-tight md:text-5xl">الباحثة لمى نشأت الشنطي</h2>
              <p className="max-w-xl text-lg text-beige-100">باحثة ماجستير في المناهج وطرق التدريس بالجامعة الإسلامية بغزة</p>
              <div className="flex items-center gap-3 pt-2 text-[#E9C878]">
                <span className="h-px w-12 bg-[#E9C878]" /><span className="font-display text-sm">من الحرف الأول… نعيد بناء المستقبل</span>
              </div>
            </div>
            <div className="pt-4 md:pt-0"><Portrait size={290} /></div>
          </div>
        </header>

        <div className="space-y-10 bg-white px-6 py-10 md:px-12">
          <section aria-labelledby="cred">
            <h3 id="cred" className="mb-5 text-2xl font-bold text-olive-900">السيرة المختصرة</h3>
            <ul className="grid gap-4 sm:grid-cols-2">
              {CREDENTIALS.map((c) => (
                <li key={c.t} className="flex items-start gap-4 rounded-2xl bg-beige-50 p-5 ring-1 ring-beige-200">
                  <span className="grid h-12 w-12 shrink-0 place-items-center rounded-full bg-olive-900 text-[#E9C878] ring-2 ring-gold-500/60"><Icon k={c.icon} /></span>
                  <span className="text-lg leading-relaxed">{c.t}</span>
                </li>
              ))}
            </ul>
          </section>

          <OliveDivider />

          <section aria-labelledby="mission" className="relative mx-auto max-w-3xl text-center">
            <h3 id="mission" className="mb-4 text-2xl font-bold text-olive-900">رسالتي</h3>
            <blockquote className="relative rounded-3xl bg-beige-50 px-8 py-8 text-xl leading-loose text-ink ring-1 ring-gold-500/50">
              <span className="decor absolute -top-6 right-6 font-display text-7xl leading-none text-gold-500" aria-hidden="true">”</span>
              أسعى إلى توظيف التكنولوجيا والابتكار التربوي في بناء فرص تعليمية مستدامة لأطفال فلسطين، بما يضمن استمرارية التعلم رغم الظروف الطارئة والتحديات التي يعيشها قطاع غزة.
            </blockquote>
          </section>

          <OliveDivider />

          <section aria-label="المعلومات الأكاديمية" className="grid gap-4 md:grid-cols-3">
            {[['الإشراف الأكاديمي', 'الأستاذ الدكتور مجدي سعيد عقل'], ['المساق', 'تصميم المحتوى الرقمي'], ['المشروع', 'صُمود – SUMUD EDU']].map(([k, v]) => (
              <div key={k} className="rounded-2xl border-t-4 border-gold-500 bg-beige-50 p-5 text-center ring-1 ring-beige-200">
                <p className="text-sm text-gold-700">{k}</p>
                <p className="mt-1 font-display text-xl font-bold text-olive-900">{v}</p>
              </div>
            ))}
          </section>

          <div className="flex flex-wrap items-center justify-center gap-4 border-t border-beige-200 pt-6">
            <LogoMark size={48} />
            <Link to="/about" className="tap inline-flex items-center rounded-2xl px-4 text-olive-700 underline">عن مشروع صُمود</Link>
            <Link to="/" className="tap inline-flex items-center rounded-2xl px-4 text-olive-700 underline">الصفحة الرئيسية</Link>
          </div>
        </div>
      </article>
    </Screen>
  )
}
