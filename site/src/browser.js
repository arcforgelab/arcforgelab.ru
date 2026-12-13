import {
  arg,
  base,
  byId,
  catalogue,
  en,
  frame,
  language,
  lookup,
  metadata,
  origin,
  params,
  saved,
  setState,
  shortlist,
  tr,
  url,
} from './state.js'
import { art, bookmark } from './ui.js'
import { renderPage } from './pages.js'
import { initArchive } from './archive.js'
import { ocean } from './ocean.js'
import { mountExperiment } from './experiments.js'

const root = document.querySelector('#root')
const shortlistKey = 'afl:shortlist'
function read(key) {
  try {
    return localStorage.getItem(key)
  } catch {
    return null
  }
}
function persist(key, value) {
  try {
    localStorage.setItem(key, value)
  } catch {
    /* Private browsing can block storage. */
  }
}
try {
  const list = JSON.parse(read(shortlistKey))
  if (Array.isArray(list)) for (const id of list) if (byId(id)) saved.add(id)
} catch {
  /* Ignore corrupted preferences. */
}

function adjustArt() {
  const el = root.querySelector('.mobileArt svg')
  if (!el) return
  el.setAttribute('viewBox', innerWidth >= 540 ? '220 0 1220 900' : '632 25 808 844')
  el.setAttribute('preserveAspectRatio', innerWidth >= 540 ? 'xMaxYMax slice' : 'xMidYMid meet')
}
function remember() {
  history.replaceState({ ...history.state, scroll: window.scrollY }, '')
}
function updateHead() {
  const { title, description, canonical } = metadata()
  document.documentElement.lang = language()
  document.title = title
  const robots = document.querySelector('meta[name=robots]')
  if (['menu', 'selection', 'list'].includes(frame)) {
    const tag = robots || document.createElement('meta')
    tag.name = 'robots'
    tag.content = 'noindex,follow'
    if (!robots) document.head.appendChild(tag)
  } else robots?.remove()
  document.querySelector('link[rel=canonical]').href = canonical
  for (const [selector, content] of [
    ['name="description"', description],
    ['property="og:description"', description],
    ['property="og:title"', title],
    ['property="og:url"', canonical],
  ]) {
    document.querySelector('meta[' + selector + ']').content = content
  }
  document.querySelectorAll('link[hreflang]').forEach((l) => {
    l.href = origin + url(frame, frame === 'graph' ? '' : arg, l.hreflang === 'en').slice(base.length - 1)
  })
}
function mount({ first = false, replace = false, scroll = 0 } = {}) {
  const route = lookup(location.pathname)
  if (!route) {
    // A catch-all host must not trigger a reload loop on unknown paths.
    root.innerHTML = '<div class="shell nothing"><h1>404</h1><a href="' + base + '">ArcForgeLab</a></div>'
    return
  }
  ocean.detach()
  setState(route, location.search)
  // Keep pre-rendered pages when the request needs no browser-specific state.
  if (!first || replace || params.size || saved.size || frame === 'selection' || frame === 'project')
    root.innerHTML = renderPage()
  updateHead()
  if (frame === 'home') adjustArt()
  if (frame === 'experiment') mountExperiment(root.querySelector('#exp'), arg, language())
  if (frame === 'graph') ocean.mount()
  if (frame === 'work' || frame === 'list') initArchive()
  const back = root.querySelector('[data-back]')
  if (back && history.state?.from) {
    const href = new URL(history.state.from, location.href)
    const source = lookup(href.pathname)
    if (
      href.origin === location.origin &&
      source &&
      ['graph', 'list', 'work', 'selection'].includes(source.view)
    ) {
      back.href = href.href
      if (source.view === 'graph') back.lastChild.textContent = tr('К связям', 'Back to connections')
      if (source.view === 'selection') back.lastChild.textContent = tr('К подборке', 'Back to shortlist')
    }
  }
  if (!first) {
    root.focus({ preventScroll: true })
    window.scrollTo({ top: scroll, behavior: 'instant' })
  }
}
async function share() {
  const address =
    location.origin +
    url('selection', '', en, {
      ids: shortlist()
        .map((p) => p.id)
        .join(','),
    })
  const out = root.querySelector('#copy-status')
  try {
    await navigator.clipboard.writeText(address)
    out.textContent = tr('Ссылка скопирована', 'Link copied')
  } catch {
    const input = document.createElement('input')
    input.value = address
    input.readOnly = true
    out.replaceChildren(document.createTextNode(tr('Скопируйте ссылку ', 'Copy this link ')), input)
    input.select()
  }
}
function toggleSave(button) {
  const id = button.dataset.save
  if (!byId(id)) return
  if (saved.has(id)) saved.delete(id)
  else saved.add(id)
  persist(shortlistKey, JSON.stringify([...saved]))
  if (frame === 'selection') {
    mount({ scroll: scrollY })
    return
  }
  const count = root.querySelector('.collect em')
  if (count) count.textContent = String(saved.size)
  const focus = document.activeElement === button
  button.outerHTML = bookmark(byId(id))
  if (focus) root.querySelector('[data-save="' + id + '"]').focus({ preventScroll: true })
}
window.addEventListener('click', (event) => {
  if (
    event.defaultPrevented ||
    event.button !== 0 ||
    event.altKey ||
    event.metaKey ||
    event.ctrlKey ||
    event.shiftKey
  )
    return
  const btn = event.target.closest('button')
  if (btn?.hasAttribute('data-note')) {
    const entry = root.querySelector('.duck'),
      note = root.querySelector('.note')
    note.hidden = !note.hidden
    entry.setAttribute('aria-expanded', String(!note.hidden))
    ;(note.hidden ? entry : note.querySelector('button')).focus({ preventScroll: true })
    return
  }
  if (btn?.hasAttribute('data-save')) {
    toggleSave(btn)
    return
  }
  if (btn?.hasAttribute('data-share')) {
    share()
    return
  }
  if (btn?.hasAttribute('data-xray')) {
    const on = btn.getAttribute('aria-pressed') !== 'true'
    btn.setAttribute('aria-pressed', String(on))
    btn.classList.toggle('on', on)
    root.querySelector('[data-cover]').innerHTML = art(byId(arg), on)
    return
  }
  const a = event.target.closest('a[href]')
  if (!a || a.target || a.hasAttribute('download')) return
  const dest = new URL(a.href)
  const next = lookup(dest.pathname)
  if (!next || dest.origin !== location.origin) return
  event.preventDefault()
  if (a.hasAttribute('data-back') && history.state?.from && history.length > 1) {
    // When the user switched languages on the project page, restore the
    // previous catalogue entry in the new language, with its exact scroll.
    returnPath = history.state.from
    history.back()
    return
  }
  const switchLanguage = !!a.closest('.lang')
  if (switchLanguage) persist('arcforgelab:lang', next.english ? 'en' : 'ru')
  const scroll = switchLanguage ? scrollY : 0
  const state = { scroll }
  if (next.view === 'project' && (catalogue() || frame === 'selection'))
    state.from = location.pathname + location.search
  if (switchLanguage && history.state?.from) {
    const ref = new URL(history.state.from, location.href)
    state.from = ref.pathname.replace('/' + language() + '/', next.english ? '/en/' : '/ru/') + ref.search
  }
  const target = dest.pathname + dest.search + dest.hash
  remember()
  if (switchLanguage || target === location.pathname + location.search)
    history.replaceState(state, '', target)
  else history.pushState(state, '', target)
  mount({ scroll })
})
if ('scrollRestoration' in history) history.scrollRestoration = 'manual'
let returnPath = ''
window.addEventListener('popstate', () => {
  if (returnPath) {
    const target = new URL(returnPath, location.href)
    if (target.origin === location.origin && lookup(target.pathname))
      history.replaceState(history.state, '', target.pathname + target.search)
    returnPath = ''
  }
  mount({ scroll: history.state?.scroll || 0 })
})
window.addEventListener('resize', adjustArt)
window.addEventListener('pagehide', remember)
window.addEventListener('keydown', (e) => {
  if (
    e.ctrlKey ||
    e.altKey ||
    e.metaKey ||
    e.target.closest('input,textarea,select,[contenteditable="true"]')
  )
    return
  if (e.key === '/' && root.querySelector('#lookup')) {
    e.preventDefault()
    root.querySelector('#lookup').focus()
  }
  if (e.code === 'KeyX') root.querySelector('[data-xray],[data-layers]')?.click()
  if (e.key === 'Escape') root.querySelector('.note:not([hidden]) button')?.click()
  if (e.key === 'Escape' && frame === 'menu') root.querySelector('.brand')?.click()
})
let alias = location.pathname.slice(base.length).replace(/(?:index\.html|\/)$/, '')
const legacy = alias === '' || alias === 'work' || alias === 'work/'
if (legacy) {
  const lang = read('arcforgelab:lang') || (navigator.language?.toLowerCase().startsWith('ru') ? 'ru' : 'en')
  history.replaceState(
    {},
    '',
    url(alias ? 'work' : 'home', '', lang === 'en', location.search) + location.hash,
  )
} else if (location.pathname.endsWith('/index.html')) {
  history.replaceState({}, '', location.pathname.slice(0, -10) + location.search + location.hash)
}
mount({ first: true, replace: legacy })
