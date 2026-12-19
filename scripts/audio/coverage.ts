/**
 * فحص التغطية: كل معرّف صوتي تستخدمه الواجهة له ملف MP3 مولَّد موجود فعلًا.
 * npm run audio:coverage
 */
import fs from 'node:fs'
import path from 'node:path'
import { LETTERS, LONG_VOWELS, SHORT_VOWELS, bare } from '../../src/content/curriculum'
import { buildCatalog } from '../../src/content/audioCatalog'
import { CLIP_ALIASES } from '../../src/content/audioCatalog'

const root = path.resolve(import.meta.dirname, '../..')
const m = JSON.parse(fs.readFileSync(path.join(root, 'public/audio/manifest.json'), 'utf8')) as { clips: { id: string; file: string; status: string }[] }
const strip = (s: string) => s.replace(/[\u064B-\u0652\u0670]/g, '')
const byId = new Map<string, { file: string; status: string }>()
const bareIdx = new Map<string, string>()
for (const c of m.clips) if (c.status === 'generated' || c.status === 'approved') { byId.set(c.id, c); bareIdx.set(strip(c.id), c.id) }
const resolve = (id: string) => { const a = (CLIP_ALIASES as Record<string, string>)[id] ?? id; return byId.get(a) ?? byId.get(bareIdx.get(strip(a)) ?? '') }

const need = new Set<string>()
for (const l of LETTERS) {
  need.add(`ln:${l.id}`); need.add(`name_sound:${l.id}`)
  for (const w of l.words) need.add(`word:${bare(w)}`)
  for (const s of l.sentences) need.add(`sentence:${s.text}`)
  for (const v of [...SHORT_VOWELS, ...LONG_VOWELS]) if (v.lesson <= l.lesson) need.add(`syl:${l.char}${v.mark}`)
}
for (const e of buildCatalog().entries) need.add(e.id)
// معرّفات ثابتة مكتوبة في الشاشات
const src = path.join(root, 'src')
const walk = (d: string): string[] => fs.readdirSync(d, { withFileTypes: true }).flatMap((e) => e.isDirectory() ? walk(path.join(d, e.name)) : e.name.endsWith('.tsx') ? [path.join(d, e.name)] : [])
for (const f of walk(src)) for (const mm of fs.readFileSync(f, 'utf8').matchAll(/['"`]((?:p|q|fb|mood|l1|ln|word|syl|sentence|name_sound):[^'"`$]+|praise|retry|welcome|dictation_intro)['"`]/g)) need.add(mm[1])

// مفاتيح تقدّم (ليست أصواتًا) تطابق النمط نفسه
for (const k of ['l1:listen_skipped', 'l1:quiz']) need.delete(k)
let bad = 0
for (const id of [...need].sort()) {
  const c = resolve(id)
  const ok = c && fs.existsSync(path.join(root, 'public/audio', c.file))
  if (!ok) { bad++; console.log('✗', id) }
}
console.log(`المعرّفات المطلوبة: ${need.size} · بلا ملف: ${bad}`)
process.exit(bad ? 1 : 0)
