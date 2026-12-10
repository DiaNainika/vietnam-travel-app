import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'
import { VitePWA } from 'vite-plugin-pwa'

// The app is served from https://dianainika.github.io/vietnam-travel-app/
const BASE = '/vietnam-travel-app/'

export default defineConfig({
  base: BASE,
  plugins: [
    react(),
    VitePWA({
      // The service worker updates itself when we publish a new version.
      registerType: 'autoUpdate',
      includeAssets: ['icons/icon-180.png'],
      manifest: {
        name: 'Vietnam Travel Companion',
        short_name: 'Vietnam',
        description: 'Offline travel companion for two',
        start_url: BASE,
        scope: BASE,
        display: 'standalone',
        background_color: '#004443',
        theme_color: '#004443',
        icons: [
          { src: 'icons/icon-192.png', sizes: '192x192', type: 'image/png' },
          { src: 'icons/icon-512.png', sizes: '512x512', type: 'image/png' },
          { src: 'icons/icon-512.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' },
        ],
      },
      workbox: {
        // Pre-cache everything the app needs so it opens with no signal.
        globPatterns: ['**/*.{js,mjs,css,html,png,svg,json,woff2}'],
        maximumFileSizeToCacheInBytes: 5 * 1024 * 1024,
        navigateFallback: `${BASE}index.html`,
      },
    }),
  ],
})
