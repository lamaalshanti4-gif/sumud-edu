import { useEffect } from 'react'
import { AudioButton } from '../components/ui'
import { autoPlay, keyOf } from '../lib/audio'
/**
 * «زيتونة» — الشخصية التعليمية المرافقة (تصميم أصلي):
 * حبة زيتون ودودة بورقة على رأسها ووشاح بنقشة تطريز فلسطيني مبسّطة.
 * حالات: happy (فرح)، cheer (تشجيع)، calm (هدوء/تنفّس)، think (تفكير).
 * لا تعابير خوف أو حزن شديد — الشخصية مصدر أمان دائمًا.
 */
export type ZMood = 'happy' | 'cheer' | 'calm' | 'think'

export function Zaytouna({ mood = 'happy', size = 140, animate = true, label = 'زيتونة' }: { mood?: ZMood; size?: number; animate?: boolean; label?: string }) {
  return (
    <svg width={size} height={size * 1.15} viewBox="0 0 120 138" role="img" aria-label={label} className={animate ? 'anim-bob' : ''}>
      <defs>
        <radialGradient id="zbody" cx="40%" cy="30%" r="75%">
          <stop offset="0" stopColor="#9DBA66" />
          <stop offset="1" stopColor="#5E7F36" />
        </radialGradient>
      </defs>
      {/* ساق وورقة */}
      <path d="M60 26 C60 18 63 12 68 8" stroke="var(--color-olive-900)" strokeWidth="3" fill="none" strokeLinecap="round" />
      <path d="M66 12 C74 2 92 2 98 8 C90 16 74 18 66 12Z" fill="var(--color-olive-700)" />
      <path d="M70 11 C78 8 88 7 94 8" stroke="var(--color-olive-300)" strokeWidth="1.5" fill="none" />
      {/* ذراعان */}
      {mood === 'cheer' ? (
        <g stroke="#5E7F36" strokeWidth="7" strokeLinecap="round" fill="none">
          <path d="M24 70 Q12 56 14 42" /><path d="M96 70 Q108 56 106 42" />
        </g>
      ) : (
        <g stroke="#5E7F36" strokeWidth="7" strokeLinecap="round" fill="none">
          <path d="M24 78 Q14 86 16 96" /><path d="M96 78 Q108 70 110 58" />
        </g>
      )}
      {/* الجسم */}
      <ellipse cx="60" cy="74" rx="38" ry="48" fill="url(#zbody)" />
      <ellipse cx="46" cy="50" rx="10" ry="6" fill="#fff" opacity=".18" />
      {/* الوشاح المطرّز */}
      <path d="M24 98 Q60 112 96 98 L94 108 Q60 122 26 108 Z" fill="var(--color-beige-50)" />
      <g fill="var(--color-tatreez)">
        {[34, 46, 58, 70, 82].map((x, i) => (
          <path key={x} d={`M${x} ${104 + (i === 2 ? 3 : i % 2 ? 2 : 0)} l4 -4 l4 4 l-4 4z`} />
        ))}
      </g>
      {/* العينان */}
      {mood === 'calm' ? (
        <g stroke="var(--color-ink)" strokeWidth="3" strokeLinecap="round" fill="none">
          <path d="M40 66 Q46 71 52 66" /><path d="M68 66 Q74 71 80 66" />
        </g>
      ) : (
        <g className={animate ? 'anim-blink' : ''}>
          <ellipse cx="46" cy="64" rx="8" ry="9" fill="#fff" />
          <ellipse cx="74" cy="64" rx="8" ry="9" fill="#fff" />
          <circle cx={mood === 'think' ? 48 : 46} cy={mood === 'think' ? 61 : 65} r="4.5" fill="var(--color-ink)" />
          <circle cx={mood === 'think' ? 76 : 74} cy={mood === 'think' ? 61 : 65} r="4.5" fill="var(--color-ink)" />
          <circle cx={mood === 'think' ? 49.5 : 47.5} cy={mood === 'think' ? 59.5 : 63.5} r="1.5" fill="#fff" />
          <circle cx={mood === 'think' ? 77.5 : 75.5} cy={mood === 'think' ? 59.5 : 63.5} r="1.5" fill="#fff" />
        </g>
      )}
      {/* الخدّان */}
      <ellipse cx="36" cy="78" rx="6" ry="4" fill="#F4A9A0" opacity=".7" />
      <ellipse cx="84" cy="78" rx="6" ry="4" fill="#F4A9A0" opacity=".7" />
      {/* الفم */}
      {mood === 'think' ? (
        <ellipse cx="62" cy="84" rx="4" ry="3.5" fill="var(--color-ink)" />
      ) : mood === 'calm' ? (
        <path d="M52 82 Q60 88 68 82" stroke="var(--color-ink)" strokeWidth="3" fill="none" strokeLinecap="round" />
      ) : (
        <path d="M48 80 Q60 94 72 80 Q60 86 48 80Z" fill="var(--color-ink)" stroke="var(--color-ink)" strokeWidth="2" strokeLinejoin="round" />
      )}
      {mood === 'cheer' && (
        <g className="decor" fill="var(--color-gold-500)">
          <path d="M10 24 l3 7 l7 3 l-7 3 l-3 7 l-3 -7 l-7 -3 l7 -3z" />
          <path d="M108 20 l2 5 l5 2 l-5 2 l-2 5 l-2 -5 l-5 -2 l5 -2z" />
        </g>
      )}
    </svg>
  )
}

/** فقاعة كلام زيتونة — النص مكتوب دائمًا (UDL: تمثيل متعدد) */
/**
 * فقاعة كلام زيتونة. `say` = التسجيلات التي تقرأ هذه التعليمة (معرّف أو سلسلة معرّفات).
 * تُقرأ التعليمة تلقائيًا عند ظهورها (إن كان الصوت مفعّلًا)، ومعها زر تشغيل/إيقاف/إعادة.
 */
export function ZaytounaSays({ children, mood = 'happy', size = 96, say, auto = true }: { children: React.ReactNode; mood?: ZMood; size?: number; say?: string | string[]; auto?: boolean }) {
  const k = say ? keyOf(say) : ''
  useEffect(() => { if (say && auto) autoPlay(say) }, [k]) // eslint-disable-line react-hooks/exhaustive-deps
  return (
    <div className="flex items-end gap-3">
      <Zaytouna mood={mood} size={size} />
      <div className="relative mb-6 max-w-md rounded-3xl rounded-br-md bg-white px-5 py-3 text-lg shadow-sm ring-1 ring-beige-200" role="status">
        {children}
        {say && <div className="mt-2"><AudioButton clip={say} label="اسمع زيتونة" compact /></div>}
      </div>
    </div>
  )
}
