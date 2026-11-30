import fs from 'node:fs'
import path from 'node:path'
import { pathToFileURL } from 'node:url'
import { defineConfig, type Plugin } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import dotenv from 'dotenv'

function loadLocalEnv() {
  for (const filename of ['.env.local', '.env']) {
    const envPath = path.resolve(process.cwd(), filename)
    if (fs.existsSync(envPath)) {
      dotenv.config({ path: envPath, override: false })
    }
  }
}

function readJsonBody(req: import('node:http').IncomingMessage): Promise<unknown> {
  return new Promise((resolve, reject) => {
    const chunks: Buffer[] = []
    req.on('data', (chunk: Buffer) => chunks.push(chunk))
    req.on('end', () => {
      if (chunks.length === 0) {
        resolve({})
        return
      }
      const raw = Buffer.concat(chunks).toString('utf8')
      try {
        resolve(JSON.parse(raw))
      } catch {
        resolve(raw)
      }
    })
    req.on('error', reject)
  })
}

function localApiPlugin(): Plugin {
  return {
    name: 'local-vercel-api',
    configureServer(server) {
      loadLocalEnv()

      server.middlewares.use('/api', async (req, res, next) => {
        const url = new URL(req.url || '/', 'http://localhost')
        const routeName = url.pathname.replace(/^\/+|\/+$/g, '')
        if (!routeName || routeName.startsWith('_') || routeName.includes('..')) {
          next()
          return
        }

        const handlerFile = path.resolve(process.cwd(), 'api', `${routeName}.js`)
        if (!fs.existsSync(handlerFile)) {
          res.statusCode = 404
          res.setHeader('Content-Type', 'application/json')
          res.end(JSON.stringify({ error: `API route not found: /api/${routeName}` }))
          return
        }

        try {
          const query: Record<string, string> = {}
          url.searchParams.forEach((value, key) => {
            query[key] = value
          })

          const body =
            req.method && ['POST', 'PUT', 'PATCH', 'DELETE'].includes(req.method)
              ? await readJsonBody(req)
              : undefined

          const reqWithHelpers = Object.assign(req, { query, body })
          const resWithHelpers = Object.assign(res, {
            status(code: number) {
              res.statusCode = code
              return resWithHelpers
            },
            json(payload: unknown) {
              if (!res.headersSent) {
                res.setHeader('Content-Type', 'application/json')
              }
              res.end(JSON.stringify(payload))
              return resWithHelpers
            },
          })

          const mtime = fs.statSync(handlerFile).mtimeMs
          const modUrl = `${pathToFileURL(handlerFile).href}?t=${mtime}`
          const mod = (await import(/* @vite-ignore */ modUrl)) as {
            default: (req: unknown, res: unknown) => Promise<void> | void
          }
          await mod.default(reqWithHelpers, resWithHelpers)
        } catch (err) {
          const message = err instanceof Error ? err.message : 'Internal server error'
          if (!res.headersSent) {
            res.statusCode = 500
            res.setHeader('Content-Type', 'application/json')
            res.end(JSON.stringify({ error: message }))
          }
        }
      })
    },
  }
}

export default defineConfig(async () => {
  const plugins = [react(), tailwindcss(), localApiPlugin()]
  try {
    const sourceTagsPath = './.vite-source-tags.js'
    const m = (await import(/* @vite-ignore */ sourceTagsPath)) as { sourceTags?: () => Plugin }
    if (m.sourceTags) {
      plugins.push(m.sourceTags())
    }
  } catch {
    // Optional local dev plugin
  }
  return { plugins }
})
