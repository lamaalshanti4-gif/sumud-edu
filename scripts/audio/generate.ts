/**
 * توليد تسجيلات الدروس آليًا عبر ElevenLabs API وحفظها MP3 داخل المشروع.
 *
 *   npm run audio:generate -- --lesson ra              (عرض الخطة فقط، دون أي استهلاك)
 *   npm run audio:generate -- --lesson ra --yes        (توليد فعلي لما ينقص درس الراء)
 *
 * الضمانات:
 *  - لا يولّد شيئًا دون --yes. ولا يعمل على كل الدروس إلا مع --all صراحة.
 *  - يولّد افتراضيًا المفقود والقديم فقط؛ الموجود لا يُعاد توليده (--only rejected لإعادة المرفوض فقط).
 *  - يتحقق من الرصيد المتبقي قبل البدء، ويتوقف عند حدّ الميزانية (--budget) وعدد المقاطع (--max-clips).
 *  - طلب واحد في كل مرة مع مهلة بين الطلبات (--delay)، ويتوقف فورًا عند أول خطأ أو ملف غير صالح.
 *  - كل ملف جديد يُسجَّل في البيان بحالة generated: يُشغَّل في الدروس، ويستطيع المراجع رفضه فيتوقف تشغيله.
 *  - المفتاح يُقرأ من .env المحلي (ELEVENLABS_API_KEY) ولا يُكتب في أي ملف أو سجل.
 */
import fs from 'node:fs'
import path from 'node:path'
import { textHash } from '../../src/content/audioCatalog'
import { AUDIO_DIR, args, catalog, loadEnv, log, readManifest, stateOf, writeManifest, type GenState } from './lib'

loadEnv()
const { opts } = args()
const API = (process.env.ELEVENLABS_API_BASE ?? 'https://api.elevenlabs.io').replace(/\/$/, '')
const KEY = process.env.ELEVENLABS_API_KEY ?? ''
const VOICE = String(opts.voice ?? process.env.ELEVENLABS_VOICE_ID ?? 'EUojVLG1QfxaqqH4ce6s')
const MODEL = String(opts.model ?? process.env.ELEVENLABS_MODEL_ID ?? 'eleven_v4')
const SPEED = opts.speed ? Number(opts.speed) : process.env.ELEVENLABS_SPEED ? Number(process.env.ELEVENLABS_SPEED) : undefined
const LANG = opts.lang ? String(opts.lang) : undefined
const BUDGET = Number(opts.budget ?? 500)         // أقصى رصيد مسموح باستهلاكه في هذا التشغيل
const MAX_CLIPS = Number(opts['max-clips'] ?? 20)
const DELAY = Number(opts.delay ?? 3000)
const ONLY = String(opts.only ?? 'missing,stale').split(',') as GenState[]
const YES = opts.yes === true
const FORCE = opts.force === true

const fail = (msg: string, code = 2): never => { console.error('\n⛔ ' + msg); log({ event: 'stopped', reason: msg }); process.exit(code) }
const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms))

async function api(p: string, init: RequestInit = {}) {
  return fetch(API + p, { ...init, headers: { 'xi-api-key': KEY, ...(init.headers ?? {}) } })
}
async function remainingCredits() {
  const r = await api('/v1/user/subscription')
  if (!r.ok) fail(`تعذّر قراءة الرصيد (HTTP ${r.status}): ${(await r.text()).slice(0, 300)}`)
  const s = await r.json() as { character_count: number; character_limit: number; tier?: string }
  return { used: s.character_count, limit: s.character_limit, left: s.character_limit - s.character_count, tier: s.tier }
}
function isMp3(b: Buffer) {
  return b.length > 1500 && (b.subarray(0, 3).toString('latin1') === 'ID3' || (b[0] === 0xff && (b[1] & 0xe0) === 0xe0))
}

