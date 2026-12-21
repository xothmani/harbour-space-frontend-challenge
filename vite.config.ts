/// <reference types="vitest/config" />
import { readFileSync } from 'node:fs'
import type { IncomingMessage, ServerResponse } from 'node:http'
import react from '@vitejs/plugin-react'
import { defineConfig, type Plugin } from 'vite'

/**
 * Local stand-in for the Apprenticeship API so the app runs end-to-end without a backend.
 * Point VITE_API_BASE_URL at a real API to bypass it.
 */
function mockApi(): Plugin {
  const scholarship = readFileSync(new URL('./src/mock/scholarship.json', import.meta.url), 'utf8')

  const send = (res: ServerResponse, status: number, body: string) => {
    res.statusCode = status
    res.setHeader('Content-Type', 'application/json')
    res.end(body)
  }

  const handler = (req: IncomingMessage, res: ServerResponse, next: () => void) => {
    const path = (req.url ?? '').split('?')[0]
    if (req.method === 'GET' && path === '/api/frontend-master.json') {
      return void setTimeout(() => send(res, 200, scholarship), 600)
    }
    next()
  }

  return {
    name: 'mock-apprenticeship-api',
    configureServer: (server) => void server.middlewares.use(handler),
    configurePreviewServer: (server) => void server.middlewares.use(handler),
  }
}

// https://vite.dev/config/
export default defineConfig({
  plugins: [react(), mockApi()],
  server: {
    // The live challenge API sends no CORS headers, so browsers must reach it through this proxy:
    //   VITE_API_BASE_URL=/live npm run dev
    proxy: {
      '/live': {
        target: 'https://harbour.space',
        changeOrigin: true,
        rewrite: (path) => path.replace(/^\/live/, '/challenges'),
      },
    },
  },
  test: {
    environment: 'jsdom',
    globals: true,
    setupFiles: ['./src/test/setup.ts'],
    css: true,
    env: { VITE_API_BASE_URL: 'http://api.test' },
    coverage: { provider: 'v8', include: ['src/**/*.{ts,tsx}'], exclude: ['src/test/**', 'src/main.tsx'] },
  },
})
