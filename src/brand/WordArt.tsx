import type { ReactElement } from 'react'
import { LessonArt } from './LessonArt'
import type { ArtId } from '../content/lesson1'

/**
 * (المرحلة 6) رسوم توضيحية خفيفة لكلمات الكتاب المحسوسة — من تصميم المنصة، لا من الكتاب.
 * SVG داخل الحزمة فتعمل دون إنترنت ولا تحتاج تحميل صور.
 */
const INK = '#2B2A26', OLIVE = '#7A9A4A', DARK = '#4E6B2F', GOLD = '#D4A23A', RED = '#A8323A', BEIGE = '#F4EAD5', BROWN = '#8B5E34'

export type ExtraArt =
  | 'bum' | 'bir' | 'namoos' | 'zir' | 'hitan' | 'halib' | 'toot' | 'teen' | 'turab' | 'fool' | 'feel'
  | 'aazif' | 'oud' | 'soos' | 'aseer' | 'nuqood' | 'thiran' | 'sukhur' | 'nakheel'

const eye = (x: number, y: number, r = 2) => <><circle cx={x} cy={y} r={r + 2.5} fill="#fff" /><circle cx={x} cy={y} r={r} fill={INK} /></>

const EXTRA: Record<ExtraArt, () => ReactElement> = {
  bum: () => (<>
    <rect x="10" y="92" width="100" height="8" rx="4" fill={BROWN} />
    <ellipse cx="60" cy="62" rx="28" ry="32" fill="#9C7B5B" />
    <ellipse cx="60" cy="72" rx="17" ry="20" fill="#E6D3B3" />
    <path d="M34 34 l8 12 M86 34 l-8 12" stroke="#9C7B5B" strokeWidth="7" strokeLinecap="round" />
    <circle cx="49" cy="50" r="10" fill="#fff" /><circle cx="71" cy="50" r="10" fill="#fff" />
    <circle cx="49" cy="50" r="5" fill={INK} /><circle cx="71" cy="50" r="5" fill={INK} />
    <path d="M56 60 l4 7 l4 -7z" fill={GOLD} />
  </>),
  bir: () => (<>
    <rect x="0" y="96" width="120" height="24" fill="#C9D8A8" />
    <rect x="30" y="62" width="60" height="38" rx="4" fill="#CBB894" stroke="#A39275" strokeWidth="2" />
    <path d="M30 74 h60 M30 87 h60 M50 62 v12 M70 62 v12 M40 74 v13 M60 74 v13 M80 74 v13" stroke="#A39275" strokeWidth="1.5" />
    <path d="M36 62 V30 M84 62 V30 M30 30 h60" stroke={BROWN} strokeWidth="4" strokeLinecap="round" />
    <path d="M60 30 v16" stroke={INK} strokeWidth="1.5" /><path d="M52 46 h16 l-3 12 h-10z" fill={BROWN} />
  </>),
  namoos: () => (<>
    <ellipse cx="60" cy="62" rx="22" ry="8" fill="#6B6B6B" transform="rotate(-15 60 62)" />
    <ellipse cx="50" cy="44" rx="14" ry="7" fill="#D8EAF2" stroke="#9DB8C4" transform="rotate(-40 50 44)" />
    <ellipse cx="70" cy="42" rx="14" ry="7" fill="#D8EAF2" stroke="#9DB8C4" transform="rotate(30 70 42)" />
    <circle cx="82" cy="56" r="7" fill="#555" />{eye(84, 54, 1.5)}
    <path d="M88 58 l16 6" stroke="#555" strokeWidth="2" />
    <path d="M50 66 l-8 22 M58 68 l-2 24 M66 66 l6 22" stroke="#555" strokeWidth="2" />
  </>),
  zir: () => (<>
    <rect x="0" y="100" width="120" height="20" fill={BEIGE} />
    <path d="M44 22 h32 l-4 10 q22 14 18 42 q-4 26 -30 28 q-26 -2 -30 -28 q-4 -28 18 -42z" fill="#C46A3E" />
    <path d="M38 60 q22 8 44 0" stroke="#F4D7B8" strokeWidth="3" fill="none" strokeDasharray="4 3" />
    <rect x="42" y="18" width="36" height="7" rx="3" fill="#A8552E" />
  </>),
  hitan: () => (<>
    <rect x="0" y="70" width="120" height="50" fill="#9DC6DA" />
    <path d="M16 70 q20 -40 64 -24 q20 8 16 24z" fill="#4F7FA0" />
    <path d="M96 70 q14 -16 18 -2 q-8 -2 -10 6 q-2 -10 -8 -4z" fill="#4F7FA0" />
    <path d="M28 70 q26 10 60 0" fill="#BFD9E6" />{eye(36, 56)}
    <path d="M44 34 q-2 -12 -8 -14 M44 34 q2 -12 8 -14" stroke="#9DC6DA" strokeWidth="3" fill="none" strokeLinecap="round" />
  </>),
  halib: () => (<>
    <rect x="0" y="100" width="120" height="20" fill={BEIGE} />
    <path d="M42 34 h36 l4 66 h-44z" fill="#fff" stroke="#C9C2B4" strokeWidth="2" />
    <path d="M40 56 h40" stroke="#D8EAF2" strokeWidth="14" />
    <rect x="48" y="20" width="24" height="14" rx="3" fill={DARK} />
  </>),
  toot: () => (<>
    {[[46, 46], [62, 44], [54, 58], [70, 58], [40, 62], [58, 72], [74, 72]].map(([x, y], i) => <circle key={i} cx={x} cy={y} r="9" fill={i % 2 ? '#7A1F4F' : '#9B2D62'} />)}
    {[[46, 46], [62, 44], [54, 58], [70, 58], [40, 62], [58, 72], [74, 72]].map(([x, y], i) => <circle key={'h' + i} cx={x - 3} cy={y - 3} r="2" fill="#fff" opacity=".5" />)}
    <path d="M56 36 q4 -16 18 -18" stroke={DARK} strokeWidth="3" fill="none" /><path d="M66 22 q12 -6 18 4 q-12 4 -18 -4z" fill={OLIVE} />
  </>),
  teen: () => (<>
    <path d="M60 26 q30 18 24 52 q-6 22 -24 22 q-18 0 -24 -22 q-6 -34 24 -52z" fill="#6E4A7E" />
    <path d="M60 26 q8 30 0 70" stroke="#8E6A9E" strokeWidth="2" fill="none" />
    <path d="M60 26 v-10" stroke={DARK} strokeWidth="4" strokeLinecap="round" />
    <path d="M62 18 q16 -10 24 4 q-14 6 -24 -4z" fill={OLIVE} />
  </>),
  turab: () => (<>
    <rect x="0" y="92" width="120" height="28" fill="#9C7650" />
    <path d="M14 94 q46 -56 92 0z" fill="#B38B5D" />
    {[[40, 80], [58, 70], [72, 84], [50, 88], [84, 88]].map(([x, y], i) => <circle key={i} cx={x} cy={y} r="2.5" fill="#7A5A38" />)}
    <path d="M86 50 l14 -20 M96 32 l10 6" stroke="#6B6B6B" strokeWidth="4" strokeLinecap="round" /><path d="M78 56 l10 -8 l6 8 l-10 8z" fill="#9A9A9A" />
  </>),
  fool: () => (<>
    <ellipse cx="60" cy="86" rx="40" ry="12" fill={BEIGE} stroke="#D9C49A" strokeWidth="2" />
    {[[40, 80], [52, 76], [64, 80], [76, 77], [46, 88], [60, 88], [72, 88], [84, 84], [58, 70]].map(([x, y], i) => <ellipse key={i} cx={x} cy={y} rx="7" ry="5" fill="#B5843F" stroke="#8E6530" />)}
    <path d="M30 40 q30 -20 60 0 q-30 12 -60 0z" fill={OLIVE} /><path d="M40 40 h40" stroke={DARK} strokeWidth="2" />
    {[46, 60, 74].map((x) => <circle key={x} cx={x} cy="40" r="4" fill="#C9D8A8" />)}
  </>),
  feel: () => (<>
    <rect x="0" y="98" width="120" height="22" fill="#C9D8A8" />
    <ellipse cx="66" cy="62" rx="34" ry="24" fill="#9AA5AE" />
    <rect x="42" y="74" width="10" height="26" rx="4" fill="#9AA5AE" /><rect x="76" y="74" width="10" height="26" rx="4" fill="#9AA5AE" />
    <circle cx="36" cy="54" r="18" fill="#9AA5AE" /><ellipse cx="48" cy="54" rx="10" ry="14" fill="#B7C0C7" />
    <path d="M22 60 q-8 18 2 30" stroke="#9AA5AE" strokeWidth="9" fill="none" strokeLinecap="round" />{eye(30, 50)}
  </>),
  aazif: () => (<>
    <rect x="0" y="100" width="120" height="20" fill={BEIGE} />
    <rect x="40" y="54" width="30" height="40" rx="10" fill={RED} />
    <circle cx="55" cy="38" r="14" fill="#E8B98E" />{eye(50, 37, 1.6)}{eye(60, 37, 1.6)}
    <path d="M42 32 q13 -18 26 0 q-13 -6 -26 0z" fill="#4A3222" />
    <ellipse cx="78" cy="78" rx="14" ry="16" fill={BROWN} /><path d="M70 68 l-20 -16" stroke="#5C3D1E" strokeWidth="5" strokeLinecap="round" />
    <circle cx="78" cy="78" r="4" fill="#3D2A16" />
    <path d="M92 36 v14 q-4 -2 -6 2 M100 30 v12 q-4 -2 -6 2" stroke={DARK} strokeWidth="2" fill="none" />
  </>),
  oud: () => (<>
    <ellipse cx="54" cy="74" rx="30" ry="28" fill={BROWN} transform="rotate(-30 54 74)" />
    <circle cx="56" cy="72" r="6" fill="#3D2A16" />
    <path d="M70 60 l30 -40" stroke="#5C3D1E" strokeWidth="8" strokeLinecap="round" />
    <path d="M98 22 l8 -6" stroke="#3D2A16" strokeWidth="6" strokeLinecap="round" />
    <path d="M40 86 l60 -66" stroke={BEIGE} strokeWidth="1" />
    <path d="M36 72 q20 -4 34 -18" stroke={GOLD} strokeWidth="2" fill="none" />
  </>),
  soos: () => (<>
    <rect x="0" y="96" width="120" height="24" fill="#C9D8A8" />
    <ellipse cx="62" cy="74" rx="26" ry="22" fill="#F3C969" />
    <circle cx="48" cy="48" r="16" fill="#F3C969" />{eye(44, 45)}
    <path d="M30 48 l-8 4 l8 3z" fill="#E28A2B" />
    <path d="M70 70 q12 -6 14 8" stroke="#E0AE45" strokeWidth="3" fill="none" />
    <path d="M56 96 v6 M68 96 v6" stroke="#E28A2B" strokeWidth="3" strokeLinecap="round" />
  </>),
  aseer: () => (<>
    <rect x="0" y="100" width="120" height="20" fill={BEIGE} />
    <path d="M40 34 h40 l-6 66 h-28z" fill="#fff" opacity=".7" stroke="#C9C2B4" strokeWidth="2" />
    <path d="M42 50 h36 l-4 48 h-28z" fill="#F29C38" />
    <path d="M66 40 l14 -24" stroke={RED} strokeWidth="4" strokeLinecap="round" />
    <circle cx="86" cy="40" r="10" fill="#F29C38" /><path d="M86 30 v20 M76 40 h20" stroke="#FBEBC0" strokeWidth="1.5" />
  </>),
  nuqood: () => (<>
    {[[46, 74], [68, 80], [56, 58], [78, 60]].map(([x, y], i) => (
      <g key={i}><ellipse cx={x} cy={y + 4} rx="16" ry="6" fill="#B07F17" /><ellipse cx={x} cy={y} rx="16" ry="6" fill={GOLD} /><ellipse cx={x} cy={y} rx="10" ry="3.5" fill="none" stroke="#F3D88A" /></g>
    ))}
    <rect x="24" y="24" width="56" height="26" rx="4" fill="#A7C79A" stroke={DARK} transform="rotate(-8 52 37)" />
    <circle cx="52" cy="37" r="7" fill="none" stroke={DARK} strokeWidth="2" />
  </>),
  thiran: () => (<>
    <rect x="0" y="98" width="120" height="22" fill="#C9D8A8" />
    <ellipse cx="68" cy="66" rx="32" ry="20" fill="#6B4A32" />
    <rect x="44" y="78" width="9" height="22" rx="3" fill="#6B4A32" /><rect x="82" y="78" width="9" height="22" rx="3" fill="#6B4A32" />
    <ellipse cx="34" cy="58" rx="16" ry="14" fill="#6B4A32" /><ellipse cx="28" cy="66" rx="9" ry="6" fill="#C99B7C" />
    <path d="M22 46 q-10 -6 -8 -14 M44 46 q10 -6 8 -14" stroke={BEIGE} strokeWidth="4" fill="none" strokeLinecap="round" />{eye(30, 54, 1.6)}{eye(40, 54, 1.6)}
    <path d="M100 62 q10 10 4 22" stroke="#6B4A32" strokeWidth="3" fill="none" />
  </>),
  sukhur: () => (<>
    <rect x="0" y="96" width="120" height="24" fill="#C9D8A8" />
    <path d="M14 98 l10 -30 l22 -8 l16 18 l-4 20z" fill="#9A9A9A" stroke="#777" strokeWidth="2" />
    <path d="M52 98 l12 -46 l26 -6 l18 30 l-4 22z" fill="#B0ADA6" stroke="#777" strokeWidth="2" />
    <path d="M70 56 l6 20 M88 50 l-4 18" stroke="#8A877F" strokeWidth="2" />
  </>),
  nakheel: () => (<>
    <rect x="0" y="98" width="120" height="22" fill="#E9D9B8" />
    {[38, 82].map((x, k) => (
      <g key={k}>
        <path d={`M${x} 100 q${k ? 4 : -4} -34 0 -60`} stroke={BROWN} strokeWidth="7" fill="none" />
        {[-60, -25, 25, 60, 0].map((a) => <path key={a} d={`M${x} 40 q${a / 2} -14 ${a / 1.6} ${a === 0 ? -18 : 6}`} stroke={OLIVE} strokeWidth="6" fill="none" strokeLinecap="round" />)}
        <circle cx={x - 4} cy="46" r="4" fill={GOLD} /><circle cx={x + 4} cy="47" r="4" fill={GOLD} />
      </g>
    ))}
  </>),
}

export type PicId = ArtId | ExtraArt | 'boy' | 'girl'

export function WordPic({ id, className = '', label }: { id: PicId; className?: string; label?: string }) {
  if (id === 'boy') return <LessonArt id="rami" className={className} label={label} />
  if (id === 'girl') return <LessonArt id="rama" className={className} label={label} />
  if (id in EXTRA) {
    const Art = EXTRA[id as ExtraArt]
    return (
      <svg viewBox="0 0 120 120" className={`rounded-3xl bg-beige-50 ${className}`} role={label ? 'img' : undefined} aria-label={label} aria-hidden={label ? undefined : true}>
        <Art />
      </svg>
    )
  }
  return <LessonArt id={id as ArtId} className={className} label={label} />
}
