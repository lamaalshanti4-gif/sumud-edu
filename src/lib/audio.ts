import { useSyncExternalStore } from 'react'
import { CLIP_ALIASES } from '../content/audioCatalog'
import { bare } from '../content/curriculum'
import { getAudioFile, getAudioReviews } from './db'

/**
 * محرّك الصوت في صُمود.
 *
 * - ملفات MP3 حقيقية فقط، مولّدة مسبقًا بـ ElevenLabs ومحفوظة داخل أصول المنصة (public/audio).
 *   الواجهة لا تتصل بـ ElevenLabs إطلاقًا، ولا يوجد أي مفتاح API في كودها، ولا يُعاد توليد أي صوت عند التشغيل.
 * - لا يُستخدم speechSynthesis (نطق المتصفح الآلي) لأنه لا يضمن نطقًا فصيحًا صحيحًا.
 * - حالة كل تسجيل من البيان manifest.json:
 *     generated / approved  ← يُشغَّل
 *     rejected              ← لا يُشغَّل (رفضه مراجع)
 *   ويستطيع المراجع على الجهاز رفض أي تسجيل أو اعتماده من «لوحة متابعة الأصوات».
 * - قناة تشغيل واحدة: أي تشغيل جديد يوقف السابق، وتُشغَّل التعليمات المركّبة متتابعة (مثل: «حرف الراء» + التعليمة).
 * - دون اتصال: عامل الخدمة يخزّن كل الملفات مسبقًا عند «تنزيل الدروس»، وما يُسمع أثناء الاتصال يُخزَّن تلقائيًا.
 *   إن تعذّر تحميل تسجيل (غير مخزَّن ودون اتصال) يُشغَّل بديل صوتي مخزَّن يطلب من المعلّم القراءة، ويظهر تنبيه مرئي.
 */
export interface Clip {
  id: string
  file: string            // مسار نسبي داخل public/audio
  text: string            // النص المشكول الذي أُرسل للتوليد
  purpose: string
  status: 'generated' | 'needs_review' | 'approved' | 'rejected'
  reviewHint?: string
  take?: string
  durationSec?: number
}
export interface Manifest { voice: { name: string; id: string; model: string }; generatedAt: string; clips: Clip[] }

let manifestP: Promise<Manifest> | null = null
export function loadManifest() {
  manifestP ??= fetch(new URL('audio/manifest.json', document.baseURI)).then((r) => { if (!r.ok) throw new Error('manifest'); return r.json() })
  manifestP.catch(() => { manifestP = null })
  return manifestP
}

const presence = new Map<string, Promise<boolean>>()
export function fileExists(file: string) {
  if (!presence.has(file)) {
    presence.set(file, fetch(new URL('audio/' + file, document.baseURI), { method: 'HEAD' })
      .then((r) => r.ok && !(r.headers.get('content-type') ?? '').includes('text/html'))
      .catch(() => false))
  }
  return presence.get(file)!
}

export type ClipState = 'playable' | 'pending_review' | 'missing_file' | 'rejected' | 'none'

/** مفتاح اعتماد التسجيل المستورد: مرتبط بالملف نفسه، فاستبدال الملف يُلغي اعتماده السابق */
export const localKey = (clipId: string, at: number) => `${clipId}:local@${at}`

/** توحيد المعرّف: الأسماء البديلة، والكلمات بتشكيل أو دونه (word:نَديم = word:نديم) */
let bareIndex: Map<string, string> | null = null
async function canonical(id: string) {
  id = CLIP_ALIASES[id] ?? id
  const m = await loadManifest().catch(() => null)
  if (!m) return id
  if (m.clips.some((c) => c.id === id)) return id
  bareIndex ??= new Map(m.clips.map((c) => [bare(c.id), c.id]))
  return bareIndex.get(bare(id)) ?? id
}

const PLAYABLE = new Set(['generated', 'approved'])
const resolved = new Map<string, Promise<{ state: ClipState; clip?: Clip; url?: string }>>()
/** يحدد هل يمكن تشغيل مقطع ما (النتيجة تُحفظ مؤقتًا؛ تُمسح بعد أي قرار مراجعة) */
export function resolveClip(clipId: string) {
  if (!resolved.has(clipId)) resolved.set(clipId, resolveUncached(clipId))
  return resolved.get(clipId)!
}
export function clearClipCache() { resolved.clear(); presence.clear(); bareIndex = null }

async function resolveUncached(rawId: string): Promise<{ state: ClipState; clip?: Clip; url?: string }> {
  const clipId = await canonical(rawId)
  const m = await loadManifest().catch(() => null)
  const takes = m?.clips.filter((c) => c.id === clipId) ?? []
  const local = Object.fromEntries((await getAudioReviews().catch(() => [])).map((r) => [r.clipId + '|' + r.status, r]))
  // تسجيل مستورد على هذا الجهاز: يُشغَّل فقط بعد اعتماده محليًا
  const imported = await getAudioFile(clipId)
  const lk = imported ? localKey(clipId, imported.at) : ''
  if (imported && local[lk + '|approved']) return { state: 'playable', clip: takes[0], url: blobUrl(clipId, imported.blob, imported.at) }
  if (!takes.length) return { state: imported ? (local[lk + '|rejected'] ? 'rejected' : 'pending_review') : 'none' }
  for (const c of takes) {
    const key = c.id + (c.take ? ':' + c.take : '')
    if (local[key + '|rejected']) continue
    const ok = PLAYABLE.has(c.status) || local[key + '|approved']
    // لا نتحقق من وجود الملف بطلب شبكة هنا: البيان يُكتب مع الملفات، ودون اتصال يكفي أن يكون مخزّنًا
    if (ok) return { state: 'playable', clip: c, url: new URL('audio/' + c.file, document.baseURI).href }
  }
  if (takes.every((c) => c.status === 'rejected' || local[c.id + (c.take ? ':' + c.take : '') + '|rejected'])) return { state: 'rejected', clip: takes[0] }
  return { state: 'pending_review', clip: takes[0] }
}

