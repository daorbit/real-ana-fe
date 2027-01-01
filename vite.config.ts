import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import { fileURLToPath, URL } from 'node:url'
import { execSync } from 'node:child_process'

function git(args: string): string {
  try {
    return execSync(`git ${args}`, { stdio: ['ignore', 'pipe', 'ignore'] }).toString().trim()
  } catch {
    return ''
  }
}

const APP_BUILD = {
  commit: process.env.VERCEL_GIT_COMMIT_SHA || git('rev-parse HEAD'),
  branch: process.env.VERCEL_GIT_COMMIT_REF || git('rev-parse --abbrev-ref HEAD'),
  env: process.env.VERCEL_ENV || 'local',
  builtAt: new Date().toISOString(),
}

const VENDOR_GROUPS = [
  {
    name: 'vendor-react',
    priority: 60,
    test: /node_modules[\\/](react|react-dom|scheduler|react-router|react-router-dom|use-sync-external-store)[\\/]/,
  },
  {
    name: 'vendor-redux',
    priority: 50,
    test: /node_modules[\\/](@reduxjs[\\/]toolkit|react-redux|redux|redux-thunk|immer|reselect)[\\/]/,
  },
  { name: 'vendor-i18n', priority: 40, test: /node_modules[\\/](react-)?i18next/ },
  { name: 'vendor-motion', priority: 30, test: /node_modules[\\/](framer-motion|motion-dom|motion-utils)[\\/]/ },
  {
    name: 'vendor-mantine',
    priority: 20,
    test: /node_modules[\\/]@mantine[\\/](core|hooks|modals|notifications|store)[\\/]/,
  },
  { name: 'vendor-charts', priority: 10, test: /node_modules[\\/](recharts|victory-vendor)[\\/]/ },
]

export default defineConfig({
  plugins: [react()],
  define: {
    __APP_BUILD__: JSON.stringify(APP_BUILD),
  },

  envPrefix: ['VITE_', 'CLOUDFLARE_SITE_KEY'],
  resolve: {
    alias: {
      '@': fileURLToPath(new URL('./src', import.meta.url)),
    },
  },
  build: {
    chunkSizeWarningLimit: 900,
    rolldownOptions: {
      output: {
        codeSplitting: { groups: VENDOR_GROUPS },
      },
    },
  },
  server: {
    port: 5173,
    proxy: {
      '/api': {
        target: process.env.API_PROXY_TARGET ?? 'http://localhost:4000',
        changeOrigin: true,
      },
    },
  },
})
