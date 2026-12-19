import { registerSW } from 'virtual:pwa-register'

/** تسجيل عامل الخدمة عند طلب «تنزيل الدروس» — يخزّن الواجهة والخطوط والصوت مسبقًا */
export function downloadForOffline(): Promise<'ready' | 'unsupported' | 'error'> {
  if (!('serviceWorker' in navigator)) return Promise.resolve('unsupported')
  return new Promise((resolve) => {
    let settled = false
    const done = (r: 'ready' | 'error') => { if (!settled) { settled = true; resolve(r) } }
    try {
      registerSW({
        immediate: true,
        onOfflineReady: () => done('ready'),
        onRegisteredSW: (_url, reg) => { if (reg?.active && !reg.installing) done('ready') },
        onRegisterError: () => done('error'),
      })
      navigator.storage?.persist?.().catch(() => undefined)
    } catch { done('error') }
    setTimeout(() => done('error'), 30000)
  })
}

export async function offlineStatus() {
  const reg = 'serviceWorker' in navigator ? await navigator.serviceWorker.getRegistration().catch(() => undefined) : undefined
  const keys = 'caches' in window ? await caches.keys().catch(() => []) : []
  const est = await navigator.storage?.estimate?.().catch(() => undefined)
  return { installed: !!reg?.active && keys.some((k) => k.includes('precache')), usageMB: est?.usage ? est.usage / 1048576 : undefined }
}
