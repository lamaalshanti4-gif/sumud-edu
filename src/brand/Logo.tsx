/**
 * شعار صُمود — تصميم أصلي:
 * كتاب مفتوح (التعليم) + غصن زيتون ينبت من منتصفه (الأرض والهوية الفلسطينية)
 * + شمس ذهبية تشرق خلفه (الأمل) + «فتحة» ذهبية فوق الغصن (أول حركة يتعلمها الطفل).
 */
export function LogoMark({ size = 72, title = 'شعار صُمود' }: { size?: number; title?: string }) {
  return (
    <svg width={size} height={size} viewBox="0 0 120 120" role="img" aria-label={title}>
      <path d="M28 80 A32 32 0 0 1 92 80 Z" fill="var(--color-gold-500)" opacity=".9" />
      <g className="decor" stroke="var(--color-gold-500)" strokeWidth="3" strokeLinecap="round" opacity=".7">
        <path d="M60 38 V30" /><path d="M36 50 L30 45" /><path d="M84 50 L90 45" /><path d="M26 68 L18 66" /><path d="M94 68 L102 66" />
      </g>
      <path d="M60 84 C57 70 64 56 60 30" fill="none" stroke="var(--color-olive-700)" strokeWidth="4" strokeLinecap="round" />
      <g fill="var(--color-olive-700)">
        <path d="M0 0 C5 -7 15 -7 21 0 C15 7 5 7 0 0Z" transform="translate(61 70) rotate(-28)" />
        <path d="M0 0 C5 -7 15 -7 21 0 C15 7 5 7 0 0Z" transform="translate(60 60) rotate(208)" />
        <path d="M0 0 C5 -7 15 -7 19 0 C15 7 5 7 0 0Z" transform="translate(62 48) rotate(-40)" />
        <path d="M0 0 C5 -7 15 -7 17 0 C15 7 5 7 0 0Z" transform="translate(60 40) rotate(220)" />
      </g>
      <ellipse cx="72" cy="58" rx="4.5" ry="6" fill="var(--color-olive-900)" />
      <ellipse cx="48" cy="72" rx="4.5" ry="6" fill="var(--color-gold-700)" />
      <path d="M52 22 L68 16" stroke="var(--color-gold-500)" strokeWidth="5" strokeLinecap="round" />
      <path d="M12 82 Q36 72 60 84 L60 106 Q36 94 12 104 Z" fill="#fff" stroke="var(--color-olive-700)" strokeWidth="3.5" strokeLinejoin="round" />
      <path d="M108 82 Q84 72 60 84 L60 106 Q84 94 108 104 Z" fill="#fff" stroke="var(--color-olive-700)" strokeWidth="3.5" strokeLinejoin="round" />
      <path d="M22 88 Q38 82 52 89 M22 95 Q38 89 52 96" stroke="var(--color-olive-300)" strokeWidth="2" fill="none" />
      <path d="M98 88 Q82 82 68 89 M98 95 Q82 89 68 96" stroke="var(--color-olive-300)" strokeWidth="2" fill="none" />
    </svg>
  )
}

export function Logo({ size = 64, tagline = false }: { size?: number; tagline?: boolean }) {
  return (
    <div className="flex items-center gap-3">
      <LogoMark size={size} />
      <div className="leading-tight">
        <div className="font-display text-3xl font-bold text-olive-700">صُمود</div>
        <div className="font-display text-sm tracking-widest text-gold-700" dir="ltr">SUMUD EDU</div>
        {tagline && <div className="mt-1 text-sm text-ink-soft">من الحرف الأول… نعيد بناء المستقبل</div>}
      </div>
    </div>
  )
}
