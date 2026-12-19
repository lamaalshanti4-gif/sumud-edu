import { useState, type ReactNode } from 'react'
import { Link } from 'react-router-dom'
import { LogoMark } from '../brand/Logo'
import { Zaytouna } from '../brand/Zaytouna'
import { Screen } from '../components/Layout'
import { OliveDivider } from './Researcher'

/**
 * صفحة «عن منصة صمود EDU» — المرحلة الثالثة.
 * النصوص الأساسية (الرؤية، الرسالة، الأهداف، الفئة، المرجعية) كما صاغتها الباحثة حرفيًا.
 * «كيف تحققه المنصة» يربط كل هدف بالشاشات المنفّذة فعلًا في النموذج.
 */
type IconKey = 'eye' | 'compass' | 'book' | 'ear' | 'spark' | 'puzzle' | 'shield' | 'kids' | 'scroll'
function Icon({ k, size = 30 }: { k: IconKey; size?: number }) {
  const p = { fill: 'none', stroke: 'currentColor', strokeWidth: 1.8, strokeLinecap: 'round' as const, strokeLinejoin: 'round' as const }
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" aria-hidden="true">
      {k === 'eye' && <><path {...p} d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12z" /><circle {...p} cx="12" cy="12" r="3" /></>}
      {k === 'compass' && <><circle {...p} cx="12" cy="12" r="9" /><path {...p} d="M15.5 8.5l-2 5-5 2 2-5z" /></>}
      {k === 'book' && <><path {...p} d="M3 5c3-1 6-1 9 1v14c-3-2-6-2-9-1z" /><path {...p} d="M21 5c-3-1-6-1-9 1v14c3-2 6-2 9-1z" /></>}
      {k === 'ear' && <><path {...p} d="M7 9a5 5 0 0 1 10 0c0 3-3 4-3 7a3 3 0 0 1-5 2" /><path {...p} d="M10 9a2 2 0 0 1 4 0" /></>}
      {k === 'spark' && <><path {...p} d="M12 3v4M12 17v4M3 12h4M17 12h4" /><path {...p} d="M12 8l1.5 2.5L16 12l-2.5 1.5L12 16l-1.5-2.5L8 12l2.5-1.5z" /></>}
      {k === 'puzzle' && <path {...p} d="M5 8h3a2 2 0 1 1 4 0h3v3a2 2 0 1 1 0 4v3h-3a2 2 0 1 0-4 0H5v-3a2 2 0 1 0 0-4z" />}
      {k === 'shield' && <><path {...p} d="M12 3l8 3v6c0 5-3.5 8-8 9-4.5-1-8-4-8-9V6z" /><path {...p} d="M9 12l2 2 4-4" /></>}
      {k === 'kids' && <><circle {...p} cx="8" cy="7" r="2.5" /><circle {...p} cx="16" cy="8" r="2" /><path {...p} d="M4 20v-3a4 4 0 0 1 8 0v3M13 20v-2.5a3 3 0 0 1 6 0V20" /></>}
      {k === 'scroll' && <><path {...p} d="M6 4h11a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2H8" /><path {...p} d="M6 4a2 2 0 0 0-2 2v1h4V6a2 2 0 0 0-2-2zM8 20a2 2 0 0 1-2-2V7" /><path {...p} d="M10 9h6M10 13h6" /></>}
    </svg>
  )
}

const GOALS: { t: string; icon: IconKey; how: string; links: [string, string][] }[] = [
  { t: 'تأسيس مهارات القراءة والكتابة.', icon: 'book', how: 'دروس مصغّرة لكل حرف بترتيب الكتاب، وتركيب المقاطع والكلمات، والكتابة بالإصبع.', links: [['/letters', 'الحروف'], ['/reading', 'أقرأ وأركّب'], ['/writing', 'أكتب بإصبعي']] },
  { t: 'تنمية الوعي الصوتي والتمييز بين الحروف.', icon: 'ear', how: 'التمييز بين اسم الحرف وصوته، والحركات والمدود، وإبراز الحرف داخل الكلمة، والإملاء المسموع.', links: [['/letters/ra', 'درس حرف الراء'], ['/dictation', 'إملاء مسموع']] },
  { t: 'تعزيز التعلم الذاتي والتفاعلي.', icon: 'spark', how: 'اختبار تشخيصي يحدد نقطة البداية، ومسار علاجي تلقائي، وشجرة زيتون تنمو مع الإتقان.', links: [['/diagnostic', 'التشخيص'], ['/map', 'شجرة الزيتون'], ['/progress', 'تقدّمي']] },
  { t: 'توفير أنشطة تعليمية مناسبة للأطفال.', icon: 'puzzle', how: 'ألعاب هادئة بلا مؤقت ولا خسارة، وتشجيع إيجابي دائم من «زيتونة»، وركن للمشاعر.', links: [['/games', 'الألعاب'], ['/feelings', 'كيف أشعر اليوم؟']] },
  { t: 'دعم استمرارية التعلم في ظروف الطوارئ.', icon: 'shield', how: 'تعمل دون إنترنت بعد التنزيل، بلا تسجيل دخول، مع وضع خفيف لتوفير الطاقة والاستكمال من آخر نقطة.', links: [['/offline', 'وضع الطوارئ']] },
]

