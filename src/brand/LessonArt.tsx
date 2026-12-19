import type { ReactElement } from 'react'
import type { ArtId } from '../content/lesson1'

/**
 * رسوم توضيحية بسيطة (SVG خفيفة تعمل دون إنترنت) — من تصميم المنصة لا من الكتاب.
 * ألوان هوية صمود: زيتوني، بيج، ذهبي، أحمر التطريز.
 */
const SKIN = '#E8B98E', HAIR = '#4A3222', INK = '#2B2A26'

function Face({ cx, cy }: { cx: number; cy: number }) {
  return (
    <g>
      <circle cx={cx} cy={cy} r="15" fill={SKIN} />
      <circle cx={cx - 5} cy={cy - 1} r="1.8" fill={INK} />
      <circle cx={cx + 5} cy={cy - 1} r="1.8" fill={INK} />
      <path d={`M${cx - 5} ${cy + 6} q5 4 10 0`} stroke={INK} strokeWidth="1.6" fill="none" strokeLinecap="round" />
      <circle cx={cx - 9} cy={cy + 4} r="2.4" fill="#F2A08A" opacity=".6" />
      <circle cx={cx + 9} cy={cy + 4} r="2.4" fill="#F2A08A" opacity=".6" />
    </g>
  )
}

function Sheep({ x, y, s = 1 }: { x: number; y: number; s?: number }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <rect x="-9" y="6" width="3" height="9" rx="1.5" fill={INK} /><rect x="5" y="6" width="3" height="9" rx="1.5" fill={INK} />
      {[[-8, 0], [0, -4], [8, 0], [-4, 5], [5, 5], [0, 2]].map(([a, b], i) => <circle key={i} cx={a} cy={b} r="7" fill="#fff" stroke="#D9CCB0" strokeWidth="1" />)}
      <ellipse cx="14" cy="-1" rx="5" ry="6" fill="#5C4A3A" />
      <circle cx="15.5" cy="-2" r="1" fill="#fff" />
    </g>
  )
}

