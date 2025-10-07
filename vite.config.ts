import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
// Import the PWA plugin. This plugin will generate a service worker
// and web app manifest during the build, enabling offline caching
// and installability. See https://vite-pwa-org.netlify.app for docs.
import { VitePWA } from 'vite-plugin-pwa'

// https://vite.dev/config/
// Configure Vite with React and PWA support.  The PWA plugin
// produces a service worker and manifest using the configuration
// below.  It also handles SPA routing via the navigateFallback
// setting, which ensures unknown routes fall back to index.html.
export default defineConfig({
  plugins: [
    react(),
    VitePWA({
      registerType: 'autoUpdate',
      manifest: {
        name: 'BrewMate',
        short_name: 'BrewMate',
        start_url: '/',
        display: 'standalone',
        background_color: '#ffffff',
        theme_color: '#111111',
        icons: [
          {
            src: '/pwa-192.png',
            sizes: '192x192',
            type: 'image/png',
          },
          {
            src: '/pwa-512.png',
            sizes: '512x512',
            type: 'image/png',
          },
          {
            src: '/maskable-512.png',
            sizes: '512x512',
            type: 'image/png',
            purpose: 'maskable',
          },
        ],
      },
      workbox: {
        // Redirect all navigation requests to index.html to enable
        // client‑side routing for the SPA.  Without this, deep links
        // would return 404s on refresh.
        navigateFallback: '/index.html',
      },
    }),
  ],
})
