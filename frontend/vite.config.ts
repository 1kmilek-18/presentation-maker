// frontend/vite.config.ts
import path from 'path'
import { fileURLToPath } from 'url'
import { loadEnv } from 'vite'
import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

const __dirname = path.dirname(fileURLToPath(import.meta.url))
const projectRoot = path.resolve(__dirname, '..')

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, projectRoot, '')
  const raw =
    env.CLAUDE_API_KEY ??
    env.VITE_CLAUDE_API_KEY ??
    process.env.CLAUDE_API_KEY ??
    process.env.VITE_CLAUDE_API_KEY
  let claudeKey = typeof raw === 'string' ? raw.trim() : ''
  if (claudeKey.startsWith('"') && claudeKey.endsWith('"')) claudeKey = claudeKey.slice(1, -1).trim()
  if (claudeKey.startsWith("'") && claudeKey.endsWith("'")) claudeKey = claudeKey.slice(1, -1).trim()

  return {
  plugins: [
    react(),
    {
      name: 'claude-proxy',
      configureServer(server) {
        server.middlewares.use(async (req, res, next) => {
          if (req.method !== 'POST' || req.url !== '/api/claude') return next()
          let body = ''
          req.on('data', (chunk) => { body += chunk })
          req.on('end', async () => {
            try {
              const { prompt, systemPrompt } = JSON.parse(body || '{}')
              const key = claudeKey
              if (!key) {
                res.statusCode = 500
                res.setHeader('Content-Type', 'application/json')
                res.end(JSON.stringify({ error: 'CLAUDE_API_KEY not set' }))
                return
              }
              const response = await fetch('https://api.anthropic.com/v1/messages', {
                method: 'POST',
                headers: {
                  'Content-Type': 'application/json',
                  'x-api-key': key,
                  'anthropic-version': '2023-06-01',
                },
                body: JSON.stringify({
                  model: 'claude-sonnet-4-20250514',
                  max_tokens: 4096,
                  system: systemPrompt,
                  messages: [{ role: 'user', content: prompt }],
                }),
              })
              const data = await response.json().catch(() => ({}))
              res.statusCode = response.status
              res.setHeader('Content-Type', 'application/json')
              res.end(JSON.stringify(data))
            } catch (e) {
              res.statusCode = 500
              res.setHeader('Content-Type', 'application/json')
              res.end(JSON.stringify({ error: (e as Error).message }))
            }
          })
        })
      },
    },
  ],
  server: {
    host: '0.0.0.0',
    port: 5173,
    watch: {
      usePolling: true,
    },
  },
  resolve: {
    alias: {
      '@': '/src',
    },
  },
  }
})
