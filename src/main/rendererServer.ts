import { createServer } from 'node:http'
import { readFile } from 'node:fs/promises'
import { extname, join, resolve } from 'node:path'

const MIME_TYPES: Record<string, string> = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.mjs': 'text/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.json': 'application/json; charset=utf-8'
}

// YouTube's embedded player rejects file:// (opaque origin, no Referer) and a
// custom app:// scheme alike (still not a real http(s) referrer) with "Error
// 153: Video player configuration error". Serving the built renderer over a
// real loopback HTTP origin instead gives it exactly the kind of origin dev
// mode already gets for free from the Vite dev server, which YouTube accepts.
export function startRendererServer(rootDir: string): Promise<number> {
  const root = resolve(rootDir)

  return new Promise((resolvePromise, reject) => {
    const server = createServer((req, res) => {
      void (async () => {
        try {
          const urlPath = decodeURIComponent((req.url ?? '/').split('?')[0])
          const filePath = resolve(join(root, urlPath === '/' ? '/index.html' : urlPath))
          if (!filePath.startsWith(root)) {
            res.writeHead(403)
            res.end('Forbidden')
            return
          }
          const body = await readFile(filePath)
          res.writeHead(200, { 'Content-Type': MIME_TYPES[extname(filePath)] ?? 'application/octet-stream' })
          res.end(body)
        } catch {
          res.writeHead(404)
          res.end('Not found')
        }
      })()
    })

    server.listen(0, '127.0.0.1', () => {
      const address = server.address()
      if (address && typeof address === 'object') resolvePromise(address.port)
      else reject(new Error('Failed to start renderer server'))
    })
  })
}
