import { build } from 'esbuild'
import { cp, mkdir, readFile, rm, writeFile } from 'node:fs/promises'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { pages, base, url, origin, esc, setState, metadata, language, projects } from './src/state.js'
import { renderPage } from './src/pages.js'

process.chdir(fileURLToPath(new URL('.', import.meta.url)))
const out = 'dist'
await rm(out, { force: true, recursive: true })
await mkdir(out + '/assets', { recursive: true })
// One versioned bundle each for the interactive UI and the CSS (including fonts).
const result = await build({
  entryPoints: ['src/browser.js', 'src/site.css'],
  bundle: true,
  format: 'iife',
  platform: 'browser',
  minify: true,
  target: 'es2022',
  outdir: out + '/assets',
  entryNames: '[name]-[hash]',
  metafile: true,
  loader: { '.woff': 'dataurl', '.woff2': 'dataurl', '.svg': 'dataurl' },
})
const asset = (ext) =>
  base +
  Object.keys(result.metafile.outputs)
    .find((f) => f.endsWith(ext))
    .slice(out.length + 1)
const favicon =
  'data:image/svg+xml;base64,' +
  Buffer.from(
    (await readFile('assets/shark.svg', 'utf8')).replace('fill="white"', 'fill="#fc775a"'),
  ).toString('base64')
const bootstrap = await readFile('redirect.js', 'utf8')
for (const name of ['portrait.png', 'NOTICE.txt', 'Apache.txt', 'OFL.txt'])
  await cp('assets/' + name, out + '/assets/' + name)
const destinations = new Set(),
  sitemap = []
async function output(route, content) {
  if (!route.startsWith(base) || destinations.has(route)) throw Error('Invalid or duplicate page ' + route)
  destinations.add(route)
  const directory = path.join(out, route.slice(base.length))
  await mkdir(directory, { recursive: true })
  await writeFile(path.join(directory, 'index.html'), content)
}
for (const english of [false, true])
  for (const [view, id] of pages) {
    setState({ view, id, english })
    const { title, description, canonical } = metadata()
    const address = (lang) => origin + url(view, id, lang).slice(base.length - 1)
    const route = url(view, id)
    const hidden = ['selection', 'menu', 'list'].includes(view)
    if (!hidden) sitemap.push(`<url><loc>${esc(canonical)}</loc></url>`)
    const links = ['ru', 'en']
      .map((lang) => `<link rel="alternate" hreflang="${lang}" href="${esc(address(lang === 'en'))}">`)
      .join('')
    const body = renderPage()
    if (/(?:\bundefined\b|\[object Object\])/.test(body)) throw Error('Unresolved data ' + route)
    const html = `<!doctype html>
<html lang="${language()}" data-base="${base}">
<head>
<meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<script>${bootstrap}</script>
<title>${esc(title)}</title>
<meta name="description" content="${esc(description)}">
<meta name="theme-color" content="#f8f6ed">
<meta name="yandex-verification" content="82dd14821f7c3b28">
${hidden ? '<meta name="robots" content="noindex,follow">' : ''}
<link rel="canonical" href="${esc(canonical)}">${links}
<meta property="og:type" content="website"><meta property="og:site_name" content="ArcForgeLab">
<meta property="og:url" content="${esc(canonical)}"><meta property="og:title" content="${esc(title)}">
<meta property="og:description" content="${esc(description)}">
<meta property="og:image" content="${origin}/assets/portrait.png">
<link rel="icon" href="${favicon}">
<link rel="stylesheet" href="${asset('.css')}">
<script defer src="${asset('.js')}"></script>
</head>
<body><main id="root" tabindex="-1">${body}</main></body></html>`
    await output(route, html)
    if (!english && (view === 'home' || view === 'work'))
      await output(base + (view === 'work' ? 'work/' : ''), html)
  }
await writeFile(
  out + '/404.html',
  `<!doctype html><html lang="ru"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><script>${bootstrap}</script>
<title>404 · ArcForgeLab</title><link rel="stylesheet" href="${asset('.css')}"></head><body class="paper"><main class="shell nothing"><h1>404</h1><h2>Такой страницы нет</h2><p lang="en">Page not found</p>
<a class="primary row" href="${url('home', '', false)}">На главную</a><p><a lang="en" href="${url('home', '', true)}">Home in English</a></p></main></body></html>`,
)
await writeFile(
  out + '/sitemap.xml',
  '<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n' +
    sitemap.join('\n') +
    '\n</urlset>\n',
)
await writeFile(out + '/robots.txt', 'User-agent: *\nAllow: /\nSitemap: ' + origin + '/sitemap.xml\n')
await writeFile(out + '/.nojekyll', '')
console.log(`Built ${destinations.size} HTML entry points, ${projects.length} projects. Base path: ${base}`)
