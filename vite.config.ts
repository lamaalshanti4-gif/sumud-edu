import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import { defineConfig } from 'vite'
import { VitePWA } from 'vite-plugin-pwa'

// SUMUD EDU — بنية جاهزة لـ PWA: كل ملفات الواجهة والخطوط والصوت تُخزَّن مسبقًا
// كي تعمل الدروس دون اتصال بعد أول زيارة.
export default defineConfig({
  base: './',
  plugins: [
    react(),
    tailwindcss(),
    VitePWA({
      registerType: 'prompt',
      injectRegister: false,
      includeAssets: ['favicon.svg', 'icons/*.png', 'audio/**/*.mp3', 'audio/manifest.json'],
      manifest: {
        name: 'صُمود – SUMUD EDU',
        short_name: 'صُمود',
        description: 'منصة تأسيس القراءة والكتابة للصف الأول في حالات الطوارئ',
        lang: 'ar',
        dir: 'rtl',
        start_url: './',
        scope: './',
        display: 'standalone',
        orientation: 'any',
        background_color: '#FBF6EC',
        theme_color: '#4E6B2F',
        icons: [
          { src: 'icons/icon-192.png', sizes: '192x192', type: 'image/png' },
          { src: 'icons/icon-512.png', sizes: '512x512', type: 'image/png' },
          { src: 'icons/icon-512.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' },
        ],
      },
      workbox: {
        globPatterns: ['**/*.{js,css,html,svg,png,woff2,json}'],
        runtimeCaching: [
          {
            urlPattern: ({ url }) => url.pathname.includes('/audio/'),
            handler: 'CacheFirst',
            options: { cacheName: 'sumud-audio', expiration: { maxEntries: 400 } },
          },
        ],
      },
    }),
  ],
})
