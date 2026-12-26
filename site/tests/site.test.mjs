import { createHash } from 'node:crypto'
import test from 'node:test'
import assert from 'node:assert/strict'
import { readFile, readdir, stat } from 'node:fs/promises'
import { runInNewContext } from 'node:vm'
import {
  base,
  projects,
  experiments,
  pages,
  url,
  lookup,
  setState,
  shortlist,
  metadata,
} from '../src/state.js'
import { articleFor } from '../src/domains.js'
import { getFilters, writeFilters, matching } from '../src/filter.js'
import { renderPage } from '../src/pages.js'
import { cover } from '../src/covers.js'
const read = (f) => readFile(new URL('../dist-tech/' + f, import.meta.url), 'utf8')
const approved =
  'graia ritvela efestgame hoppo chuluu looca uzorutum oneself core geekfest skintime drivee epc monument amga volleyball smartom monitoring proxmox cloud platform gitops gefest status cerber selfhost anti-magick presentation console bbteam nft formflow cerberai'.split(
    ' ',
  )
test('catalogue and graph use exactly the approved set of bilingual records', () => {
  assert.deepEqual(
    projects.map((p) => p.id),
    approved,
  )
  for (const p of projects) {
    for (const field of ['title', 'summary', 'problem', 'role', 'decision', 'result', 'next']) {
      assert.equal(p[field].length, 2, p.id + ' ' + field)
      assert.ok(
        p[field].every((s) => typeof s === 'string' && s.trim()),
        p.id + ' ' + field,
      )
    }
    assert.ok(p.tech.length)
    assert.equal(p.tech.length, new Set(p.tech).size)
    assert.ok(p.departments.every((i) => i > 0 && i < 8))
    for (const layer of [true, false]) {
      const svg = cover(p, layer)
      assert.match(svg, /^<svg/)
      assert.doesNotMatch(svg, /NaN|undefined|<script/)
    }
  }
  assert.ok(experiments.every((id) => approved.includes(id)))
})
test('direct views in both languages have static content, canonicals and valid local references', async () => {
  const found = new Set()
  const ids = new Set()
  for (const english of [false, true])
    for (const [view, id] of pages) {
      const route = url(view, id, english)
      const info = { english, view, id }
      assert.deepEqual(lookup(route), info)
      assert.ok(!found.has(route))
      found.add(route)
      setState(info)
      const rendered = renderPage()
      const html = await read(route.slice(base.length) + 'index.html')
      assert.ok(html.includes(rendered), route)
      assert.ok(html.includes('lang="' + (english ? 'en' : 'ru') + '"'))
      assert.ok(html.includes('rel="canonical" href="' + metadata().canonical + '"'))
      assert.match(metadata().canonical, /^https:\/\/arcforgelab\.tech\/(ru|en)\//)
      assert.doesNotMatch(html, /\[object Object\]|undefined|NaN|href="#\//)
      assert.ok(html.includes('<h1>') || view === 'menu')
      for (const [, value] of html.matchAll(/(?:href|src)="([^"]+)"/g)) {
        if (!value.startsWith('/')) continue
        const dest = new URL(value, 'https://arcforgelab.ru')
        assert.ok(dest.pathname.startsWith(base), route + ' → ' + dest.pathname)
        if (dest.pathname.startsWith(base + 'assets/')) {
          ids.add(dest.pathname)
          continue
        }
        assert.ok(
          lookup(dest.pathname) ||
            ['', ...Object.values(articleFor).map((slug) => slug + '/')].some(
              (slug) => dest.pathname === base + (english ? 'en' : 'ru') + '/articles/' + slug,
            ),
          route + ' → ' + dest.pathname,
        )
      }
    }
  for (const asset of ids) assert.ok((await stat('dist-tech/' + asset.slice(base.length))).size > 0)
  for (const lang of ['ru', 'en']) {
    const folders = await readdir('dist-tech/' + lang + '/work')
    assert.deepEqual(folders.sort(), [...approved, 'index.html', 'selection', 'list', 'graph'].sort())
  }
  assert.ok((await read('work/index.html')).includes('https://arcforgelab.tech/ru/work/'))
  assert.ok((await read('sitemap.xml')).includes('https://arcforgelab.tech/en/work/graia/'))
})
test('multilingual search, aliases, typos and facet combinations', () => {
  const matches = (s) => matching(getFilters(new URLSearchParams(s))).map((p) => p.id)
  for (const [q, expected] of [
    ['offline', ['chuluu', 'core', 'ritvela']],
    ['совместное редактирование', ['graia']],
    ['видеостриминг', ['hoppo']],
    ['qr регистрация', ['efestgame', 'geekfest']],
    ['платежи', ['uzorutum', 'cerber']],
    ['PostgreSGL', ['ritvela', 'graia']],
    ['k8s', ['gitops', 'hoppo']],
    ['игры', ['anti-magick', 'nft']],
    ['RUST', ['presentation']],
  ])
    assert.ok(
      expected.every((id) => matches({ q }).includes(id)),
      q,
    )
  const filter = getFilters(new URLSearchParams('tags=backend,postgresql'))
  assert.ok(filter.filter.length === 2)
  assert.deepEqual(
    matching(filter),
    projects.filter((p) => p.directions.includes('Backend') && p.tech.includes('PostgreSQL')),
  )
  const many = getFilters(new URLSearchParams({ tech: 'Rust,Java', dept: '7' }))
  assert.deepEqual(
    matching(many).map((p) => p.id),
    ['anti-magick', 'presentation'],
  )
  assert.deepEqual(getFilters(writeFilters(many)), many)
  assert.deepEqual(matches({ q: '<b>random-no-result</b>' }), [])
})
test('shortlist accepts only existing keys and keeps their order', () => {
  setState({ english: false, view: 'selection', id: '' }, '?ids=ritvela,extra,graia,ritvela')
  assert.deepEqual(
    shortlist().map((p) => p.id),
    ['ritvela', 'graia'],
  )
})
test('redirect preserves path, encoded query and fragment, independent of site content', async () => {
  const js = await readFile(new URL('../redirect.js', import.meta.url), 'utf8')
  for (const hostname of [
    'arcforgelab.com',
    'www.arcforgelab.com',
    'www.arcforgelab.ru',
    'arcforgelab.ru',
    'localhost',
    'arcforgelab.github.io',
  ]) {
    let target
    const path = '/ru/work/graph/',
      query = '?node=t-React&q=%D0%9F&x=3',
      hash = '#section'
    runInNewContext(js, {
      location: {
        hostname,
        pathname: path,
        search: query,
        hash,
        replace: (to) => {
          target = to
        },
      },
    })
    if (hostname === 'arcforgelab.com' || hostname.startsWith('www.'))
      assert.equal(target, 'https://arcforgelab.ru' + path + query + hash)
    else assert.equal(target, undefined)
  }
})

test('every localized route has distinct social metadata and a rendered card', async () => {
  const images = new Set(),
    descriptions = new Set()
  const contents = new Set()
  for (const english of [false, true]) {
    for (const [view, id] of pages) {
      const route = url(view, id, english)
      const html = await read(route.slice(base.length) + 'index.html')
      const meta = (key) => html.match(new RegExp(`(?:property|name)="${key}" content="([^"]+)"`))?.[1]
      const image = meta('og:image')
      assert.equal(meta('twitter:image'), image)
      assert.equal(meta('twitter:card'), 'summary_large_image')
      assert.equal(meta('og:description'), meta('description'))
      assert.ok(!descriptions.has(meta('description')), route)
      descriptions.add(meta('description'))
      assert.ok(!images.has(image), route)
      images.add(image)
      const png = await readFile('dist-tech' + new URL(image).pathname)
      const digest = createHash('sha256').update(png).digest('hex')
      assert.ok(!contents.has(digest), route)
      contents.add(digest)
      assert.equal(png.readUInt32BE(16), 1200)
      assert.equal(png.readUInt32BE(20), 630)
      const data = JSON.parse(html.match(/<script type="application\/ld\+json">(.*?)<\/script>/)[1])
      const page = data['@graph'].find((item) => item.image)
      assert.equal(page.url, meta('og:url'))
      assert.equal(page.image, image)
      assert.equal(page['@type'] === 'Article', view === 'project')
      assert.equal(meta('robots').includes('noindex'), ['menu', 'list', 'selection'].includes(view))
    }
  }
})