function GoalCard({ g, i }: { g: (typeof GOALS)[number]; i: number }) {
  const [open, setOpen] = useState(false)
  const id = `goal-${i}`
  return (
    <li className={`flex flex-col rounded-3xl bg-white ring-1 transition ${open ? 'ring-gold-500 shadow-md' : 'ring-beige-200 hover:ring-olive-300'}`}>
      <button onClick={() => setOpen(!open)} aria-expanded={open} aria-controls={id}
        className="tap flex w-full items-start gap-4 rounded-3xl p-5 text-right">
        <span className="grid h-14 w-14 shrink-0 place-items-center rounded-2xl bg-olive-100 text-olive-700"><Icon k={g.icon} /></span>
        <span className="flex-1">
          <span className="block font-display text-sm text-gold-700">الهدف {['الأول', 'الثاني', 'الثالث', 'الرابع', 'الخامس'][i]}</span>
          <span className="block text-xl font-bold leading-snug text-olive-900">{g.t}</span>
          <span className="mt-1 block text-sm text-ink-soft">{open ? 'إخفاء' : 'كيف تحققه المنصة؟'}</span>
        </span>
        <svg width="22" height="22" viewBox="0 0 24 24" aria-hidden="true" className={`mt-2 shrink-0 text-olive-700 transition ${open ? 'rotate-180' : ''}`}><path d="M6 9l6 6 6-6" stroke="currentColor" strokeWidth="2.5" fill="none" strokeLinecap="round" /></svg>
      </button>
      {open && (
        <div id={id} className="space-y-3 border-t border-beige-200 px-5 pb-5 pt-4">
          <p className="text-lg">{g.how}</p>
          <div className="flex flex-wrap gap-2">
            {g.links.map(([to, label]) => (
              <Link key={to} to={to} className="tap inline-flex items-center rounded-2xl bg-olive-700 px-4 text-white hover:bg-olive-900">{label}</Link>
            ))}
          </div>
        </div>
      )}
    </li>
  )
}

function Pillar({ icon, label, title, children }: { icon: IconKey; label: string; title: string; children: ReactNode }) {
  return (
    <section aria-labelledby={`p-${icon}`} className="relative overflow-hidden rounded-3xl bg-white p-6 ring-1 ring-beige-200">
      <div className="decor absolute -left-6 -top-6 h-24 w-24 rounded-full bg-sun-soft" aria-hidden="true" />
      <div className="relative flex items-center gap-3">
        <span className="grid h-14 w-14 place-items-center rounded-full bg-olive-900 text-[#E9C878] ring-2 ring-gold-500/60"><Icon k={icon} /></span>
        <div>
          <p className="font-display text-sm text-gold-700">{label}</p>
          <h3 id={`p-${icon}`} className="text-2xl font-bold text-olive-900">{title}</h3>
        </div>
      </div>
      <div className="relative mt-4 text-lg leading-loose">{children}</div>
    </section>
  )
}

