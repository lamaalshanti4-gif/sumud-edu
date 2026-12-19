import { createContext, useCallback, useContext, useEffect, useState, type ReactNode } from 'react'
import { setSoundEnabled } from './audio'
import { DEFAULT_SETTINGS, getProfile, getSettings, saveSettings, type Profile, type Settings } from './db'

interface Ctx {
  ready: boolean
  settings: Settings
  profile?: Profile
  update: (p: Partial<Settings>) => Promise<void>
  setProfile: (p: Profile) => void
  online: boolean
}
const AppCtx = createContext<Ctx>(null!)

export function AppStateProvider({ children }: { children: ReactNode }) {
  const [ready, setReady] = useState(false)
  const [settings, setSettings] = useState<Settings>(DEFAULT_SETTINGS)
  const [profile, setProfile] = useState<Profile>()
  const [online, setOnline] = useState(navigator.onLine)

  useEffect(() => {
    Promise.all([getSettings(), getProfile()]).then(async ([s, p]) => {
      // كل فتح للتطبيق = جلسة جديدة (تُستخدم للمراجعة المتباعدة)
      const once = sessionStorage.getItem('sumud-session')
      if (!once) { sessionStorage.setItem('sumud-session', '1'); s = await saveSettings({ sessionCount: s.sessionCount + 1 }) }
      setSettings(s); setProfile(p); setReady(true)
    }).catch(() => setReady(true))
    const on = () => setOnline(true), off = () => setOnline(false)
    addEventListener('online', on); addEventListener('offline', off)
    return () => { removeEventListener('online', on); removeEventListener('offline', off) }
  }, [])

  useEffect(() => { document.documentElement.classList.toggle('lite', settings.lite) }, [settings.lite])
  useEffect(() => { setSoundEnabled(settings.sound !== false) }, [settings.sound])

  const update = useCallback(async (p: Partial<Settings>) => setSettings(await saveSettings(p)), [])
  return <AppCtx.Provider value={{ ready, settings, profile, update, setProfile, online }}>{children}</AppCtx.Provider>
}
export const useApp = () => useContext(AppCtx)
