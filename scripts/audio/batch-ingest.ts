/**
 * تقطيع دفعة مولَّدة إلى تسجيلات مستقلة وحفظها في أصول المنصة:
 *   npm run audio:ingest -- --batch .audio-work/batches/01.json --audio دفعة.mp3 --words words.json [--voice ID] [--model eleven_v4]
 *
 * words.json = توقيتات الكلمات التي يعيدها ElevenLabs مع التوليد ([{ text, start, end }]).
 * الحدّ بين مقطعين = أطول صمت حقيقي في الملف بين آخر كلمة من المقطع وأول كلمة من التالي
 * (ffmpeg silencedetect)، فلا يُقصّ صوت من أي كلمة.
 * ثم لكل مقطع: حذف الصمت الزائد، إبطاء النطق دون تغيير طبقة الصوت (atempo)، توحيد مستوى الصوت،
 * وحفظه MP3 أحادي القناة في public/audio/gen/... وتسجيله في البيان بحالة generated.
 *
 * يحتاج ffmpeg على جهاز التوليد فقط؛ لا شيء من هذا يدخل في الواجهة.
 */
import { execFileSync } from 'node:child_process'
import fs from 'node:fs'
import path from 'node:path'
import { textHash } from '../../src/content/audioCatalog'
import { AUDIO_DIR, args, catalog, readManifest, writeManifest, log, type ManifestClip } from './lib'

const { opts } = args()
const need = (k: string) => { const v = opts[k]; if (typeof v !== 'string') { console.error(`ينقص --${k}`); process.exit(1) } return v }
const batch = JSON.parse(fs.readFileSync(need('batch'), 'utf8')) as { prompt: string; items: { id: string; text: string }[] }
const audio = need('audio')
/** --words ملف توقيتات الكلمات، أو --bounds "نهاية:بداية,..." توقيت كل حدّ بين مقطعين متتاليين (مختصر) */
const words = typeof opts.words === 'string'
  ? (JSON.parse(fs.readFileSync(opts.words, 'utf8')) as { text: string; start: number; end: number; type?: string }[]).filter((w) => (!w.type || w.type === 'word') && /[\u0621-\u064A]/.test(w.text))
  : null
const bounds = typeof opts.bounds === 'string' ? opts.bounds.split(',').map((x) => x.split(':').map(Number) as [number, number]) : null
/**
 * --auto: دون توقيتات. للمقاطع والكلمات المفردة: الحدود = أطول N-1 فترة صمت.
 * للجمل والتعليمات (فيها وقفات داخلية): لكل حدّ موضع متوقَّع بنسبة طول النص، ويُختار أطول صمت قريب منه
 * مع تصحيح الانحراف تدريجيًا. بعد القصّ يُتحقق أن مدة كل مقطع تتناسب مع طول نصّه.
 */
const auto = opts.auto === true
if (!words && !bounds && !auto) { console.error('ينقص --words أو --bounds أو --auto'); process.exit(1) }
const VOICE = String(opts.voice ?? 'EUojVLG1QfxaqqH4ce6s'), MODEL = String(opts.model ?? 'eleven_v4')
/** سرعة مناسبة للصف الأول: المحتوى المنهاجي أبطأ قليلًا من التعليمات */
const TEMPO: Record<string, number> = { syl: 0.85, word: 0.88, name_sound: 0.9, sentence: 0.9 }
const tempoOf = (kind: string) => Number(opts.tempo ?? TEMPO[kind] ?? 0.95)

