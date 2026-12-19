/**
 * خطة التوليد على دفعات (للتوليد عبر موصل ElevenLabs في Claude، أو من لوحة ElevenLabs يدويًا):
 *   npm run audio:plan -- [--max-chars 450] [--kinds name_sound,syl,word,sentence]
 *
 * لا يتصل بالإنترنت ولا يستهلك رصيدًا. يكتب ملفات .audio-work/batches/<n>.json
 * كل ملف فيه نص الدفعة (prompt) وقائمة المقاطع بترتيبها. بعد التوليد يُقطَّع الملف الناتج
 * إلى تسجيلات مستقلة بـ npm run audio:ingest.
 *
 * لماذا الدفعات؟ يُحسب الرصيد بعدد الأحرف، والدفعة توفّر تكرار الإعدادات، وتنتج نبرة صوت موحّدة.
 * المفقود والقديم فقط يدخل في الخطة: ما وُلّد سابقًا بالنص نفسه لا يُعاد توليده أبدًا.
 */
import fs from 'node:fs'
import path from 'node:path'
import { ROOT, args, catalog, readManifest, stateOf } from './lib'

const { opts } = args()
const MAX = Number(opts['max-chars'] ?? 450)
const MAX_ITEMS = Number(opts['max-items'] ?? 60)
const ORDER = String(opts.kinds ?? 'name_sound,syl,word,sentence,feedback,letter_name,prompt,sel').split(',')
const { entries } = catalog()
const m = readManifest()
const todo = entries
  .filter((e) => ['missing', 'stale'].includes(stateOf(e, m).state) && ORDER.includes(e.kind))
  .sort((a, b) => ORDER.indexOf(a.kind) - ORDER.indexOf(b.kind))

/** كل مقطع في سطر مستقل وينتهي بعلامة وقف، حتى يُقرأ منفصلًا بنبرة نهاية الجملة */
export const line = (t: string) => (/[.!؟?،:]$/.test(t.trim()) ? t.trim() : t.trim() + '.')

const dir = path.join(ROOT, '.audio-work/batches')
fs.mkdirSync(dir, { recursive: true })
for (const f of fs.readdirSync(dir)) if (/^\d+\.json$/.test(f)) fs.rmSync(path.join(dir, f))
const batches: { id: string; text: string }[][] = [[]]
let size = 0
for (const e of todo) {
  const n = line(e.text).length + 1
  if ((size + n > MAX || batches.at(-1)!.length >= MAX_ITEMS) && batches.at(-1)!.length) { batches.push([]); size = 0 }
  batches.at(-1)!.push({ id: e.id, text: line(e.text) }); size += n
}
let total = 0
batches.filter((b) => b.length).forEach((items, i) => {
  const prompt = items.map((x) => x.text).join('\n')
  total += prompt.length
  fs.writeFileSync(path.join(dir, `${String(i + 1).padStart(2, '0')}.json`), JSON.stringify({ prompt, items }, null, 1) + '\n')
})
console.log(`المطلوب: ${todo.length} تسجيلًا في ${batches.filter((b) => b.length).length} دفعة — نحو ${total} حرفًا (≈ ${total} من رصيد ElevenLabs).`)