const blobUrls = new Map<string, { at: number; url: string }>()
function blobUrl(id: string, blob: Blob, at: number) {
  const c = blobUrls.get(id)
  if (c && c.at === at) return c.url
  if (c) URL.revokeObjectURL(c.url)
  const url = URL.createObjectURL(blob); blobUrls.set(id, { at, url }); return url
}

/* ───────────── المشغّل: قناة واحدة + حالة قابلة للاشتراك ───────────── */

export type PlayerState = { key: string | null; status: 'idle' | 'loading' | 'playing'; fallback?: string }
let state: PlayerState = { key: null, status: 'idle' }
const subs = new Set<() => void>()
const set = (s: PlayerState) => { state = s; subs.forEach((f) => f()) }
export const subscribe = (f: () => void) => { subs.add(f); return () => { subs.delete(f) } }
export const getPlayerState = () => state
/** حالة المشغّل داخل المكوّنات (لإظهار زر الإيقاف أثناء التشغيل) */
export const usePlayer = () => useSyncExternalStore(subscribe, getPlayerState)

let current: HTMLAudioElement | null = null
let token = 0
/** الصوت مفعّل؟ (من إعدادات المنصة؛ يُضبط من AppState) */
let enabled = true
export const setSoundEnabled = (on: boolean) => { enabled = on; if (!on) stop() }
export const soundEnabled = () => enabled

export const keyOf = (ids: string | string[]) => (Array.isArray(ids) ? ids.join('+') : ids)

export function stop() {
  token++
  current?.pause(); current = null
  if (state.status !== 'idle' || state.fallback) set({ key: null, status: 'idle' })
}

function playOne(url: string, my: number) {
  return new Promise<void>((resolve, reject) => {
    if (my !== token) return resolve()
    const a = new Audio(url)
    current = a
    a.onended = () => resolve()
    a.onerror = () => reject(new Error('load'))
    a.play().catch(reject)
  })
}

/**
 * تشغيل تسجيل أو سلسلة تسجيلات بالترتيب. يعيد true إذا اكتمل التشغيل.
 * - إن لم يكن للتسجيل ملف معتمد: يُتجاوز بصمت (ويبقى النص ظاهرًا للطفل والميسّر).
 * - إن فشل التحميل (دون اتصال ولم يُخزَّن): يُشغَّل البديل الصوتي «اطلب من معلمك…» إن كان مخزّنًا، ويظهر تنبيه.
 */
export async function play(ids: string | string[], opts: { key?: string } = {}) {
  if (!enabled) return false
  const list = (Array.isArray(ids) ? ids : [ids]).filter(Boolean)
  stop()
  const my = token
  const key = opts.key ?? keyOf(list)
  set({ key, status: 'loading' })
  let played = 0, failed = false
  for (const id of list) {
    const r = await resolveClip(id).catch(() => null)
    if (my !== token) return false
    if (r?.state !== 'playable' || !r.url) continue
    if (played === 0) set({ key, status: 'playing' })
    try { await playOne(r.url, my); played++ } catch (e) {
      if (my !== token) return false
      // NotAllowedError = المتصفح منع التشغيل التلقائي قبل أول لمسة: ليس عطلًا في الملف
      if ((e as Error)?.name === 'NotAllowedError') { set({ key: null, status: 'idle' }); return false }
      failed = true
    }
    if (my !== token) return false
  }
  if (failed && my === token) {
    set({ key: null, status: 'idle', fallback: navigator.onLine ? 'تعذّر تشغيل التسجيل' : 'هذا التسجيل غير محفوظ على الجهاز — اطلب من معلّمك قراءته' })
    const fb = await resolveClip('fb:ask_teacher').catch(() => null)
    if (fb?.url && my === token) await playOne(fb.url, my).catch(() => undefined)
    return false
  }
  if (my === token) set({ key: null, status: 'idle' })
  return played > 0
}

/** للتوافق مع الشاشات القديمة: تشغيل رابط مباشر (مراجعة التسجيلات) */
export function playUrl(url: string) {
  stop()
  const my = token
  set({ key: 'url:' + url, status: 'playing' })
  return playOne(url, my).finally(() => { if (my === token) set({ key: null, status: 'idle' }) })
}

/** تشغيل تلقائي لطيف للتعليمات (يُتجاهل إن كان الصوت مطفأً أو منع المتصفح التشغيل قبل أول لمسة) */
export function autoPlay(ids: string | string[]) {
  if (!enabled || !userActivated()) return
  void play(ids)
}
const userActivated = () => (navigator as Navigator & { userActivation?: { hasBeenActive: boolean } }).userActivation?.hasBeenActive ?? true

/** هل كل التسجيلات المطلوبة قابلة للتشغيل؟ (لإظهار زر الاستماع أو حالته) */
export async function anyPlayable(ids: string[]) {
  const rs = await Promise.all(ids.map((id) => resolveClip(id).catch(() => null)))
  return rs.some((r) => r?.state === 'playable')
}