const norm = (s: string) => s.replace(/[^\u0621-\u064A]/g, '')
// 1) ربط الكلمات المنطوقة بالمقاطع (أو استخدام الحدود المختصرة)
let spans: { id: string; text: string; start: number; end: number }[]
if (words) {
  let k = 0
  spans = batch.items.map((it) => {
    const n = it.text.split(/\s+/).filter((t) => norm(t)).length
    const ws = words.slice(k, k + n); k += n
    if (ws.length !== n) throw new Error(`عدد الكلمات المنطوقة أقل من المتوقع عند ${it.id}`)
    const got = norm(ws.map((w) => w.text).join('')), want = norm(it.text)
    if (got !== want) throw new Error(`عدم تطابق عند ${it.id}: «${got}» ≠ «${want}»`)
    return { ...it, start: ws[0].start, end: ws.at(-1)!.end }
  })
  if (k !== words.length) throw new Error(`بقيت ${words.length - k} كلمة دون مقطع — الدفعة لا تطابق الملف`)
} else if (auto) {
  spans = batch.items.map((it) => ({ ...it, start: NaN, end: NaN }))
} else {
  if (bounds!.length !== batch.items.length - 1) throw new Error(`عدد الحدود ${bounds!.length} لا يساوي عدد المقاطع - 1 (${batch.items.length - 1})`)
  spans = batch.items.map((it, i) => ({ ...it, start: i ? bounds![i - 1][1] : 0, end: i < bounds!.length ? bounds![i][0] : Infinity }))
}

// 2) مواضع الصمت الحقيقية
const probe = (f: string) => Number(execFileSync('ffprobe', ['-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', f], { encoding: 'utf8' }))
const total = probe(audio)
const sil: { s: number; e: number }[] = []
const raw = execFileSync('sh', ['-c', `ffmpeg -hide_banner -i "$1" -af silencedetect=noise=-40dB:d=0.06 -f null - 2>&1 | grep -o 'silence_[a-z]*: [0-9.]*'`, 'x', audio], { encoding: 'utf8' })
let cur: number | undefined
for (const m of raw.matchAll(/silence_(start|end): ([0-9.]+)/g)) { if (m[1] === 'start') cur = +m[2]; else if (cur !== undefined) { sil.push({ s: cur, e: +m[2] }); cur = undefined } }
if (cur !== undefined) sil.push({ s: cur, e: total })

const cuts = [0]
const single = batch.items.every((it) => it.text.trim().split(/\s+/).length === 1)
if (auto && !single) {
  const len = (t: string) => norm(t).length + 3 // +3 لوقفة نهاية السطر
  const L = batch.items.map((it) => len(it.text)), sum = L.reduce((a, b) => a + b, 0)
  const lead = sil[0]?.s === 0 ? sil[0].e : 0, tail = sil.at(-1)?.e === total ? sil.at(-1)!.s : total
  const rate = (tail - lead) / sum
  let acc = 0, drift = 0
  for (let i = 0; i < L.length - 1; i++) {
    acc += L[i]
    const exp = lead + acc * rate + drift, win = Math.max(0.9, L[i] * rate * 0.45)
    const cand = sil.filter((x) => x.s > cuts.at(-1)! + 0.2 && x.e < total && Math.abs((x.s + x.e) / 2 - exp) < win)
    const best = cand.sort((a, b) => ((b.e - b.s) - Math.abs((b.s + b.e) / 2 - exp) * 0.25) - ((a.e - a.s) - Math.abs((a.s + a.e) / 2 - exp) * 0.25))[0]
    if (!best) throw new Error(`لا صمت قرب الحدّ المتوقع بعد ${batch.items[i].id} (${exp.toFixed(2)}s) — استخدم --bounds`)
    const c = (best.s + best.e) / 2
    cuts.push(c); drift = c - (lead + acc * rate)
  }
} else if (auto) {
  // أطول N-1 فترة صمت داخلية (نستثني الصمت في أول الملف وآخره)
  const inner = sil.filter((x) => x.s > 0.05 && x.e < total - 0.05).sort((a, b) => (b.e - b.s) - (a.e - a.s))
  if (inner.length < spans.length - 1) throw new Error(`وُجدت ${inner.length} فترة صمت فقط والمطلوب ${spans.length - 1}: قد يكون نطق مقطع ناقصًا — استخدم --words`)
  const chosen = inner.slice(0, spans.length - 1).sort((a, b) => a.s - b.s)
  const shortest = Math.min(...chosen.map((x) => x.e - x.s)), next = inner[spans.length - 1]
  if (next && next.e - next.s > shortest * 0.8) console.warn(`⚠ الفاصل بين الحدود غير حاسم (${shortest.toFixed(2)}s مقابل ${(next.e - next.s).toFixed(2)}s) — راجع النتيجة`)
  for (const x of chosen) cuts.push((x.s + x.e) / 2)
}
for (let i = 0; !auto && i < spans.length - 1; i++) {
  const a = spans[i].end, b = spans[i + 1].start
  const cand = sil.filter((x) => x.e > a - 0.35 && x.s < b + 0.35 && x.s > cuts.at(-1)!)
  const best = cand.sort((x, y) => (y.e - y.s) - (x.e - x.s))[0]
  if (!best) console.warn(`⚠ لا صمت واضح بين ${spans[i].id} و${spans[i + 1].id} — قصّ عند منتصف التوقيت`)
  cuts.push(best ? (best.s + best.e) / 2 : (a + b) / 2)
}
cuts.push(total)