const ART: Record<ArtId, () => ReactElement> = {
  // راعي: راعٍ بعصا وكوفية وغنمتان
  raai: () => (
    <>
      <rect x="0" y="86" width="120" height="34" fill="#C9D8A8" />
      <circle cx="98" cy="20" r="9" fill="#F3C969" />
      <rect x="40" y="52" width="26" height="40" rx="10" fill="#7A9A4A" />
      <path d="M38 60 l-6 26" stroke={HAIR} strokeWidth="3" strokeLinecap="round" />
      <path d="M30 30 q2 -14 12 -12" stroke="#8B5E34" strokeWidth="3.5" fill="none" strokeLinecap="round" />
      <path d="M30 30 L30 96" stroke="#8B5E34" strokeWidth="3.5" strokeLinecap="round" />
      <path d="M41 62 L31 58" stroke={SKIN} strokeWidth="5" strokeLinecap="round" />
      <Face cx={53} cy={38} />
      <path d="M37 36 q16 -22 32 0 l-2 6 q-14 -10 -28 0z" fill="#fff" stroke="#A8323A" strokeWidth="1.2" strokeDasharray="2 2" />
      <path d="M38 35 q15 -6 30 0" stroke={INK} strokeWidth="2.2" fill="none" />
      <rect x="44" y="90" width="6" height="12" rx="3" fill={HAIR} /><rect x="56" y="90" width="6" height="12" rx="3" fill={HAIR} />
      <Sheep x={88} y={84} /><Sheep x={78} y={100} s={0.8} />
    </>
  ),
  // رامي: ولد بحقيبة مدرسية
  rami: () => (
    <>
      <rect x="0" y="96" width="120" height="24" fill="#E9D9B8" />
      <rect x="44" y="56" width="32" height="38" rx="12" fill="#4E6B2F" />
      <rect x="68" y="58" width="14" height="22" rx="4" fill="#D4A23A" />
      <path d="M44 62 l-8 18 M76 62 l8 16" stroke={SKIN} strokeWidth="6" strokeLinecap="round" />
      <Face cx={60} cy={38} />
      <path d="M45 34 q2 -16 15 -16 q13 0 15 16 q-6 -8 -15 -8 q-9 0 -15 8z" fill={HAIR} />
      <rect x="49" y="92" width="8" height="14" rx="3" fill="#2F4219" /><rect x="63" y="92" width="8" height="14" rx="3" fill="#2F4219" />
    </>
  ),
  // راما: بنت بضفيرتين وثوب مطرّز
  rama: () => (
    <>
      <rect x="0" y="96" width="120" height="24" fill="#E9D9B8" />
      <path d="M44 58 h32 l8 40 h-48z" fill="#A8323A" />
      <path d="M48 70 h24 M46 80 h28 M44 90 h32" stroke="#FBEBC0" strokeWidth="2" strokeDasharray="3 3" />
      <path d="M45 62 l-8 18 M75 62 l8 18" stroke={SKIN} strokeWidth="6" strokeLinecap="round" />
      <path d="M43 32 q-8 18 -4 30 M77 32 q8 18 4 30" stroke={HAIR} strokeWidth="6" strokeLinecap="round" fill="none" />
      <Face cx={60} cy={38} />
      <path d="M44 36 q0 -19 16 -19 q16 0 16 19 q-4 -10 -16 -10 q-12 0 -16 10z" fill={HAIR} />
      <circle cx="40" cy="62" r="3" fill="#D4A23A" /><circle cx="80" cy="62" r="3" fill="#D4A23A" />
      <rect x="50" y="96" width="7" height="10" rx="3" fill={HAIR} /><rect x="63" y="96" width="7" height="10" rx="3" fill={HAIR} />
    </>
  ),
  // دار: بيت حجري بقنطرة وزيتونة
  dar: () => (
    <>
      <rect x="0" y="96" width="120" height="24" fill="#C9D8A8" />
      <rect x="26" y="46" width="62" height="52" fill="#F4EAD5" stroke="#D9C49A" strokeWidth="2" />
      <path d="M20 48 L57 20 L94 48z" fill="#A8323A" />
      <path d="M50 98 v-20 a7 7 0 0 1 14 0 v20z" fill="#4E6B2F" />
      <rect x="32" y="58" width="12" height="12" rx="2" fill="#D8EAF2" stroke="#D9C49A" /><rect x="70" y="58" width="12" height="12" rx="2" fill="#D8EAF2" stroke="#D9C49A" />
      <rect x="100" y="74" width="4" height="24" fill="#8B5E34" /><circle cx="102" cy="68" r="11" fill="#7A9A4A" />
    </>
  ),
  // باب: باب خشبي بقنطرة
  bab: () => (
    <>
      <rect x="0" y="0" width="120" height="120" fill="#F4EAD5" />
      <path d="M32 110 V44 a28 28 0 0 1 56 0 V110z" fill="#8B5E34" stroke="#5C3D1E" strokeWidth="3" />
      <path d="M60 18 V110" stroke="#5C3D1E" strokeWidth="2.5" />
      <path d="M38 60 h16 M66 60 h16 M38 84 h16 M66 84 h16" stroke="#5C3D1E" strokeWidth="2" />
      <circle cx="54" cy="74" r="3" fill="#D4A23A" /><circle cx="66" cy="74" r="3" fill="#D4A23A" />
      <rect x="24" y="108" width="72" height="6" rx="2" fill="#A39275" />
    </>
  ),
  // دود: دودتان على التراب
  dood: () => (
    <>
      <rect x="0" y="70" width="120" height="50" fill="#B38B5D" />
      <path d="M0 70 q30 -6 60 0 t60 0" fill="#C9D8A8" />
      <path d="M18 92 q10 -12 20 0 t20 0 t18 -2" stroke="#E79B9B" strokeWidth="9" fill="none" strokeLinecap="round" />
      <circle cx="78" cy="90" r="1.6" fill={INK} />
      <path d="M50 108 q8 -9 16 0 t16 0 t14 -2" stroke="#D98585" strokeWidth="8" fill="none" strokeLinecap="round" />
      <circle cx="96" cy="105" r="1.5" fill={INK} />
      <path d="M86 50 q6 -12 12 0" stroke="#4E6B2F" strokeWidth="3" fill="none" /><path d="M92 50 v20" stroke="#4E6B2F" strokeWidth="3" />
    </>
  ),
}

export function LessonArt({ id, label, className = '' }: { id: ArtId; label?: string; className?: string }) {
  const Art = ART[id]
  return (
    <svg viewBox="0 0 120 120" className={`rounded-3xl bg-beige-50 ${className}`} role={label ? 'img' : undefined} aria-label={label} aria-hidden={label ? undefined : true}>
      <Art />
    </svg>
  )
}
