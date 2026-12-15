import { build } from 'esbuild'
import { cp, mkdir, readFile, rm, writeFile } from 'node:fs/promises'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { makeCard } from './cards.mjs'
import { renderPage } from './src/pages.js'
import { pages, base, url, esc, setState, metadata, language, projects, byId } from './src/state.js'
import { seo, headMarkup } from './src/seo.js'
import { homeOrigin, techOrigin, demoOrigin, telegram } from './src/domains.js'
import { showcase } from './src/showcase.js'
import { stories, demos } from './src/editions.js'

process.chdir(fileURLToPath(new URL('.', import.meta.url)))
const editions = new Map([
  [homeOrigin, 'dist'],
  [techOrigin, 'dist-tech'],
  [demoOrigin, 'dist-demos'],
])
const sitemap = new Map()
const files = new Set()
for (const [origin, dir] of editions) {
  sitemap.set(origin, new Set())
  await rm(dir, { recursive: true, force: true })
  await mkdir(dir + '/assets', { recursive: true })
  for (const f of ['NOTICE.txt', 'Apache.txt', 'OFL.txt']) await cp('assets/' + f, dir + '/assets/' + f)
}
await cp('assets/portrait.png', 'dist/assets/portrait.png')
const favicon =
  'data:image/svg+xml;base64,' +
  Buffer.from(
    (await readFile('assets/shark.svg', 'utf8')).replace('fill="white"', 'fill="#fc775a"'),
  ).toString('base64')