async function main() {
  const { entries, conflicts, file } = catalog()
  if (conflicts.length) fail('معرّفات بنصوص متعارضة في الدروس — صحّحها أولًا:\n' + conflicts.map((c) => `  ${c.id}: ${c.texts.join(' | ')}`).join('\n'))
  const lessons = typeof opts.lesson === 'string' ? opts.lesson.split(',') : null
  const ids = typeof opts.ids === 'string' ? opts.ids.split(',') : null
  if (!lessons && !ids && opts.all !== true) fail('حدّد --lesson (مثل ra) أو --ids، أو --all لكل الدروس صراحةً.', 1)

  const m = readManifest()
  const picked = entries.filter((e) => (!lessons || e.lessons.some((l) => lessons.includes(l))) && (!ids || ids.includes(e.id)))
  if (ids) { const unknown = ids.filter((i) => !entries.some((e) => e.id === i)); if (unknown.length) fail('معرّفات غير موجودة في الكتالوج: ' + unknown.join('، '), 1) }
  const todo = picked.map((e) => ({ e, ...stateOf(e, m) })).filter((x) => FORCE && ids ? true : ONLY.includes(x.state))
  const chars = todo.reduce((s, x) => s + x.e.text.length, 0)

  console.log(`الكتالوج: ${entries.length} تسجيلًا | المختار: ${picked.length} | المطلوب توليده الآن: ${todo.length} (نحو ${chars} حرفًا)`)
  console.log(`الصوت: ${VOICE} | النموذج: ${MODEL}${SPEED ? ' | السرعة: ' + SPEED : ''} | الحد: ${MAX_CLIPS} مقطعًا و${BUDGET} رصيدًا`)
  for (const x of todo.slice(0, 60)) console.log(`  • [${x.state}] ${x.e.id}  ←  ${x.e.text}`)
  if (todo.length > 60) console.log(`  … و${todo.length - 60} غيرها`)
  if (!todo.length) { console.log('\nلا شيء يحتاج توليدًا.'); return }
  if (todo.length > MAX_CLIPS) fail(`العدد (${todo.length}) أكبر من الحد --max-clips ${MAX_CLIPS}. ارفع الحد صراحةً أو قسّم العمل بـ --lesson.`, 1)
  if (chars > BUDGET) fail(`التقدير (${chars}) أكبر من الميزانية --budget ${BUDGET}.`, 1)
  if (!YES) { console.log('\nهذه خطة فقط: لم يُرسل أي طلب توليد. أضف --yes للتنفيذ.'); return }
  if (!KEY) fail('لا يوجد ELEVENLABS_API_KEY. ضعي المفتاح في ملف elevenlabs-key.txt داخل مجلد المشروع، أو في ملف .env (انظر .env.example).', 1)

  const before = await remainingCredits()
  console.log(`\nالرصيد قبل البدء: ${before.left} من ${before.limit} (${before.tier ?? ''})`)
  if (chars > before.left) fail(`الرصيد المتبقي (${before.left}) لا يكفي للتقدير (${chars}).`)

  let voiceSettings: Record<string, unknown> | undefined
  if (SPEED) {
    const r = await api(`/v1/voices/${VOICE}/settings`)
    if (!r.ok) fail(`تعذّر قراءة إعدادات الصوت (HTTP ${r.status}).`)
    voiceSettings = { ...(await r.json() as object), speed: SPEED }
  }

  let spent = 0, done = 0
  for (const [i, x] of todo.entries()) {
    if (spent + x.e.text.length > BUDGET) fail(`بلغ الاستهلاك ${spent} والمقطع التالي يتجاوز الميزانية ${BUDGET}. توقفتُ قبل إرساله.`)
    const body: Record<string, unknown> = { text: x.e.text, model_id: MODEL }
    if (voiceSettings) body.voice_settings = voiceSettings
    if (LANG) body.language_code = LANG
    let r: Response
    try {
      r = await api(`/v1/text-to-speech/${VOICE}?output_format=mp3_44100_128`, { method: 'POST', headers: { 'content-type': 'application/json', accept: 'audio/mpeg' }, body: JSON.stringify(body) })
    } catch (err) { fail(`انقطع الاتصال عند «${x.e.id}»: ${(err as Error).message}`) }
    if (!r!.ok) {
      const t = (await r!.text()).slice(0, 400)
      const why = r!.status === 401 ? 'المفتاح غير صالح أو بلا صلاحية النص إلى كلام' : r!.status === 429 ? 'تجاوز معدل الطلبات أو التزامن — انتظر ثم أعد التشغيل (سيكمل من حيث توقف)' : r!.status === 402 || /quota|credits/i.test(t) ? 'نفد الرصيد أو الخطة لا تسمح' : 'خطأ من الخادم'
      fail(`فشل «${x.e.id}» (HTTP ${r!.status}): ${why}.\n${t}`)
    }
    const buf = Buffer.from(await r!.arrayBuffer())
    if (!isMp3(buf)) fail(`الرد عن «${x.e.id}» ليس ملف MP3 صالحًا (${buf.length} بايت، ${r!.headers.get('content-type')}). لم يُحفظ.`)
    const cost = Number(r!.headers.get('character-cost') ?? r!.headers.get('x-character-count') ?? x.e.text.length)
    spent += cost

    const rel = file(x.e)
    const abs = path.join(AUDIO_DIR, rel)
    fs.mkdirSync(path.dirname(abs), { recursive: true })
    fs.writeFileSync(abs + '.tmp', buf); fs.renameSync(abs + '.tmp', abs)
    // تحديث البيان بعد كل ملف: لو توقف التشغيل لا يضيع ما أُنجز
    const mm = readManifest()
    mm.clips = mm.clips.filter((c) => !(c.id === x.e.id && c.take === 'gen'))
    mm.clips.push({
      id: x.e.id, file: rel, text: x.e.text, purpose: x.e.uses.join('؛ '), status: 'generated', take: 'gen',
      source: 'api', textHash: textHash(x.e.text), model: MODEL, voiceId: VOICE, generatedAt: new Date().toISOString(), bytes: buf.length,
    })
    writeManifest(mm)
    log({ event: 'generated', id: x.e.id, file: rel, bytes: buf.length, cost, requestId: r!.headers.get('request-id') ?? undefined })
    done++
    console.log(`  ✓ ${i + 1}/${todo.length} ${x.e.id} → public/audio/${rel} (${(buf.length / 1024).toFixed(1)} KB)`)
    if (i < todo.length - 1) await sleep(DELAY)
  }
  const after = await remainingCredits()
  console.log(`\nاكتمل: ${done} ملفًا. الرصيد الآن: ${after.left} (استُهلك فعليًا ${before.left - after.left}).`)
  console.log('الملفات بحالة «تحتاج مراجعة»: استمع إليها في لوحة متابعة الأصوات، ثم: npm run audio:review -- approve <id>')
  log({ event: 'finished', done, spentEstimate: spent, creditsDelta: before.left - after.left })
}
main().catch((e) => fail(String(e?.stack ?? e)))
