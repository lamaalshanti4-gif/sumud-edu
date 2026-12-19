import { useCallback, useEffect, useRef, useState } from 'react'

/**
 * لوحة تتبّع حرف بالإصبع (لمس/فأرة/قلم) — نفس طريقة التقييم الداعم المعتمدة في شاشة الكتابة:
 * نسبة تغطية الحرف ≥ 45% ونسبة البقاء قرب الحرف ≥ 70%.
 */
const SIZE = 360
const FONT = '700 200px "Noto Naskh Arabic"'
export type TraceResult = 'ok' | 'more' | 'off'

export function TraceCanvas({ char, label, onResult, resetKey = 0 }: { char: string; label: string; onResult: (r: TraceResult) => void; resetKey?: number }) {
  const guide = useRef<HTMLCanvasElement>(null)
  const ink = useRef<HTMLCanvasElement>(null)
  const drawing = useRef(false)
  const last = useRef<{ x: number; y: number } | null>(null)
  const [drawn, setDrawn] = useState(false)

  const paint = useCallback((ctx: CanvasRenderingContext2D, fill: string, stroke = 0) => {
    ctx.clearRect(0, 0, SIZE, SIZE)
    ctx.font = FONT; ctx.textAlign = 'center'; ctx.textBaseline = 'alphabetic'; ctx.direction = 'rtl'
    const m = ctx.measureText(char)
    const y = SIZE / 2 + (m.actualBoundingBoxAscent - m.actualBoundingBoxDescent) / 2
    const x = SIZE / 2 + (m.actualBoundingBoxLeft - m.actualBoundingBoxRight) / 2
    if (stroke) { ctx.lineWidth = stroke; ctx.lineJoin = 'round'; ctx.strokeStyle = fill; ctx.strokeText(char, x, y) }
    ctx.fillStyle = fill; ctx.fillText(char, x, y)
  }, [char])

  const clear = useCallback(() => { ink.current?.getContext('2d')!.clearRect(0, 0, SIZE, SIZE); setDrawn(false) }, [])
  useEffect(() => {
    document.fonts.load(FONT, char).catch(() => undefined).then(() => { const g = guide.current?.getContext('2d'); if (g) paint(g, '#E3D6B8') })
    clear()
  }, [char, paint, clear, resetKey])

  const pos = (e: React.PointerEvent) => {
    const r = ink.current!.getBoundingClientRect()
    return { x: ((e.clientX - r.left) / r.width) * SIZE, y: ((e.clientY - r.top) / r.height) * SIZE }
  }
  const move = (e: React.PointerEvent) => {
    if (!drawing.current) return
    const p = pos(e), c = ink.current!.getContext('2d')!
    c.strokeStyle = '#4E6B2F'; c.lineWidth = 26; c.lineCap = 'round'; c.lineJoin = 'round'
    c.beginPath(); c.moveTo(last.current!.x, last.current!.y); c.lineTo(p.x, p.y); c.stroke()
    last.current = p; setDrawn(true)
  }
  const down = (e: React.PointerEvent) => { e.currentTarget.setPointerCapture?.(e.pointerId); drawing.current = true; last.current = pos(e); move(e) }
  const up = () => { drawing.current = false }

  function check() {
    const off = document.createElement('canvas'); off.width = off.height = SIZE
    const o = off.getContext('2d')!
    paint(o, '#000'); const fill = o.getImageData(0, 0, SIZE, SIZE).data
    paint(o, '#000', 34); const tol = o.getImageData(0, 0, SIZE, SIZE).data
    const st = ink.current!.getContext('2d')!.getImageData(0, 0, SIZE, SIZE).data
    let F = 0, FC = 0, S = 0, SI = 0
    for (let k = 3; k < st.length; k += 4) {
      const s = st[k] > 0
      if (fill[k] > 0) { F++; if (s) FC++ }
      if (s) { S++; if (tol[k] > 0) SI++ }
    }
    const coverage = F ? FC / F : 0, precision = S ? SI / S : 0
    onResult(coverage >= 0.45 && precision >= 0.7 ? 'ok' : coverage < 0.45 ? 'more' : 'off')
  }

  return (
    <div className="space-y-3">
      <div className="relative mx-auto aspect-square w-full max-w-[380px] touch-none select-none overflow-hidden rounded-[2rem] bg-white ring-2 ring-beige-200">
        <canvas ref={guide} width={SIZE} height={SIZE} className="absolute inset-0 h-full w-full" aria-hidden="true" />
        <canvas ref={ink} width={SIZE} height={SIZE} data-testid="trace-ink" className="absolute inset-0 h-full w-full cursor-crosshair"
          role="img" aria-label={label}
          onPointerDown={down} onPointerMove={move} onPointerUp={up} onPointerCancel={up} onPointerLeave={up} />
      </div>
      <div className="flex flex-wrap justify-center gap-3">
        <button type="button" onClick={check} disabled={!drawn} className="tap rounded-2xl bg-olive-700 px-6 py-3 text-lg font-bold text-white disabled:opacity-50">انتهيت</button>
        <button type="button" onClick={clear} className="tap rounded-2xl bg-white px-6 py-3 text-lg font-bold ring-1 ring-beige-200">امسح</button>
      </div>
    </div>
  )
}