export default function Platform() {
  return (
    <Screen title="عن منصة صمود EDU" wide>
      <article className="space-y-10">
        {/* رأس الصفحة */}
        <header className="relative overflow-hidden rounded-[2rem] bg-olive-900 px-6 py-10 text-beige-50 ring-1 ring-gold-500/40 md:px-12">
          <div className="tatreez-band decor absolute inset-x-0 top-0 opacity-60" aria-hidden="true" />
          <div className="grid items-center gap-8 md:grid-cols-[minmax(0,1fr)_auto]">
            <div className="space-y-4">
              <div className="flex items-center gap-3"><span className="rounded-2xl bg-beige-50 p-1"><LogoMark size={56} /></span>
                <p className="font-display text-[#E9C878]">صُمود – SUMUD EDU</p></div>
              <h2 className="text-4xl font-bold leading-tight md:text-5xl">عن منصة صمود EDU</h2>
              <p className="max-w-2xl text-lg text-beige-100">منصّة رقمية تفاعلية لتأسيس القراءة والكتابة لطلبة الصف الأول الأساسي، تعمل في الظروف الصعبة دون إنترنت ودون تسجيل دخول.</p>
              <nav aria-label="أقسام الصفحة" className="flex flex-wrap gap-2 pt-2">
                {[['vision', 'الرؤية'], ['mission', 'الرسالة'], ['goals', 'الأهداف'], ['audience', 'الفئة المستهدفة'], ['reference', 'المرجعية']].map(([id, t]) => (
                  <button key={id} onClick={() => document.getElementById(id)?.scrollIntoView({ behavior: 'smooth', block: 'start' })}
                    className="tap rounded-full bg-white/10 px-4 text-base ring-1 ring-[#E9C878]/50 hover:bg-white/20">{t}</button>
                ))}
              </nav>
            </div>
            <div className="decor mx-auto"><Zaytouna mood="cheer" size={170} label="زيتونة" /></div>
          </div>
        </header>

        {/* الرؤية والرسالة */}
        <div className="grid gap-5 md:grid-cols-2">
          <div id="vision" className="scroll-mt-24">
            <Pillar icon="eye" label="إلى أين نتطلّع" title="رؤية المنصة">
              الإسهام في ضمان استمرارية التعلم الأساسي للأطفال الفلسطينيين في مختلف الظروف، وخاصة حالات الطوارئ.
            </Pillar>
          </div>
          <div id="mission" className="scroll-mt-24">
            <Pillar icon="compass" label="ماذا نفعل" title="رسالة المنصة">
              توفير بيئة تعليمية رقمية تفاعلية تساعد طلبة الصف الأول الأساسي على اكتساب مهارات القراءة والكتابة وفق المنهاج الفلسطيني.
            </Pillar>
          </div>
        </div>

        <OliveDivider />

        {/* الأهداف */}
        <section id="goals" aria-labelledby="goals-h" className="scroll-mt-24">
          <div className="mb-5 text-center">
            <p className="font-display text-gold-700">خمسة أهداف</p>
            <h3 id="goals-h" className="text-3xl font-bold text-olive-900">أهداف المنصة</h3>
            <p className="text-ink-soft">اضغط على أي بطاقة لترى كيف تحقق المنصة هذا الهدف.</p>
          </div>
          <ol className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
            {GOALS.map((g, i) => <GoalCard key={g.t} g={g} i={i} />)}
          </ol>
        </section>

        <OliveDivider />

        {/* الفئة المستهدفة والمرجعية */}
        <div className="grid gap-5 md:grid-cols-2">
          <div id="audience" className="scroll-mt-24">
            <Pillar icon="kids" label="لمن صُمّمت" title="الفئة المستهدفة">
              <p>طلبة الصف الأول الأساسي، مع مراعاة الفروق الفردية.</p>
              <ul className="mt-3 grid gap-2 text-base">
                {['نقطة بداية مختلفة لكل طفل حسب الاختبار التشخيصي', 'مسار علاجي أصغر عند الحاجة', 'نص مكتوب وصوت وأنشطة لمس وإشارة'].map((x) => (
                  <li key={x} className="flex items-center gap-2"><span className="h-2 w-2 rounded-full bg-gold-500" aria-hidden="true" />{x}</li>
                ))}
              </ul>
            </Pillar>
          </div>
          <div id="reference" className="scroll-mt-24">
            <Pillar icon="scroll" label="على ماذا نستند" title="المرجعية التعليمية">
              <p>المنهاج الفلسطيني للصف الأول الأساسي.</p>
              <p className="mt-3 rounded-2xl bg-beige-50 p-3 text-base ring-1 ring-beige-200">
                كتاب «لغتنا الجميلة» – الجزء الأول (مركز المناهج، ط4 2020): 18 حرفًا في 6 مجموعات، مع الحركات والمدود بترتيب ظهورها في الكتاب وأرقام صفحاته.
              </p>
            </Pillar>
          </div>
        </div>

        {/* للمعلمين وللأطفال */}
        <section aria-label="ابدأ" className="grid gap-4 rounded-[2rem] bg-beige-100 p-6 md:grid-cols-2">
          <div className="rounded-3xl bg-white p-5 ring-1 ring-beige-200">
            <h3 className="text-xl font-bold text-olive-900">للأطفال</h3>
            <p className="text-ink-soft">رحلة ممتعة مع «زيتونة» حرفًا بعد حرف.</p>
            <Link to="/" className="tap mt-3 inline-flex items-center rounded-2xl bg-olive-700 px-6 text-lg font-bold text-white hover:bg-olive-900">ابدأ رحلة التعلّم</Link>
          </div>
          <div className="rounded-3xl bg-white p-5 ring-1 ring-beige-200">
            <h3 className="text-xl font-bold text-olive-900">للمعلمين والميسّرين</h3>
            <p className="text-ink-soft">متابعة التقدّم، ونقله بين الأجهزة، وتنزيل الدروس للعمل دون اتصال.</p>
            <div className="mt-3 flex flex-wrap gap-2">
              <Link to="/progress" className="tap inline-flex items-center rounded-2xl bg-olive-100 px-4 font-bold text-olive-900">التقدّم</Link>
              <Link to="/offline" className="tap inline-flex items-center rounded-2xl bg-olive-100 px-4 font-bold text-olive-900">وضع الطوارئ</Link>
              <Link to="/researcher" className="tap inline-flex items-center rounded-2xl bg-olive-100 px-4 font-bold text-olive-900">عن الباحثة</Link>
            </div>
          </div>
        </section>
      </article>
    </Screen>
  )
}
