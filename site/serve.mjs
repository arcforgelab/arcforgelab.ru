import { createServer } from 'node:http'
import { readFile, stat } from 'node:fs/promises'
import { fileURLToPath } from 'node:url'
import { resolve, sep, extname } from 'node:path'
const dir = { home: 'dist', tech: 'dist-tech', demos: 'dist-demos' }[process.env.EDITION || 'home']
if (!dir) throw Error('EDITION must be home, tech or demos')
const root = fileURLToPath(new URL(dir + '/', import.meta.url))
const base = process.env.BASE_PATH || '/'
const port = Number(process.env.PORT || 4173)
const types = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css',
  '.js': 'text/javascript',
  '.png': 'image/png',
  '.pdf': 'application/pdf',
  '.txt': 'text/plain',
  '.xml': 'application/xml',
  '.woff': 'font/woff',
  '.woff2': 'font/woff2',
  '.svg': 'image/svg+xml',
  '.jpg': 'image/jpeg',
  '.webm': 'video/webm',
}
const local = 'http://127.0.0.1:' + port
const server = createServer(async (req, res) => {
  const dest = new URL(req.url, local)
  const hostname = req.headers.host?.split(':')[0]?.toLowerCase()
  if (['arcforgelab.com', 'www.arcforgelab.com', 'www.arcforgelab.ru'].includes(hostname)) {
    res.writeHead(301, { Location: 'https://arcforgelab.ru' + dest.pathname + dest.search })
    return res.end()
  }
  try {
    if (!dest.pathname.startsWith(base)) throw Error()
    let file = resolve(root, decodeURIComponent(dest.pathname.slice(base.length)))
    if (!file.startsWith(root) && file + sep !== root) throw Error()
    if ((await stat(file)).isDirectory()) {
      if (!dest.pathname.endsWith('/')) {
        res.writeHead(308, { Location: dest.pathname + '/' + dest.search })
        return res.end()
      }
      file = resolve(file, 'index.html')
    }
    const bytes = await readFile(file)
    res.writeHead(200, {
      'content-type': types[extname(file)] || 'application/octet-stream',
      'x-content-type-options': 'nosniff',
    })
    res.end(bytes)
  } catch {
    res.writeHead(404, { 'content-type': types['.html'] })
    res.end(await readFile(resolve(root, '404.html')).catch(() => Buffer.from('Build the site first')))
  }
})
server.listen(port, '127.0.0.1', () => console.log(local + base))
