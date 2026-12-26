import test from 'node:test'
import assert from 'node:assert/strict'
import { readFile, readdir, stat } from 'node:fs/promises'
import { runInNewContext } from 'node:vm'
import { pages, url, base } from '../src/state.js'
import { techOrigin, homeOrigin, demoOrigin, contact, demoFor } from '../src/domains.js'
import { demos, stories, selected } from '../src/editions.js'

const roots = new Map([
  [homeOrigin, 'dist'],
  [techOrigin, 'dist-tech'],
  [demoOrigin, 'dist-demos'],
])
const file = (origin, route) => roots.get(origin) + route + (route.endsWith('/') ? 'index.html' : '')
const load = (origin, route) => readFile(file(origin, route), 'utf8')
test('home stays small, highlights exactly two projects and has no archive runtime', async () => {
  for (const lang of ['ru', 'en']) {
    const home = await load(homeOrigin, '/' + lang + '/')
    assert.equal((home.match(/class="feature"/g) || []).length, 2)
    assert.equal(selected.length, 2)
    for (const p of selected) {
      assert.ok(home.includes(techOrigin + '/' + lang + '/work/' + p.id + '/'))
      assert.ok(home.includes(demoOrigin + '/' + demoFor[p.id] + '/'))
    }
    assert.ok(home.includes('mailto:' + contact))
    assert.ok(home.includes('href="' + base + lang + '/about/"'))
    assert.doesNotMatch(
      home,
      /arcforgelab\.tech\/..\/work\/graph|<script[^>]+src=|id="facets"|data-save=|data-note|chart-inline/,
    )
    assert.equal((home.match(/<h1>/g) || []).length, 1)
    assert.ok(home.includes('rel="canonical" href="' + homeOrigin + '/' + lang + '/"'))
    assert.ok(home.length < 75000)
  }
})
test('each edition serves the fonts and illustrations referenced by its stylesheets', async () => {
  for (const dir of roots.values()) {
    const assets = dir + '/assets/'
    const styles = (await readdir(assets)).filter((name) => name.endsWith('.css'))
    assert.ok(styles.length)
    for (const sheet of styles) {
      const css = await readFile(assets + sheet, 'utf8')
      const urls = Array.from(css.matchAll(/url\(["']?([^)"']+)["']?\)/g), (m) => m[1])
      for (const name of ['Cloick', 'Sabir', 'rest', sheet.startsWith('showcase-') ? 'ice' : 'circuit-dark'])
        assert.ok(
          urls.some((url) => url.includes(name + '-')),
          sheet + ' → ' + name,
        )
      for (const url of urls) {
        if (url.startsWith('data:') || url.startsWith('#')) continue
        assert.ok((await stat(assets + url)).size, dir + ' → ' + url)
      }
    }
  }
})
test('old project and interactive links move with query strings and fragments', async () => {
  for (const en of [false, true])
    for (const [view, id] of pages) {
      const path = '/' + url(view, id, en).slice(base.length)
      const markup = await load(homeOrigin, path)
      const target = techOrigin + path
      assert.ok(markup.includes('content="0;url=' + target + '"'), path)
      assert.ok(markup.includes('rel="canonical" href="' + target + '"'))
      let next
      runInNewContext(markup.match(/<script>(.*?)<\/script>/)[1], {
        location: {
          search: '?node=t-React&q=1',
          hash: '#example',
          replace: (to) => {
            next = to
          },
        },
      })
      assert.equal(next, target + '?node=t-React&q=1#example')
      assert.ok((await stat(file(techOrigin, path))).isFile())
    }
})
test('all sitemap URLs have matching canonicals, local resources and language alternates', async () => {
  const unique = new Set()
  for (const [domain, dir] of roots) {
    const paths = Array.from((await load(domain, '/sitemap.xml')).matchAll(/<loc>(.*?)<\/loc>/g), (m) => m[1])
    assert.equal(
      paths.length,
      domain === techOrigin ? 2 * (pages.length - 3 + 1 + stories.length) : domain === homeOrigin ? 6 : 2,
    )
    assert.ok((await load(domain, '/robots.txt')).includes('Sitemap: ' + domain + '/sitemap.xml'))
    for (const address of paths) {
      assert.ok(!unique.has(address))
      unique.add(address)
      const u = new URL(address)
      assert.equal(u.origin, domain)
      const html = await load(domain, u.pathname)
      assert.ok(html.includes('rel="canonical" href="' + address + '"'))
      assert.doesNotMatch(html, /noindex|\[object Object\]|href="undefined/)
      assert.ok(html.includes('og:url" content="' + address + '"'))
      assert.equal((html.match(/hreflang="(?:en|ru)" href=/g) || []).length, 2)
      assert.equal((html.match(/<h1[> ]/g) || []).length, 1, address)
      const og = new URL(html.match(/property="og:image" content="([^"]+)"/)[1])
      assert.equal(og.origin, domain)
      assert.ok((await stat(file(domain, og.pathname))).size > 1000)
      for (const [, value] of html.matchAll(/(?:href|src)="([^"]+)"/g)) {
        if (!/^\/|^https:\/\/arcforgelab\./.test(value)) continue
        let dest = new URL(value, domain)
        if (!roots.has(dest.origin)) continue
        const pathname = value.startsWith('/') ? '/' + dest.pathname.slice(base.length) : dest.pathname
        assert.ok((await stat(file(dest.origin, pathname))).isFile(), address + ' → ' + value)
      }
    }
  }
})
test('demo sites use only sample data and local assets', async () => {
  assert.equal(demos.length, 11)
  for (const [slug] of demos) {
    const w = await load(demoOrigin, '/' + slug + '/')
    const demo = await load(demoOrigin, '/' + slug + '/app.html')
    assert.match(w, /src="app.html"/)
    assert.match(w, /noindex/)
    assert.match(demo, /noindex/)
    assert.match(demo, /default-src 'none'/)
    assert.doesNotMatch(
      demo,
      /fetch\(|sendBeacon\(|XMLHttpRequest|new WebSocket|<script [^>]*src=|\/home\/arcforgelab|https?:\/\/[^\s'"]+\.ru\//i,
      slug,
    )
  }
})
test('the demo return link keeps the chosen language', async () => {
  for (const project of selected) {
    for (const [site, path] of [
      [homeOrigin, '/en/'],
      [techOrigin, '/en/work/' + project.id + '/'],
    ]) {
      const entry = await load(site, path)
      assert.ok(entry.includes(demoOrigin + '/' + demoFor[project.id] + '/?lang=en'), path)
    }
  }
})
