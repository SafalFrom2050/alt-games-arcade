import { createServer } from 'node:http'
import { readFile } from 'node:fs/promises'
import { pathToFileURL } from 'node:url'
import { games } from './catalog.mjs'

const folder = new URL('../dist/', import.meta.url)
const formats = new Map([['/index.html', 'text/html; charset=utf-8']])
for (const { id } of games) {
  formats.set('/' + id + '.html', 'text/html; charset=utf-8')
  formats.set('/screenshots/' + id + '.webp', 'image/webp')
}

export function arcadeServer() {
  return createServer(async (req, res) => {
    if (!['GET', 'HEAD'].includes(req.method)) {
      res.writeHead(405, { Allow: 'GET, HEAD' }).end()
      return
    }
    const name = req.url.split('?')[0]
    const path = name === '/' ? '/index.html' : name
    if (path === '/favicon.ico') return res.writeHead(204).end()
    if (!formats.has(path)) return res.writeHead(404).end()
    try {
      const data = await readFile(new URL(path.slice(1), folder))
      res.writeHead(200, {
        'Content-Type': formats.get(path),
        'Content-Length': data.length,
        'Cache-Control': 'no-cache',
        'X-Content-Type-Options': 'nosniff',
        'Referrer-Policy': 'no-referrer'
      })
      res.end(req.method === 'HEAD' ? undefined : data)
    } catch (error) {
      res.writeHead(error.code === 'ENOENT' ? 404 : 500).end()
    }
  })
}

if (process.argv[1] && pathToFileURL(process.argv[1]).href === import.meta.url) {
  const server = arcadeServer()
  server.listen(Number(process.env.PORT || 4173), '127.0.0.1', () => {
    console.log('Alt Games Arcade is running at http://127.0.0.1:' + server.address().port + '/')
  })
}
