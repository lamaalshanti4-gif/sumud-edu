import { useCallback, useEffect, useRef, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import { Zaytouna } from '../brand/Zaytouna'
import { Screen } from '../components/Layout'
import { AudioButton, Badge, Button, praise } from '../components/ui'
import { ln } from '../content/voice'
import { autoPlay, play } from '../lib/audio'
import { LETTERS, letterById } from '../content/curriculum'
import { bump } from '../lib/db'

/**
 * الكتابة بالإصبع: تتبّع الحرف فوق نموذج باهت (Pointer Events: لمس/فأرة/قلم).
 * التقييم تقريبي وداعم فقط: نسبة تغطية الحرف + نسبة البقاء قرب الحرف — لا درجات تظهر للطفل.
 */
const SIZE = 360
const FONT = '700 200px "Noto Naskh Arabic"'

export default function Writing() {
  const [sp] = useSearchParams()
  const [id, setId] = useState(letterById(sp.get('l') ?? '')?.id ?? 'ra')
  const l = letterById(id)!
  const guide = useRef<HTMLCanvasElement>(null)
  const ink = useRef<HTMLCanvasElement>(null)
  const drawing = useRef(false)
  const last = useRef<{ x: number; y: number } | null>(null)
  const [msg, setMsg] = useState<{ t: string; ok: boolean }>()
  const [drawn, setDrawn] = useState(false)

  const paintText = (ctx: CanvasRenderingContext2D, fill: string, stroke = 0) => {
    ctx.clearRect(0, 0, SIZE, SIZE)
    ctx.font = FONT; ctx.textAlign = 'center'; ctx.textBaseline = 'alphabetic'; ctx.direction = 'rtl'
    // توسيط الحرف فعليًا حسب صندوقه (بعض الحروف مثل ر تنزل تحت السطر)
    const m = ctx.measureText(l.char)
    const y = SIZE / 2 + (m.actualBoundingBoxAscent - m.actualBoundingBoxDescent) / 2
    const x = SIZE / 2 + (m.actualBoundingBoxLeft - m.actualBoundingBoxRight) / 2
    if (stroke) { ctx.lineWidth = stroke; ctx.lineJoin = 'round'; ctx.strokeStyle = fill; ctx.strokeText(l.char, x, y) }
    ctx.fillStyle = fill; ctx.fillText(l.char, x, y)
  }

  const drawGuide = useCallback(async () => {
    await document.fonts.load(FONT, l.char).catch(() => undefined)
    const g = guide.current!.getContext('2d')!
    paintText(g, '#E3D6B8')
  }, [l.char])

  const clear = useCallback(() => { ink.current!.getContext('2d')!.clearRect(0, 0, SIZE, SIZE); setMsg(undefined); setDrawn(false) }, [])
  useEffect(() => { drawGuide(); clear() }, [drawGuide, clear])
  useEffect(() => { autoPlay([ln(id), 'p:write']) }, []) // eslint-disable-line react-hooks/exhaustive-deps

  const pos = (e: React.PointerEvent) => {
    const r = ink.current!.getBoundingClientRect()
    return { x: ((e.clientX - r.left) / r.width) * SIZE, y: ((e.clientY - r.top) / r.height) * SIZE }
  }
  const down = (e: React.PointerEvent) => { e.currentTarget.setPointerCapture(e.pointerId); drawing.current = true; last.current = pos(e); move(e) }
  const move = (e: React.PointerEvent) => {
    if (!drawing.current) return
    const p = pos(e), c = ink.current!.getContext('2d')!
    c.strokeStyle = '#4E6B2F'; c.lineWidth = 26; c.lineCap = 'round'; c.lineJoin = 'round'
    c.beginPath(); c.moveTo(last.current!.x, last.current!.y); c.lineTo(p.x, p.y); c.stroke()
    last.current = p; setDrawn(true)
  }
  const up = () => { drawing.current = false }

  function check() {
    const off = document.createElement('canvas'); off.width = off.height = SIZE
    const o = off.getContext('2d')!
    paintText(o, '#000'); const fill = o.getImageData(0, 0, SIZE, SIZE).data
    paintText(o, '#000', 34); const tol = o.getImageData(0, 0, SIZE, SIZE).data
    const st = ink.current!.getContext('2d')!.getImageData(0, 0, SIZE, SIZE).data
    let F = 0, FC = 0, S = 0, SI = 0
    for (let k = 3; k < st.length; k += 4) {
      const s = st[k] > 0
      if (fill[k] > 0) { F++; if (s) FC++ }
      if (s) { S++; if (tol[k] > 0) SI++ }
    }
    const coverage = F ? FC / F : 0, precision = S ? SI / S : 0
    if (coverage >= 0.45 && precision >= 0.7) { setMsg({ t: praise() + ' كتبتَ حرف ' + l.name, ok: true }); bump('letters_traced'); bump('trace:' + l.id) }
    else if (coverage < 0.45) { setMsg({ t: 'جميل! أكمل المرور على باقي الحرف', ok: false }); void play('fb:retry:2') }
    else { setMsg({ t: 'حاول أن تبقى فوق الحرف الباهت، أنت قريب!', ok: false }); void play('fb:retry:1') }
  }

  return (
    <Screen title="أكتب بإصبعي" resumeLabel="الكتابة بالإصبع">
      <div className="mb-3 flex justify-end"><Badge source="book" /></div>
      <div className="mb-4 flex flex-wrap gap-2" role="group" aria-label="اختر الحرف">
        {LETTERS.map((x) => (
          <button key={x.id} onClick={() => { setId(x.id); void play([ln(x.id), 'p:write']) }} aria-pressed={id === x.id} aria-label={`حرف ${x.name}`}
            className={`tap letter-xl w-14 rounded-2xl text-3xl ring-2 ${id === x.id ? 'bg-olive-100 ring-olive-700' : 'bg-white ring-beige-200'}`}>{x.char}</button>
        ))}
      </div>
      <div className="grid items-start gap-6 md:grid-cols-[minmax(0,420px)_1fr]">
        <div className="relative mx-auto aspect-square w-full max-w-[420px] touch-none select-none overflow-hidden rounded-[2rem] bg-white ring-2 ring-beige-200">
          <canvas ref={guide} width={SIZE} height={SIZE} className="absolute inset-0 h-full w-full" aria-hidden="true" />
          <canvas ref={ink} width={SIZE} height={SIZE} className="absolute inset-0 h-full w-full cursor-crosshair"
            role="img" aria-label={`لوحة الكتابة: مرّر إصبعك فوق حرف ${l.name}`}
            onPointerDown={down} onPointerMove={move} onPointerUp={up} onPointerCancel={up} onPointerLeave={up} />
        </div>
        <div className="space-y-4">
          <div className="flex items-center gap-3"><Zaytouna mood={msg?.ok ? 'cheer' : 'happy'} size={90} />
            <p className="text-xl" aria-live="polite">{msg?.t ?? <>مرّر إصبعك فوق حرف <b>{l.name}</b> ببطء. لا تقلق، يمكنك المسح والمحاولة كما تشاء.</>}</p>
          </div>
          <AudioButton clip={[ln(l.id), 'p:write']} label="اسمع التعليمة" compact />
          <div className="flex flex-wrap gap-3">
            <Button onClick={check} disabled={!drawn}>انتهيت</Button>
            <Button variant="ghost" onClick={clear}>امسح</Button>
          </div>
          <p className="text-sm text-ink-soft">بديل لغير القادرين على اللمس الدقيق: يكفي أن يشير الطفل إلى الحرف ويسمّيه للميسّر (UDL: وسائل تعبير متعددة).</p>
        </div>
      </div>
    </Screen>
  )
}
