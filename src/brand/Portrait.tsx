/**
 * إطار الصورة الشخصية للباحثة.
 * الصورة الأصلية تُعرض كما هي دون أي تعديل على ملامحها؛ يقتصر الأمر على تأطيرها
 * (اقتصاص بصري بالـ CSS يركّز على الوجه) داخل قوس ذهبي تحيط به أغصان زيتون.
 */
import { useEffect, useState } from 'react'

export const PORTRAIT_SRC = 'researcher/lama-alshanti.png'

/**
 * تُحمَّل الصورة عبر fetch ثم تُعرض كـ blob: — البايتات نفسها دون أي معالجة.
 * السبب: بعض بيئات المعاينة (إطار المعاينة في Claude) لا تسمح إلا بصور data:/blob:،
 * بينما تعمل fetch لملفات المشروع؛ وعلى Netlify/GitHub Pages يعمل الطريقان.
 * عند الفشل نعود إلى المسار المباشر.
 */
let cached: Promise<string> | null = null
function usePortraitUrl() {
  const [url, setUrl] = useState<string>()
  useEffect(() => {
    let on = true
    cached ??= fetch(new URL(PORTRAIT_SRC, document.baseURI))
      .then((r) => (r.ok ? r.blob() : Promise.reject(r.status)))
      .then((b) => URL.createObjectURL(b))
      .catch(() => PORTRAIT_SRC)
    cached.then((u) => on && setUrl(u))
    return () => { on = false }
  }, [])
  return url
}

function OliveSprig({ flip = false }: { flip?: boolean }) {
  return (
    <svg viewBox="0 0 60 220" className="decor pointer-events-none absolute -bottom-2 h-[78%] w-auto" aria-hidden="true"
      style={{ [flip ? 'left' : 'right']: '-14%', transform: flip ? 'scaleX(-1)' : undefined }}>
      <path d="M44 216 C30 170 22 120 30 70 C34 44 40 24 46 6" fill="none" stroke="var(--color-gold-500)" strokeWidth="2.5" strokeLinecap="round" />
      {[196, 170, 146, 122, 98, 74, 52, 30].map((y, i) => {
        const x = 44 - (216 - y) * 0.09 + (i % 2 ? 4 : -4)
        const r = i % 2 ? 35 : 145
        return <path key={y} d="M0 0 C5 -6 15 -6 22 0 C15 6 5 6 0 0Z" transform={`translate(${x} ${y}) rotate(${r})`} fill={i % 3 === 0 ? 'var(--color-olive-300)' : 'var(--color-olive-500)'} />
      })}
      <ellipse cx="22" cy="132" rx="4" ry="5.5" fill="var(--color-gold-500)" />
      <ellipse cx="36" cy="60" rx="3.5" ry="5" fill="var(--color-olive-900)" stroke="var(--color-gold-500)" strokeWidth="1" />
    </svg>
  )
}

export function Portrait({ size = 300, alt = 'الباحثة لمى نشأت الشنطي' }: { size?: number; alt?: string }) {
  const src = usePortraitUrl()
  return (
    <div className="relative mx-auto" style={{ width: size, maxWidth: '78vw' }}>
      <OliveSprig />
      <OliveSprig flip />
      {/* قوس مزدوج: إطار ذهبي خارجي ثم خط داخلي رفيع */}
      <div className="relative rounded-t-full bg-gradient-to-b from-gold-500 via-[#E9C878] to-gold-700 p-[6px] shadow-[0_20px_50px_-20px_rgba(47,66,25,.6)]">
        <div className="rounded-t-full bg-olive-900 p-[5px]">
          <div className="relative aspect-[4/5] overflow-hidden rounded-t-full ring-1 ring-gold-500/70">
            {src ? (
              <img src={src} alt={alt} decoding="async" draggable={false}
                className="absolute max-w-none select-none"
                style={{ width: '281%', left: '-139%', top: '-96%' }} />
            ) : (
              <div className="absolute inset-0 animate-pulse bg-olive-700/40" role="img" aria-label={alt} />
            )}
          </div>
        </div>
      </div>
      {/* لوحة الاسم أسفل القوس */}
      <div className="relative -mt-5 mx-6 rounded-xl bg-beige-50 px-3 py-2 text-center ring-1 ring-gold-500 shadow-sm">
        <span className="font-display text-lg font-bold text-olive-900">لمى نشأت الشنطي</span>
      </div>
    </div>
  )
}