const bootstrap = await readFile('redirect.js', 'utf8')
const result = await build({
  entryPoints: ['src/browser.js', 'src/site.css', 'src/showcase.css'],
  bundle: true,
  format: 'iife',
  platform: 'browser',
  minify: true,
  target: 'es2022',
  write: false,
  outdir: 'assets',
  entryNames: '[name]-[hash]',
  assetNames: '[name]-[hash]',
  loader: { '.woff': 'file', '.woff2': 'file', '.svg': 'file' },
})
const names = {}
for (const f of result.outputFiles) {
  const filename = path.basename(f.path)
  const name = filename.split('-')[0]
  names[name] = base + 'assets/' + filename
  for (const [origin, dir] of editions) {
    if (['site', 'browser'].includes(name) && origin !== techOrigin) continue
    await writeFile(dir + '/assets/' + filename, f.contents)
  }
}
async function output(origin, route, content) {
  const dir = editions.get(origin)
  if (!dir || !route.startsWith(base) || route.includes('..') || files.has(dir + route))
    throw Error('Invalid or duplicate page ' + route)
  files.add(dir + route)
  const folder = path.join(dir, route.slice(base.length))
  await mkdir(folder, { recursive: true })
  await writeFile(folder + '/index.html', content)
}
const action = (dest) => `location.replace(${JSON.stringify(dest)}+location.search+location.hash)`
async function moved(origin, route, dest) {
  // Static hosting cannot express cross-host redirects for individual paths.
  // Besides the URL-preserving script, supply a zero-delay fallback and a real link.
  const text = route.startsWith(base + 'en/') ? 'Page moved' : 'Страница переехала'
  await output(
    origin,
    route,
    `<!doctype html><html lang="${route.startsWith(base + 'en/') ? 'en' : 'ru'}"><head>
<meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>${text} · ArcForgeLab</title><link rel="canonical" href="${esc(dest)}">
<script>${action(dest)}</script><meta http-equiv="refresh" content="0;url=${esc(dest)}">
</head><body><a href="${esc(dest)}">${text} → ${esc(dest)}</a></body></html>`,
  )
}
function simpleSeo(kind, item) {
  const { title, description, canonical, origin, name, label, project } = item
  const lang = language(),
    file = lang + '-' + kind + (project ? '-' + project : '') + '-v3.png'
  const img = origin + '/assets/social/' + file
  const type = {
    home: 'WebPage',
    about: 'ProfilePage',
    article: 'Article',
    articles: 'CollectionPage',
    demos: 'CollectionPage',
  }[kind]
  const person = {
    '@type': 'Person',
    '@id': homeOrigin + '/#ilya',
    name,
    url: homeOrigin + '/' + lang + '/about/',
    sameAs: ['https://github.com/arcforgelab', telegram],
  }
  const site = { '@type': 'WebSite', '@id': origin + '/#site', url: origin + '/', name: 'ArcForgeLab' }
  const page = {
    '@type': type,
    url: canonical,
    name: title,
    description,
    image: img,
    author: { '@id': person['@id'] },
    isPartOf: { '@id': site['@id'] },
    inLanguage: lang,
  }
  if (kind === 'about') page.mainEntity = page.author
  if (kind === 'article') page.headline = title
  const tags = {
    description,
    robots: 'max-image-preview:large',
    'og:type': kind === 'article' ? 'article' : 'website',
    'og:site_name': 'ArcForgeLab',
    'og:url': canonical,
    'og:title': title,
    'og:description': description,
    'og:image': img,
    'og:image:alt': label,
    'og:image:width': '1200',
    'og:image:height': '630',
    'og:image:type': 'image/png',
    'og:locale': lang === 'en' ? 'en_US' : 'ru_RU',
    'og:locale:alternate': lang === 'en' ? 'ru_RU' : 'en_US',
    'twitter:card': 'summary_large_image',
    'twitter:title': title,
    'twitter:description': description,
    'twitter:image': img,
    'twitter:image:alt': label,
  }
  return {
    tags,
    graph: JSON.stringify({ '@context': 'https://schema.org', '@graph': [site, person, page] }).replaceAll(
      '<',
      '\\u003c',
    ),
    label,
    file,
    project: byId(project),
  }
}
async function emit({ origin, title, canonical, body, data, archive = false }) {
  const route = base + new URL(canonical).pathname.slice(1)
  if (!data.hidden) sitemap.get(origin).add(canonical)
  const links = ['ru', 'en']
    .map(
      (lang) =>
        `<link rel="alternate" hreflang="${lang}" href="${esc(canonical.replace(/\/(en|ru)\//, '/' + lang + '/'))}">`,
    )
    .join('')
  await makeCard(data, editions.get(origin))
  if (/(?:\bundefined\b|\[object Object\])/.test(body)) throw Error('Unresolved data ' + route)
  const html = `<!doctype html>
<html lang="${language()}" data-base="${base}">
<head>
<meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
${origin === homeOrigin ? `<script>${bootstrap}</script><meta name="yandex-verification" content="82dd14821f7c3b28">` : ''}
<title>${esc(title)}</title>
${headMarkup(data)}
<meta name="theme-color" content="#f8f6ed">
<link rel="canonical" href="${esc(canonical)}">${links}
<link rel="icon" href="${favicon}">
<link rel="stylesheet" href="${archive ? names.site : names.showcase}">
${archive ? `<script defer src="${names.browser}"></script>` : ''}
</head><body>${archive ? `<main id="root" tabindex="-1">${body}</main>` : body}</body></html>`
  await output(origin, route, html)
  if (route === base + 'ru/' && origin !== techOrigin) await output(origin, base, html)
}
for (const english of [false, true]) {
  const lang = english ? 'en' : 'ru'
  for (const [view, id] of pages) {
    setState({ view, id, english })
    const meta = metadata()
    await emit({ ...meta, origin: techOrigin, body: renderPage(), data: seo(), archive: true })
    await moved(homeOrigin, url(view, id), meta.canonical)
  }
  for (const [kind, id] of [
    ['home'],
    ['about'],
    ['articles'],
    ['demos'],
    ...stories.map((s) => ['article', s.slug]),
  ]) {
    setState({ view: kind, id: id || '', english })
    const item = showcase(kind, lang, id)
    await emit({
      ...item,
      title: item.title + ' | ArcForgeLab',
      body: item.content,
      data: simpleSeo(kind, item),
    })
  }
  await moved(techOrigin, base + lang + '/', techOrigin + '/' + lang + '/work/')
  await moved(techOrigin, base + lang + '/about/', homeOrigin + '/' + lang + '/about/')
}
await moved(techOrigin, base, techOrigin + '/ru/work/')
for (const o of [homeOrigin, techOrigin]) await moved(o, base + 'work/', techOrigin + '/ru/work/')
await moved(homeOrigin, base + 'projects/', techOrigin + '/ru/work/')
for (const [id, folder, , titles] of demos) {
  const dir = 'dist-demos/' + id
  await mkdir(dir, { recursive: true })
  // Allow-list only public, self-contained files. Never copy a client project.
  await cp('demos/' + folder + '/preview.png', dir + '/preview.png')
  if (id === 'media')
    for (const i of [0, 1, 2])
      for (const ext of ['jpg', 'webm']) await cp('demos/media/' + i + '.' + ext, dir + '/' + i + '.' + ext)
  const page = await readFile('demos/' + folder + '/index.html', 'utf8')
  const policy = `<meta name="robots" content="noindex,follow"><meta name="referrer" content="no-referrer"><meta http-equiv="Content-Security-Policy" content="default-src 'none'; script-src 'unsafe-inline'; style-src 'unsafe-inline'; font-src data:; img-src 'self' data: blob:; media-src 'self' blob:; base-uri 'none'; form-action 'none'">`
  await writeFile(
    dir + '/app.html',
    page.replace(/<meta charset="utf-8"\s*\/?>/i, (tag) => tag + policy),
  )
  await output(
    demoOrigin,
    base + id + '/',
    `<!doctype html><html lang="ru"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<meta name="robots" content="noindex,follow"><title>${esc(titles[0])} · ArcForgeLab</title><link rel="icon" href="${favicon}">
<style>*{box-sizing:border-box}body{margin:0;display:grid;grid-template-rows:44px 1fr;height:100vh;height:100dvh;color:#fbfaf4;background:#062749;font:15px Arial,sans-serif}nav{display:flex;align-items:center;justify-content:space-between;padding:0 4vw}a{color:#fff;text-decoration:none;padding:10px 0}a:hover{text-decoration:underline}iframe{display:block;width:100%;height:100%;border:0;background:#fff}span{font-size:13px;color:#a6e3db}</style>
<nav><a href="${base}ru/">← Все демо</a><span>Тестовые данные</span></nav>
<iframe title="${esc(titles[0])}" src="app.html" referrerpolicy="no-referrer"></iframe>
<script>if(new URLSearchParams(location.search).get('lang')==='en'){document.documentElement.lang='en';document.querySelector('a').href='${base}en/';document.querySelector('a').textContent='← All demos';document.querySelector('span').textContent='Sample data · Russian UI'}</script></html>`,
  )
}
for (const [alias, id] of Object.entries({ crm: 'board', monitor: 'monitoring', tickets: 'telegram' }))
  await moved(demoOrigin, base + alias + '/', demoOrigin + '/' + id + '/')
for (const [origin, dir] of editions) {
  const paths = [...sitemap.get(origin)].map((u) => `<url><loc>${esc(u)}</loc></url>`)
  await writeFile(
    dir + '/sitemap.xml',
    '<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n' +
      paths.join('\n') +
      '\n</urlset>\n',
  )
  await writeFile(dir + '/robots.txt', 'User-agent: *\nAllow: /\nSitemap: ' + origin + '/sitemap.xml\n')
  await writeFile(dir + '/.nojekyll', '')
  await writeFile(
    dir + '/404.html',
    `<!doctype html><html lang="ru"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="robots" content="noindex"><title>404 · ArcForgeLab</title><link rel="stylesheet" href="${names.showcase}"><main class="reading wrap"><h1>404</h1><p>Такой страницы нет.</p><a class="pill" href="${base}">ArcForgeLab</a></main></html>`,
  )
  console.log(origin, dir, paths.length + ' indexable pages')
}
console.log(projects.length + ' projects, ' + stories.length + ' articles, ' + demos.length + ' demos')

// Keep old public paths live only during the certificate transition.
await (await import('./bridge.mjs')).publishBridge()
