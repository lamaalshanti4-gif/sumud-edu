/**
 * أدوات مشتركة لسكربتات الأصوات (تعمل على جهاز المطوّر/الباحثة فقط، لا في المتصفح).
 * المفتاح السري يُقرأ من ملف .env المحلي (غير مرفوع إلى Git) أو من متغيرات البيئة — ولا يُكتب في أي ملف.
 */
import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { buildCatalog, genFilePath, textHash, type CatalogEntry } from '../../src/content/audioCatalog'

export const ROOT = process.env.SUMUD_ROOT ?? path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..')
export const AUDIO_DIR = path.join(ROOT, 'public/audio')
export const MANIFEST = path.join(AUDIO_DIR, 'manifest.json')
export const LOG = path.join(ROOT, '.audio-work/generation-log.jsonl')

export interface ManifestClip {
  id: string; file: string; text: string; purpose: string
  status: 'generated' | 'needs_review' | 'approved' | 'rejected'
  take?: string; reviewHint?: string
  source?: 'api' | 'connector'; durationSec?: number; batch?: string; textHash?: string; model?: string; voiceId?: string; generatedAt?: string; bytes?: number; reviewedAt?: string
}
export interface Manifest { voice: unknown; generatedAt: string; policy?: string; clips: ManifestClip[]; [k: string]: unknown }

export function loadEnv() {
  // .env.local أولًا (المفضّل)، ثم .env. كلاهما مستثنى من git ولا يدخل في البناء.
  for (const f of [path.join(ROOT, '.env.local'), path.join(ROOT, '.env.local.txt'), path.join(ROOT, '.env')]) {
    if (!fs.existsSync(f)) continue
    for (const line of fs.readFileSync(f, 'utf8').replace(/^\uFEFF/, '').split(/\r?\n/)) {
      const m = line.match(/^\s*([A-Z0-9_]+)\s*=\s*(.*?)\s*$/)
      if (m && !line.trim().startsWith('#') && process.env[m[1]] === undefined) process.env[m[1]] = m[2].replace(/^["']|["']$/g, '')
    }
  }
  // بديل أبسط على ويندوز: ملف نصي فيه المفتاح وحده (مستثنى من git ولا يدخل في البناء)
  if (!process.env.ELEVENLABS_API_KEY) {
    for (const name of ['elevenlabs-key.txt', 'elevenlabs-key.txt.txt']) {
      const kf = path.join(ROOT, name)
      if (fs.existsSync(kf)) {
        const k = fs.readFileSync(kf, 'utf8').replace(/^\uFEFF/, '').replace(/^ELEVENLABS_API_KEY\s*=\s*/, '').trim()
        if (k) { process.env.ELEVENLABS_API_KEY = k; break }
      }
    }
  }
}

export const readManifest = (): Manifest => JSON.parse(fs.readFileSync(MANIFEST, 'utf8'))
export function writeManifest(m: Manifest) {
  const tmp = MANIFEST + '.tmp'
  fs.writeFileSync(tmp, JSON.stringify(m, null, 1) + '\n')
  fs.renameSync(tmp, MANIFEST) // كتابة ذرّية: لا يتلف البيان إذا انقطع التشغيل
}
export function log(rec: Record<string, unknown>) {
  fs.mkdirSync(path.dirname(LOG), { recursive: true })
  fs.appendFileSync(LOG, JSON.stringify({ at: new Date().toISOString(), ...rec }) + '\n')
}

export type GenState = 'missing' | 'generated' | 'needs_review' | 'approved' | 'rejected' | 'stale'
/** حالة كل تسجيل في الكتالوج بحسب البيان والملفات الموجودة فعلًا على القرص */
export function stateOf(e: CatalogEntry, m: Manifest): { state: GenState; take?: ManifestClip } {
  const takes = m.clips.filter((c) => c.id === e.id && fs.existsSync(path.join(AUDIO_DIR, c.file)))
  const gen = takes.find((c) => c.take === 'gen')
  if (gen && gen.textHash && gen.textHash !== textHash(e.text)) return { state: 'stale', take: gen }
  const approved = takes.find((c) => c.status === 'approved')
  if (approved) return { state: 'approved', take: approved }
  const generated = takes.find((c) => c.status === 'generated')
  if (generated) return { state: 'generated', take: generated }
  const pending = takes.find((c) => c.status === 'needs_review')
  if (pending) return { state: 'needs_review', take: pending }
  if (takes.length) return { state: 'rejected', take: takes[0] }
  return { state: 'missing' }
}

export function catalog() {
  const { entries, conflicts } = buildCatalog()
  return { entries, conflicts, file: (e: CatalogEntry) => genFilePath(e) }
}

/** قراءة خيارات سطر الأوامر: --key value أو --flag */
export function args(argv = process.argv.slice(2)) {
  const out: Record<string, string | true> = {}; const rest: string[] = []
  for (let i = 0; i < argv.length; i++) {
    const a = argv[i]
    if (a.startsWith('--')) { const k = a.slice(2); const v = argv[i + 1]; if (v !== undefined && !v.startsWith('--')) { out[k] = v; i++ } else out[k] = true }
    else rest.push(a)
  }
  return { opts: out, rest }
}
