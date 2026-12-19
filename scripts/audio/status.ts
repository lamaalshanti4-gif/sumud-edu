/**
 * تقرير الكتالوج والحالة: npm run audio:status  (لا يتصل بالإنترنت ولا يستهلك رصيدًا)
 * يكتب أيضًا public/audio/catalog.json (القائمة الموحدة للتسجيلات المطلوبة، دون تكرار).
 */
import fs from 'node:fs'
import path from 'node:path'
import { LESSON_ORDER } from '../../src/content/audioCatalog'
import { AUDIO_DIR, args, catalog, readManifest, stateOf, type GenState } from './lib'

const { opts } = args()
const { entries, conflicts, file } = catalog()
const m = readManifest()
const rows = entries.map((e) => ({ ...e, file: file(e), ...stateOf(e, m) }))
fs.writeFileSync(path.join(AUDIO_DIR, 'catalog.json'), JSON.stringify({ count: entries.length, entries: entries.map((e) => ({ ...e, file: file(e) })) }, null, 1) + '\n')

const count = (rs: typeof rows, s: GenState) => rs.filter((r) => r.state === s).length
const line = (label: string, rs: typeof rows) => `${label.padEnd(22)} مطلوب ${String(rs.length).padStart(3)} | مولَّد ${count(rs, 'generated')} | معتمد ${count(rs, 'approved')} | يحتاج مراجعة ${count(rs, 'needs_review')} | مرفوض ${count(rs, 'rejected')} | قديم ${count(rs, 'stale')} | مفقود ${count(rs, 'missing')}`
console.log(line('الإجمالي (دون تكرار)', rows))
for (const l of LESSON_ORDER) { const rs = rows.filter((r) => r.lessons[0] === l.id); if (rs.length) console.log(line(l.label, rs)) }
if (conflicts.length) console.log('\n⚠ معرّفات بنصوص متعارضة:', conflicts)
if (typeof opts.list === 'string') for (const r of rows.filter((r) => opts.list === 'all' || r.state === opts.list)) console.log(`  [${r.state}] ${r.id}  ←  ${r.text}`)
