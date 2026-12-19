/**
 * اعتماد التسجيلات أو رفضها بشكل دائم في البيان (بعد الاستماع إليها):
 *   npm run audio:review -- approve word:راعي word:رامي
 *   npm run audio:review -- reject word:دار
 *   npm run audio:review -- apply قرارات-المراجعة.json   (الملف المصدَّر من لوحة متابعة الأصوات)
 * المرفوض يُعاد توليده وحده: npm run audio:generate -- --lesson ra --only rejected --yes
 */
import fs from 'node:fs'
import { args, readManifest, writeManifest } from './lib'

const { rest } = args()
const [cmd, ...items] = rest
const m = readManifest()
function set(id: string, take: string | undefined, status: 'approved' | 'rejected') {
  const hits = m.clips.filter((c) => c.id === id && (take ? c.take === take : c.take === 'gen'))
  if (!hits.length) { console.error(`✗ لا يوجد تسجيل مولَّد للمعرّف ${id}${take ? ':' + take : ''}`); return false }
  for (const c of hits) { c.status = status; c.reviewedAt = new Date().toISOString() }
  console.log(`✓ ${status === 'approved' ? 'اعتُمد' : 'رُفض'}: ${id}${take ? ' (' + take + ')' : ''}`)
  return true
}
let ok = 0
if (cmd === 'approve' || cmd === 'reject') for (const id of items) ok += +set(id, undefined, cmd === 'approve' ? 'approved' : 'rejected')
else if (cmd === 'apply') {
  const d = JSON.parse(fs.readFileSync(items[0], 'utf8')) as { decisions: { id: string; take: string; status: 'approved' | 'rejected' }[] }
  for (const x of d.decisions) ok += +set(x.id, x.take, x.status)
} else { console.log('الاستخدام: approve|reject <id...>  أو  apply <file.json>'); process.exit(1) }
if (ok) writeManifest(m)
console.log(`عُدّل ${ok} تسجيلًا في public/audio/manifest.json`)