// 3) قصّ كل مقطع ومعالجته وحفظه
const { entries, file } = catalog()
const byId = new Map(entries.map((e) => [e.id, e]))
const m = readManifest()
const now = new Date().toISOString()
for (const [i, it] of spans.entries()) {
  const e = byId.get(it.id)
  if (!e) { console.warn(`تخطّي ${it.id}: لم يعد في الكتالوج`); continue }
  const rel = file(e), out = path.join(AUDIO_DIR, rel)
  fs.mkdirSync(path.dirname(out), { recursive: true })
  const trim = 'silenceremove=start_periods=1:start_threshold=-45dB:start_silence=0.02,areverse,silenceremove=start_periods=1:start_threshold=-45dB:start_silence=0.03,areverse'
  const af = `${trim},atempo=${tempoOf(e.kind)},loudnorm=I=-17:TP=-1.5:LRA=7,adelay=120:all=1,apad=pad_dur=0.25,aresample=44100`
  execFileSync('ffmpeg', ['-hide_banner', '-loglevel', 'error', '-y', '-ss', cuts[i].toFixed(3), '-to', cuts[i + 1].toFixed(3), '-i', audio, '-af', af, '-ac', '1', '-c:a', 'libmp3lame', '-q:a', '5', out])
  const dur = probe(out)
  if (dur < 0.3) throw new Error(`مقطع قصير جدًا (${dur}s) لـ ${it.id} — راجع الدفعة`)
  m.clips = m.clips.filter((c) => !(c.id === e.id && c.take === 'gen'))
  const clip: ManifestClip = {
    id: e.id, file: rel, text: e.text, purpose: e.uses.join('؛ '), status: 'generated', take: 'gen', source: 'connector',
    textHash: textHash(e.text), model: MODEL, voiceId: VOICE, generatedAt: now, bytes: fs.statSync(out).size, durationSec: +dur.toFixed(2), batch: path.basename(need('batch')),
  }
  m.clips.push(clip)
  log({ event: 'ingest', id: e.id, file: rel, dur })
  console.log(`✓ ${e.id.padEnd(28)} ${dur.toFixed(2)}s  ${rel}`)
}
if (auto && !single) {
  const r = spans.map((it, i) => (cuts[i + 1] - cuts[i]) / (norm(it.text).length + 3))
  const med = [...r].sort((a, b) => a - b)[Math.floor(r.length / 2)]
  r.forEach((x, i) => { if (x < med * 0.6 || x > med * 1.6) console.warn(`⚠ مدة «${spans[i].id}» لا تتناسب مع طول نصّه (${(x / med).toFixed(2)}×) — راجع القصّ`) })
}
m.generatedAt = now.slice(0, 10)
writeManifest(m)
