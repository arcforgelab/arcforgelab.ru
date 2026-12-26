import { test } from 'node:test'
import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'
import { runInNewContext } from 'node:vm'
import { base } from '../src/state.js'
import { career } from '../src/career.js'
import { homeOrigin, techOrigin, articleFor, socialProfiles } from '../src/domains.js'
import { demos, selected } from '../src/editions.js'

const html = (path) => readFile('dist/' + path + '/index.html', 'utf8')
const script = (markup) => markup.match(/<script>([\s\S]*?)<\/script>/)[1]

test('published profile, résumé, embedded metadata and PDFs agree on locale and employer', async () => {
  for (const lang of ['ru', 'en']) {
    const cv = career(lang)
    const file = 'assets/' + cv.file
    const pdf = await readFile('dist/' + file)
    assert.equal(pdf.subarray(0, 5).toString(), '%PDF-')
    assert.deepEqual(pdf, await readFile(file))
    for (const path of [lang, lang + '/about', lang + '/resume']) {
      const page = await html(path)
      assert.ok(page.includes(cv.position))
      assert.ok(page.includes('href="' + base + lang + '/resume/"'))
      assert.ok(page.includes('id="contact"'))
      assert.ok(page.includes('id="main"'))
      const graph = JSON.parse(page.match(/application\/ld\+json">(.*?)<\/script>/)[1])['@graph']
      const author = graph.find((v) => v['@type'] === 'Person')
      assert.equal(author.name, cv.name)
      assert.equal(author.jobTitle, cv.job)
      assert.equal(author.worksFor.name, cv.employer)
      assert.deepEqual(author.sameAs, socialProfiles)
      if (!path.endsWith('about')) assert.ok(page.includes('href="' + base + file + '" download'))
      if (!path.endsWith('resume')) continue
      const profile = graph.find((v) => v['@type'] === 'ProfilePage')
      assert.equal(profile.encoding.contentUrl, homeOrigin + '/' + file)
      assert.equal(profile.mainEntity['@id'], author['@id'])
      for (const p of [...cv.work, ...cv.projects, ...cv.events]) {
        assert.ok(page.includes('href="' + p.link + '"'), p.link)
        assert.ok(page.includes(p.text))
      }
    }
  }
})

test('the selected cases link to their own technical article and have a no-script fallback', async () => {
  for (const lang of ['ru', 'en']) {
    const home = await html(lang)
    for (const item of selected) {
      const story = home.match(
        new RegExp('<article class="feature" id="' + item.id + '">([\\s\\S]*?)</article>'),
      )[1]
      const path = lang + '/articles/' + articleFor[item.id] + '/'
      assert.ok(story.includes('href="' + techOrigin + '/' + path + '"'))
      assert.ok(story.includes('href="' + techOrigin + '/' + lang + '/work/' + item.id + '/"'))
      const detail = await readFile('dist-tech/' + lang + '/work/' + item.id + '/index.html', 'utf8')
      assert.ok(detail.includes('href="' + base + path + '"'))
      assert.match(story, /role="status"[^>]*>\s*<strong>[^<]+<\/strong>\s*<span>[^<]+<\/span>/)
      assert.equal((story.match(/<button[^>]* hidden>/g) || []).length, 2)
    }
  }
})

// Exercise the exact inline code shipped to visitors without loading the archive runtime.
function controls(page, id) {
  const part = page.slice(page.indexOf('<article class="feature" id="' + id + '">'))
  const action = {},
    reset = {},
    hint = {},
    stats = {},
    title = {}
  const status = {
    firstElementChild: title,
    lastElementChild: id === 'hoppo' ? stats : hint,
    querySelector: () => hint,
  }
  const nodes = {
    '.model-action': action,
    '.model-reset': reset,
    '[role="status"]': status,
    '.cache-demo-profile': {},
    '.cache-demo-count': {},
  }
  const parentElement = { dataset: {}, querySelector: (key) => nodes[key] }
  runInNewContext(script(part), { document: { currentScript: { parentElement } } })
  assert.equal(action.hidden, false)
  assert.equal(reset.hidden, false)
  return { action, reset, state: parentElement.dataset, title, hint }
}

test('ticket rejects a duplicate, admits after exit, and resets independently of the cache', async () => {
  for (const lang of ['ru', 'en']) {
    const page = await html(lang)
    const pass = controls(page, 'efestgame')
    const cache = controls(page, 'hoppo')
    assert.equal(pass.state.state, 'ready')
    for (const value of ['open', 'duplicate', 'exit', 'open', 'duplicate']) {
      pass.action.onclick()
      assert.equal(pass.state.state, value)
      assert.ok(pass.action.textContent && pass.title.textContent && pass.hint.textContent)
    }
    assert.equal(cache.state.reads, 1)
    pass.reset.onclick()
    assert.equal(pass.state.state, 'ready')
    for (const [profile, source, reads] of [
      [0, 'cache', 1],
      [1, 'db', 2],
      [0, 'cache', 2],
      [1, 'cache', 2],
    ]) {
      cache.action.onclick()
      assert.deepEqual(cache.state, { profile, source, reads })
      assert.ok(cache.title.textContent && cache.hint.textContent)
    }
    cache.reset.onclick()
    assert.deepEqual(cache.state, { profile: 0, source: 'db', reads: 1 })
  }
})

test('each English demo names the frame, restores the correct language and links back to its case', async () => {
  for (const [id, , , titles, , projectId] of demos) {
    const wrapper = await readFile('dist-demos/' + id + '/index.html', 'utf8')
    const project = projectId ? { href: techOrigin + '/ru/work/' + projectId + '/' } : null
    const demo = { dataset: { en: titles[1] } }
    const anchors = { iframe: demo, a: {}, span: {} }
    const document = {
      documentElement: {},
      querySelector: (key) => anchors[key],
      getElementById: () => project,
    }
    runInNewContext(script(wrapper), { document, URLSearchParams, location: { search: '?lang=en' } })
    assert.equal(document.documentElement.lang, 'en')
    assert.equal(document.title, titles[1] + ' · ArcForgeLab')
    assert.equal(demo.title, titles[1])
    assert.equal(anchors.a.href, base + 'en/')
    if (projectId) {
      assert.ok(wrapper.includes(techOrigin + '/ru/work/' + projectId + '/'))
      assert.equal(project.href, techOrigin + '/en/work/' + projectId + '/')
    }
  }
})
