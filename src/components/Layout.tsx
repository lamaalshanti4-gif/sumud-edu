import { useEffect, type ReactNode } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import { LogoMark } from '../brand/Logo'
import { useApp } from '../lib/AppState'
import { stop } from '../lib/audio'
import { AudioFallbackNotice } from './ui'

/** تخطيط موحّد: رأس بسيط ثابت (Gestalt: التشابه والاستمرارية)، ومنطقة محتوى واحدة */
export function Screen({ title, children, back = true, wide = false, resumeLabel }: { title: string; children: ReactNode; back?: boolean; wide?: boolean; resumeLabel?: string }) {
  const nav = useNavigate()
  const loc = useLocation()
  const { settings, update, online } = useApp()

  useEffect(() => { document.title = `${title} · صُمود` }, [title])
  useEffect(() => { window.scrollTo(0, 0) }, [loc.pathname])
  // مغادرة الشاشة توقف أي صوت قيد التشغيل
  useEffect(() => () => stop(), [loc.pathname])
  // «أكمل من حيث توقفت»: نحفظ آخر شاشة تعليمية
  useEffect(() => { if (resumeLabel) update({ lastPath: loc.pathname, lastLabel: resumeLabel }) }, [loc.pathname, resumeLabel, update])

  return (
    <div className="min-h-dvh bg-beige-50">
      <a href="#main" className="sr-only focus:not-sr-only focus:absolute focus:right-2 focus:top-2 focus:z-50 focus:rounded-xl focus:bg-white focus:p-3">تخطَّ إلى المحتوى</a>
      <div className="tatreez-band decor" aria-hidden="true" />
      <header className="sticky top-0 z-20 border-b border-beige-200 bg-beige-50/95">
        <div className={`mx-auto flex items-center gap-2 px-3 py-2 ${wide ? 'max-w-6xl' : 'max-w-4xl'}`}>
          {back && (
            <button onClick={() => (history.length > 1 ? nav(-1) : nav('/map'))} className="tap rounded-2xl bg-white px-3 ring-1 ring-beige-200" aria-label="رجوع">
              <svg width="28" height="28" viewBox="0 0 24 24" aria-hidden="true"><path d="M9 5l7 7-7 7" stroke="currentColor" strokeWidth="2.5" fill="none" strokeLinecap="round" strokeLinejoin="round" /></svg>
            </button>
          )}
          <Link to="/" className="tap flex items-center rounded-2xl px-1" aria-label="الصفحة الرئيسية"><LogoMark size={44} /></Link>
          <h1 className="flex-1 truncate text-xl font-bold text-olive-900">{title}</h1>
          <span className={`hidden rounded-full px-3 py-1 text-sm sm:inline ${online ? 'bg-olive-100 text-olive-900' : 'bg-sun-soft text-gold-700'}`} role="status">
            {online ? 'متصل' : 'دون اتصال — الدروس تعمل'}
          </span>
          <button onClick={() => update({ lite: !settings.lite })} aria-pressed={settings.lite}
            className={`tap rounded-2xl px-3 text-sm font-bold ring-1 ring-beige-200 ${settings.lite ? 'bg-olive-700 text-white' : 'bg-white'}`}
            title="الوضع الخفيف: يوقف الحركة والزخارف لتوفير البطارية والبيانات">
            <span aria-hidden="true">🔋</span> خفيف
          </button>
          <button onClick={() => update({ sound: !settings.sound })} aria-pressed={settings.sound} data-sound-toggle
            className={`tap rounded-2xl px-3 text-xl ring-1 ring-beige-200 ${settings.sound ? 'bg-sky-soft' : 'bg-white'}`}
            aria-label={settings.sound ? 'الصوت مفعّل — اضغط لكتمه' : 'الصوت مكتوم — اضغط لتفعيله'} title="صوت زيتونة والتسجيلات">
            <span aria-hidden="true">{settings.sound ? '🔊' : '🔇'}</span>
          </button>
          <Link to="/journey" className="tap flex items-center rounded-2xl bg-gold-500 px-3 text-2xl" aria-label="رحلتي في التعلم" title="رحلتي في التعلم"><span aria-hidden="true">🎒</span></Link>
          <Link to="/map" className="tap flex items-center rounded-2xl bg-olive-700 px-3 text-white" aria-label="خريطة شجرة الزيتون">
            <svg width="28" height="28" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 22v-7" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" /><path d="M12 15c-4.5 0-7.5-2.6-7.5-6.2C4.5 5 8 2.5 12 2.5S19.5 5 19.5 8.8C19.5 12.4 16.5 15 12 15z" fill="currentColor" opacity=".9" /><circle cx="9" cy="8" r="1.4" fill="#D4A23A" /><circle cx="14.5" cy="10" r="1.4" fill="#D4A23A" /></svg>
          </Link>
        </div>
      </header>
      <main id="main" className={`mx-auto px-4 pb-16 pt-5 ${wide ? 'max-w-6xl' : 'max-w-4xl'}`}>{children}</main>
      <AudioFallbackNotice />
    </div>
  )
}
