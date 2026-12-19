import { openDB, type DBSchema, type IDBPDatabase } from 'idb'

/**
 * التخزين المحلي (IndexedDB) — بلا حسابات ولا خوادم.
 * لا نخزّن اسمًا حقيقيًا ولا بيانات حساسة: لقب مستعار يختاره الطفل + رمز.
 */
export type Mood = 'happy' | 'calm' | 'tired' | 'sad' | 'scared'

export interface Profile { id: string; nickname: string; avatar: string; createdAt: number }
export interface LetterProgress {
  letterId: string
  steps: Record<string, number>   // stepId -> أفضل نتيجة 0..1
  checkScore?: number             // نتيجة التحقق القصير في نهاية الدرس
  mastered: boolean
  errorsInRow: number
  lastSeenSession: number
}
export interface ReviewResult { group: number; score: number; passed: boolean; session: number; at: number }
export interface MoodEntry { at: number; mood: Mood }
export interface Settings { lite: boolean; sound: boolean; placementLevel?: number; diagnosticDone?: boolean; sessionCount: number; lastPath?: string; lastLabel?: string }
export interface AudioReview { clipId: string; status: 'approved' | 'rejected'; note?: string; at: number }
/** عدّاد نشاط فعلي (مرحلة 4): كم مرة أنجز الطفل نشاطًا ما — بلا أي بيانات شخصية */
export interface Activity { id: string; count: number; best?: number; last: number }
/** (المرحلة 5) تسجيل MP3 استورده المعلّم/المراجع على هذا الجهاز — يبقى غير مُشغَّل في الدرس حتى يعتمده */
export interface AudioFile { clipId: string; blob: Blob; name: string; at: number }

interface SumudDB extends DBSchema {
  profile: { key: string; value: Profile }
  progress: { key: string; value: LetterProgress }
  reviews: { key: number; value: ReviewResult }
  moods: { key: number; value: MoodEntry }
  settings: { key: string; value: Settings }
  audioReview: { key: string; value: AudioReview }
  activity: { key: string; value: Activity }
  audioFiles: { key: string; value: AudioFile }
}

let dbp: Promise<IDBPDatabase<SumudDB>> | null = null
export function db() {
  dbp ??= openDB<SumudDB>('sumud-edu', 3, {
    upgrade(d, oldVersion) {
      if (oldVersion < 1) {
        d.createObjectStore('profile')
        d.createObjectStore('progress', { keyPath: 'letterId' })
        d.createObjectStore('reviews', { keyPath: 'group' })
        d.createObjectStore('moods', { keyPath: 'at' })
        d.createObjectStore('settings')
        d.createObjectStore('audioReview', { keyPath: 'clipId' })
      }
      if (oldVersion < 2) d.createObjectStore('activity', { keyPath: 'id' })
      if (oldVersion < 3) d.createObjectStore('audioFiles', { keyPath: 'clipId' })
    },
  })
  return dbp
}

export const DEFAULT_SETTINGS: Settings = { lite: false, sound: true, sessionCount: 0 }

export async function getSettings(): Promise<Settings> {
  return { ...DEFAULT_SETTINGS, ...((await (await db()).get('settings', 'main')) ?? {}) }
}
export async function saveSettings(patch: Partial<Settings>) {
  const s = { ...(await getSettings()), ...patch }
  await (await db()).put('settings', s, 'main')
  return s
}

export async function getProfile() { return (await db()).get('profile', 'current') }
export async function saveProfile(p: Profile) { await (await db()).put('profile', p, 'current') }

export async function getAllProgress() { return (await db()).getAll('progress') }
export async function getProgress(letterId: string): Promise<LetterProgress> {
  return (await (await db()).get('progress', letterId)) ?? { letterId, steps: {}, mastered: false, errorsInRow: 0, lastSeenSession: 0 }
}
export async function saveProgress(p: LetterProgress) { await (await db()).put('progress', p) }

export async function getReviews() { return (await db()).getAll('reviews') }
export async function saveReview(r: ReviewResult) { await (await db()).put('reviews', r) }

export async function addMood(mood: Mood) { await (await db()).put('moods', { at: Date.now(), mood }) }
export async function getMoods() { return (await db()).getAll('moods') }

export async function getAudioReviews() { return (await db()).getAll('audioReview') }
export async function saveAudioReview(r: AudioReview) { await (await db()).put('audioReview', r) }

export async function bump(id: string, by = 1, score?: number) {
  try {
    const d = await db()
    const a = (await d.get('activity', id)) ?? { id, count: 0, last: 0 }
    a.count += by; a.last = Date.now()
    if (score !== undefined) a.best = Math.max(a.best ?? 0, score)
    await d.put('activity', a)
  } catch { /* التخزين غير متاح: النشاط يعمل دون حفظ */ }
}
export async function getActivity(): Promise<Record<string, Activity>> {
  try { return Object.fromEntries((await (await db()).getAll('activity')).map((a) => [a.id, a])) } catch { return {} }
}

export async function getAudioFile(clipId: string) { try { return await (await db()).get('audioFiles', clipId) } catch { return undefined } }
export async function getAudioFiles() { try { return await (await db()).getAll('audioFiles') } catch { return [] } }
export async function saveAudioFile(f: AudioFile) { await (await db()).put('audioFiles', f) }
export async function deleteAudioFile(clipId: string) { await (await db()).delete('audioFiles', clipId) }

/** تصدير/استيراد ملف التقدم (لنقله بين أجهزة الميسّرين دون إنترنت) */
export async function exportAll() {
  const d = await db()
  return {
    format: 'sumud-edu-progress', version: 1, exportedAt: new Date().toISOString(),
    profile: await d.get('profile', 'current'), settings: await d.get('settings', 'main'),
    progress: await d.getAll('progress'), reviews: await d.getAll('reviews'), moods: await d.getAll('moods'), activity: await d.getAll('activity'),
  }
}
export async function importAll(data: Awaited<ReturnType<typeof exportAll>>) {
  if (data?.format !== 'sumud-edu-progress') throw new Error('ملف غير صالح')
  const d = await db()
  const tx = d.transaction(['profile', 'settings', 'progress', 'reviews', 'moods', 'activity'], 'readwrite')
  if (data.profile) await tx.objectStore('profile').put(data.profile, 'current')
  if (data.settings) await tx.objectStore('settings').put(data.settings, 'main')
  for (const p of data.progress ?? []) await tx.objectStore('progress').put(p)
  for (const r of data.reviews ?? []) await tx.objectStore('reviews').put(r)
  for (const m of data.moods ?? []) await tx.objectStore('moods').put(m)
  for (const a of data.activity ?? []) await tx.objectStore('activity').put(a)
  await tx.done
}
export async function resetAll() {
  const d = await db()
  await Promise.all((['profile', 'progress', 'reviews', 'moods', 'settings', 'activity'] as const).map((s) => d.clear(s)))
}
