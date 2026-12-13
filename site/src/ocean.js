import { params, projects, tt, tr, arg, url, updateQuery } from './state.js'
import { intro, tabs, filterData, viewLinks, ico } from './ui.js'
import { getFilters, writeFilters, matching } from './filter.js'
import { reefScene } from './reef.js'
// A bipartite graph. Only technology names actually listed on a project make edges.
export const ocean = (() => {
  const esc = (s) =>
    String(s)
      .replaceAll('&', '&amp;')
      .replaceAll('<', '&lt;')
      .replaceAll('>', '&gt;')
      .replaceAll('"', '&quot;')
  const clamp = (value, min, max) => Math.min(max, Math.max(min, value))
  const TAU = Math.PI * 2
  const fish =
    '<svg aria-hidden="true" viewBox="0 0 48 32"><path fill="#fc775a" d="M14 16Q4 6 1 8L3 16 1 25Q6 25 14 16"/><path fill="#ff8767" d="M10 16Q21 -1 36 8Q43 11 47 16Q42 23 34 25Q21 32 10 16Z"/><path fill="#ffc496" d="M13 19Q28 25 46 17Q29 36 13 19Z"/><path fill="#e85d49" d="M25 15Q20 17 19 22L29 17ZM18 10Q17 7 21 3L31 6Z"/><circle cx="37" cy="14" r="2.25" fill="#052343"/></svg>'
  const pearl =
    '<svg aria-hidden="true" viewBox="0 0 36 36"><circle cx="18" cy="18" r="15.5" fill="#1d8b9e" stroke="#9cf9e4" stroke-width="2.3"/><path fill="#63dacc" d="M5 14A13.6 13.6 0 0 1 31 14Q17 9 5 20Z"/><path d="M8 13q2-5 8-5" fill="none" stroke="#f7ffeb" stroke-width="3" stroke-linecap="round"/><path d="M12 28Q24 33 29 19" fill="none" stroke="#5ed6d3" stroke-width="2.5" stroke-linecap="round"/></svg>'
  const btn = (action, name, pic, label = '') =>
    `<button type="button" data-action="${action}" title="${name}" aria-label="${name}">${ico(pic)}${label}</button>`
  const showFish = () => tr('Проекты', 'Projects')
  const showTech = () => tr('Технологии', 'Technologies')
  const data = {
    selection: null,
    tab: 'p',
    filter: [],
    query: '',
    places: new Map(),
    camera: null,
    scope: '',
  }
  let destroy = () => {}
  // Keep route keys independent of locale. Names containing spaces, dots or
  // plus signs are losslessly encoded, without using user input as markup.
  const tag = (key) =>
    !key
      ? ''
      : key.startsWith('p:')
        ? 'p-' + key.slice(2)
        : /^[A-Za-z0-9-]+$/.test(key.slice(2))
          ? 't-' + key.slice(2)
          : 'u-' +
            Array.from(key.slice(2))
              .map((c) => c.codePointAt(0).toString(16))
              .join('-')
  const routeKey = (code) => {
    if (!code) return null
    const p = projects.find((p) => tag('p:' + p.id) === code || p.id === code)
    if (p) return 'p:' + p.id
    const tech = projects.flatMap((p) => p.tech).find((name) => tag('t:' + name) === code || name === code)
    return tech ? 't:' + tech : null
  }
  function page() {
    return tabs(
      'ocean',
      `
   <div class="sea-head spread">
    <div><h1>${tr('Экосистема проектов', 'Project ecosystem')}</h1>
    <p>${tr('Нажмите на рыбку, чтобы увидеть стек проекта, или на пузырёк, чтобы найти проекты.', 'Pick a fish to see a project’s stack. Pick a bubble to find all projects using that technology.')}</p></div>
    ${viewLinks('graph')}
   </div>
   <div class="sea-shell">
    <section class="sea-figure">
     <div class="sea-stage" tabindex="0" role="region" aria-label="${tr('Карта проектов и технологий', 'Project and technology map')}">
      <div class="sea-bg"></div>
      <div class="sea-plane"></div>
      <aside class="sea-zoom">
       ${btn('expand', tr('На весь экран', 'Expand map'), 'expand')}
       ${btn('zoom-in', tr('Приблизить', 'Zoom in'), 'plus')}${btn('zoom-out', tr('Отдалить', 'Zoom out'), 'line')}
       ${btn('fit', tr('Вместить в экран', 'Fit to view'), 'scope')}
      </aside>
      <div class="sea-reset" hidden>${btn('clear', tr('Вся сеть', 'Full graph'), 'left', tr('Вся сеть', 'Full graph'))}</div>
     </div>
     <div class="sea-index spread">
       <div class="sea-counts row"></div>
       <span class="sea-instructions">${tr('Тяните узлы и фон. Колесо меняет масштаб.', 'Drag nodes or the ocean. Scroll to zoom.')}</span>
     </div>
    </section>
    <aside class="sea-browser">
     <div class="sea-input row">
      <label class="finder row">${ico('search')}<input id="lookup" autocomplete="off" type="search" placeholder="${tr('Проект или технология', 'Project or technology')}" aria-label="${tr('Найти узел', 'Find a node')}"></label>
      <button class="sea-toggle" data-action="filters" aria-controls="sea-filters" aria-expanded="false" title="${tr('Фильтры', 'Filters')}" aria-label="${tr('Фильтры', 'Filters')}">${ico('filter')}</button>
     </div>
     <div class="sea-filters filters" id="sea-filters" hidden>
      <div class="spread"><h3>${tr('Фильтры', 'Filters')}</h3><button data-action="reset">${tr('Сбросить', 'Reset')}</button></div>
      ${filterData()}
      <button class="sea-apply" data-action="filters">${tr('Показать на карте', 'Show on map')}</button>
     </div>
     <div class="sea-detail"></div>
    </aside>
   </div>
   <div class="sea-caption spread"><span>${tr('Каждая линия связывает проект с одной из его технологий.', 'Each line links a project to one of its technologies.')}</span>
   <button data-action="restore">${tr('Вернуть исходный вид', 'Reset layout')}</button></div>
  `,
    )
  }
  function network(rows) {
    const nodes = new Map(),
      edges = []
    function create(key, label, p) {
      if (!nodes.has(key))
        nodes.set(key, { key, label, p, links: [], index: nodes.size, x: 0, y: 0, vx: 0, vy: 0 })
      return nodes.get(key)
    }
    for (const p of rows) {
      const a = create('p:' + p.id, tt(p.title), p)
      for (const tech of new Set(p.tech)) {
        const b = create('t:' + tech, tech, null)
        a.links.push(b)
        b.links.push(a)
        edges.push({ a, b })
      }
    }
    return { byKey: nodes, nodes: [...nodes.values()], edges }
  }
  // Force-directed packing. The first layout is computed before first paint,
  // and dragging reheats the springs locally rather than restarting the layout.
  function settle(nodes, edges, w, h) {
    const total = nodes.length
    if (!total) return
    const cx = w * 0.5,
      cy = h * 0.48,
      gap = clamp(Math.sqrt((w * h) / total) * 0.63, 22, 92)
    const stable = nodes.every((n) => data.places.has(n.key))
    let seed = 1927
    const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647
    for (const n of nodes) {
      const t = n.index * 2.3999632297,
        far = n.links.length > 3 ? 0.22 : 0.36
      const old = data.places.get(n.key)
      n.x = stable ? old[0] * w : cx + (Math.cos(t) * far + rnd() * 0.08 - 0.04) * w
      n.y = stable ? old[1] * h : cy + (Math.sin(t) * far + rnd() * 0.08 - 0.04) * h
      n.homeX = n.x
      n.homeY = n.y
      n.vx = n.vy = 0
      n.size =
        (n.p ? 15 + Math.sqrt(n.links.length) * 6.6 : 10 + Math.sqrt(n.links.length) * 4.6) *
        clamp(gap / 42, 0.6, 1.12)
    }
    if (stable) return
    const edgeX = Math.max(28, Math.min(65, w * 0.07)),
      edgeY = Math.max(48, h * 0.114)
    for (let round = 0; round < 205; round++) {
      const gain = 0.75 * (1 - round / 210) + 0.1
      for (const { a, b } of edges) {
        const dx = b.x - a.x,
          dy = b.y - a.y,
          d = Math.sqrt(dx * dx + dy * dy) || 1
        const attraction = ((d - gap * 1.05) * 0.11 * gain) / d
        const f = attraction / Math.sqrt(a.links.length),
          r = attraction / Math.sqrt(b.links.length)
        a.vx += dx * f
        a.vy += dy * f
        b.vx -= dx * r
        b.vy -= dy * r
      }
      for (let i = 0; i < total; i++) {
        const a = nodes[i]
        for (let j = 0; j < i; j++) {
          const b = nodes[j],
            dx = b.x - a.x,
            dy = b.y - a.y,
            d = Math.sqrt(dx * dx + dy * dy) || 0.1
          const desired = (a.size + b.size) * 0.71 + gap * 0.39
          const force = (Math.max(0, desired - d) * 0.37 + (gap * gap * gain * 0.0024) / (d + 1)) / d
          a.vx -= dx * force
          a.vy -= dy * force
          b.vx += dx * force
          b.vy += dy * force
        }
      }
      for (const n of nodes) {
        n.vx = (n.vx + ((cx - n.x) * gain * 0.016 * h) / w) * 0.71
        n.vy = (n.vy + ((cy - n.y) * gain * 0.016 * w) / h) * 0.71
        n.x += clamp(n.vx, -10, 10)
        n.y += clamp(n.vy, -10, 10)
      }
    }
    // Centre small filtered networks without blowing up the nodes.
    const xs = nodes.map((n) => n.x),
      ys = nodes.map((n) => n.y)
    const mx = (Math.max(...xs) + Math.min(...xs)) / 2,
      my = (Math.max(...ys) + Math.min(...ys)) / 2
    const scaleX = Math.min(
      total < 9 ? 1.28 : 2.2,
      (w - 2 * edgeX) / (Math.max(...xs) - Math.min(...xs) || 1),
    )
    const scaleY = Math.min(
      total < 9 ? 1.28 : 2.2,
      (h - 2 * edgeY - 10) / (Math.max(...ys) - Math.min(...ys) || 1),
    )
    for (const n of nodes) {
      n.homeX = n.x = cx + (n.x - mx) * scaleX
      n.homeY = n.y = cy + (n.y - my) * scaleY
      if (n.x > w - 65 && n.y > h - 197) n.x = n.homeX = w - 65
      n.vx = n.vy = 0
    }
  }
  function mount() {
    const root = document.querySelector('.ocean')
    const get = (s) => root.querySelector(s),
      stage = get('.sea-stage'),
      plane = get('.sea-plane'),
      detail = get('.sea-detail')
    const input = get('#lookup'),
      fields = [...root.querySelectorAll('.checkset input')]
    const motion = matchMedia('(prefers-reduced-motion: reduce)')
    const listeners = new AbortController()
    const listen = (el, event, handler, options = {}) =>
      el.addEventListener(event, handler, { signal: listeners.signal, ...options })
    const pointers = new Map()
    let graph,
      selected = null,
      hovered = null,
      drag = null,
      frameId = 0,
      remaining = 0,
      zoom = 1,
      panX = 0,
      panY = 0,
      width = 0,
      height = 0,
      nav = [],
      pinch = null,
      focused = null
    const setCamera = (z = 1, x = 0, y = 0) => {
      zoom = z
      panX = x
      panY = y
    }
    const loc = (e) => {
      const r = stage.getBoundingClientRect()
      return { x: e.clientX - r.left, y: e.clientY - r.top }
    }
    const icon = (n) => (n.p ? fish : pearl)
    const labelKey = (n) => (n.p ? tr('проект', 'project') : tr('технология', 'technology'))
    const saved = getFilters(params)
    let department = saved.dept
    function reflect() {
      const query = writeFilters({ ...data, dept: department })
      if (selected) query.set('node', tag(selected.key))
      updateQuery(query)
      root
        .querySelectorAll('.views a')
        .forEach(
          (a, i) =>
            (a.href = url(
              ['work', 'list', 'graph'][i],
              '',
              undefined,
              writeFilters({ ...data, dept: department }),
            )),
        )
    }
    const accessibleName = (n) => n.label + ' · ' + labelKey(n)
    const nodeOf = (el) => graph.byKey.get(el?.closest('.sea-node')?.dataset.key)
    const isTouch = () => width < 560
    const showList = (items, attr) =>
      items
        .map(
          (n) => `<button type="button" ${attr}="${esc(n.key)}" class="sea-option">
    <span class="sea-symbol">${icon(n)}</span><span>${esc(n.label)}</span>
    ${attr === 'data-jump' ? '<small>' + n.links.length + '</small>' : ico('right')}</button>`,
        )
        .join('')
    function popDetail() {
      const q = input.value.trim().toLowerCase()
      const p = selected?.p
      const proj = graph.nodes.filter((n) => n.p),
        tech = graph.nodes.filter((n) => !n.p)
      get('.sea-counts').innerHTML =
        `<span>${fish}${showFish()} <b>${proj.length}</b></span><span>${pearl}${showTech()} <b>${tech.length}</b></span>`
      get('.sea-reset').hidden = !selected
      const relatedTotal =
        selected && !p ? projects.filter((item) => item.tech.includes(selected.label)).length : 0
      const more = relatedTotal > selected?.links.length
      if (!graph.nodes.length) {
        detail.innerHTML = `<h2>${tr('Ничего не нашлось', 'No results')}</h2><button class="link" data-action="reset">${tr('Сбросить фильтры', 'Reset filters')}</button>`
        return
      }
      if (!selected) {
        const matches = (n) => n.label.toLowerCase().includes(q)
        if (q && graph.nodes.some(matches) && !graph.nodes.some((n) => n.key[0] === data.tab && matches(n)))
          data.tab = tech.some(matches) ? 't' : 'p'
        const list = (data.tab === 'p' ? proj : tech).sort(
          (a, b) =>
            Number(matches(b)) - Number(matches(a)) ||
            (data.tab === 'p' ? 0 : b.links.length - a.links.length),
        )
        detail.innerHTML = `<div class="sea-tabs row">${['p', 't'].map((tab) => `<button data-tab="${tab}" aria-pressed="${data.tab === tab}">${tab === 'p' ? showFish() : showTech()}</button>`).join('')}</div>
      <div class="sea-scroll">${showList(list, 'data-jump')}</div>`
        return
      }
      const heading = p ? tr('Проект', 'Project') : tr('Технология', 'Technology')
      detail.innerHTML = `<div class="sea-heading"><div class="spread">
    <button data-action="previous" class="sea-return">${ico('left')}${nav.length ? tr('Назад', 'Back') : tr('Все узлы', 'All nodes')}</button>
    <div class="label">${heading}</div></div>
    <h2 aria-live="polite">${esc(selected.label)}</h2>
    ${p ? `<p>${esc(intro(p))}</p><a data-open-project class="row" href="${url('project', p.id)}">${tr('Открыть проект', 'Open project')}${ico('out')}</a>` : ''}</div>
    <div class="sea-neighbors">${p ? showTech() : showFish()} · ${selected.links.length}
    ${more ? '<button data-action="all-links">' + tr('Все', 'All') + ' (' + relatedTotal + ')</button>' : ''}</div>
    <div class="sea-scroll">${showList(selected.links, 'data-follow')}</div>`
    }
    function setTargets() {
      const cx = width * 0.49,
        cy = height * 0.48,
        small = isTouch()
      for (const n of graph.nodes) {
        n.tx = n.homeX
        n.ty = n.homeY
        n.fixed = false
        n.related = !!selected?.links.includes(n)
        n.el.classList.toggle('is-selected', n === selected)
        n.el.classList.toggle('is-neighbor', n.related)
        n.el.setAttribute('aria-pressed', String(n === selected))
        n.el.tabIndex = selected && n !== selected && !n.related ? -1 : 0
      }
      stage.classList.toggle('has-selection', !!selected)
      graph.edges.forEach((link) =>
        link.el.classList.toggle('is-active', link.a === selected || link.b === selected),
      )
      if (!selected) return
      selected.tx = cx
      selected.ty = cy
      const count = selected.links.length
      const radiusX = width * (count < 4 ? 0.235 : count <= 7 ? 0.302 : 0.35)
      const radiusY = height * (count < 4 ? 0.21 : count <= 7 ? 0.292 : 0.34)
      const sorted = selected.links
        .slice()
        .sort((a, b) => Math.atan2(a.y - cy, a.x - cx) - Math.atan2(b.y - cy, b.x - cx))
      sorted.forEach((n, i) => {
        const angle = (TAU * i) / count - Math.PI + ((count % 2 === 0 ? 0.5 : 0) * TAU) / count
        const ring = count > 9 ? (i % 2 === 1 ? 1.02 : 0.68) : 1 + Math.sin(3 * angle) * 0.067
        n.tx = clamp(cx + Math.cos(angle) * radiusX * ring, 45, width - 53)
        n.ty = clamp(cy + Math.sin(angle) * radiusY * ring, 55, height - 60)
        if (small && count > 7) {
          const side = i < Math.ceil(count / 2) ? 0 : 1,
            order = side ? i - Math.ceil(count / 2) : i
          const num = side ? Math.floor(count / 2) : Math.ceil(count / 2)
          n.tx = width * (side ? 0.766 : 0.225)
          n.ty = 54 + ((height - 116) * order) / Math.max(1, num - 1)
        }
      })
    }
    function emphasize(n) {
      if (hovered === n) return
      hovered = n
      stage.classList.toggle('is-previewing', !!n && !selected)
      for (const v of graph.nodes) {
        v.el.classList.toggle('is-hot', v === n)
        v.el.classList.toggle('is-near', !!n?.links.includes(v))
      }
      for (const e of graph.edges) e.el.classList.toggle('is-hot', e.a === n || e.b === n)
      paint()
    }
    function choose(node, remember = true, instant = false) {
      // Search narrows the preview only. Following a result must reveal its
      // complete neighbourhood. Explicit project filters remain in force.
      if (node && input.value.trim()) {
        const pick = node.key
        input.value = ''
        apply()
        node = graph.byKey.get(pick)
      }
      if (!node) nav = []
      else if (selected && node !== selected && remember) nav.push(selected)
      selected = node || null
      data.selection = selected?.key || null
      reflect()
      setCamera()
      emphasize(null)
      setTargets()
      popDetail()
      for (const n of graph.nodes) {
        n.vx = n.vy = 0
        if (instant || motion.matches) {
          n.x = n.tx
          n.y = n.ty
        }
      }
      paint()
      if (!instant && !motion.matches) wake(45)
    }
    function paint() {
      const active = selected || hovered
      const small = isTouch()
      for (const n of graph.nodes) {
        n.px = n.x * zoom + panX
        n.py = n.y * zoom + panY
        const hot = hovered === n || focused === n
        const linked = active?.links.includes(n)
        const size =
          n === selected
            ? small
              ? 34
              : 52
            : n.related
              ? small
                ? selected.links.length > 10
                  ? 19
                  : 24
                : 33
              : n.size * clamp(zoom ** 0.52, 0.78, 1.8) * (hot ? 1.22 : 1)
        n.r = size * 0.5
        n.weight =
          (hot ? 6000 : 0) +
          (n === selected ? 3100 : 0) +
          (linked ? 1400 : 0) +
          (n.p ? 2 : 0) +
          n.links.length
        n.el.style.transform =
          'translate(' + n.px.toFixed(1) + 'px,' + n.py.toFixed(1) + 'px) translate(-50%,-50%)'
        if (n.drawn !== size) {
          n.el.style.setProperty('--size', size.toFixed(1) + 'px')
          n.drawn = size
        }
      }
      for (const { a, b, el } of graph.edges) {
        const dx = b.px - a.px,
          dy = b.py - a.py
        const bend = (((a.index + b.index) % 3) - 1) * 0.055
        el.setAttribute(
          'd',
          'M' +
            a.px.toFixed(1) +
            ' ' +
            a.py.toFixed(1) +
            ' Q' +
            (a.px + 0.5 * dx + bend * dy).toFixed(1) +
            ' ' +
            (a.py + 0.5 * dy - bend * dx).toFixed(1) +
            ' ' +
            b.px.toFixed(1) +
            ' ' +
            b.py.toFixed(1),
        )
      }
      // Reserve actual node footprints and place the most informative labels first.
      const ordered = graph.nodes.slice().sort((a, b) => b.weight - a.weight)
      const blocks = ordered
        .filter((n) => !active || n === active || active.links.includes(n))
        .map((n) => [n.px - n.r, n.py - n.r * 0.72, n.px + n.r, n.py + n.r * 0.72, n])
      const budget = Math.floor((width * height * zoom * zoom) / (small ? 12800 : 18500))
      let labels = 0
      blocks.push([width - 50, height - 192, width, height])
      if (selected) blocks.push([0, 0, 132, 48])
      for (const n of ordered) {
        const hot = n === hovered || n === focused
        const local = n.related || n === selected
        const priority = hot || local || (!selected && hovered?.links.includes(n))
        let show = false,
          offsetX = 0,
          offsetY = 0
        if (
          (priority ||
            (!active &&
              (labels < budget || graph.nodes.length < 20) &&
              (n.p || n.links.length > 1 || zoom > 1.3 || graph.nodes.length < 20))) &&
          n.px >= 0 &&
          n.px <= width &&
          n.py >= 0 &&
          n.py <= height
        ) {
          const labelW = Math.min(n.labelW, small ? 99 : 181),
            labelH = 17
          const mid = n.px - labelW / 2,
            below = n.py + n.r + 2,
            above = n.py - n.r - labelH - 3
          const candidates = [
            [mid, below],
            [mid, above],
            [mid + labelW * 0.27, below],
            [mid - labelW * 0.27, below],
            [n.px + n.r + 3, n.py - 8],
            [n.px - n.r - labelW - 3, n.py - 8],
          ]
          const important = local || hot || n.weight >= 8
          for (const [x, y] of candidates.slice(0, important ? 6 : 2)) {
            const left = clamp(x, 4, width - labelW - 4)
            if (
              y < 3 ||
              y + labelH > height - 4 ||
              blocks.some(
                ([x1, y1, x2, y2, other]) =>
                  other !== n && x1 < left + labelW + 2 && x2 > left - 2 && y1 < y + labelH + 2 && y2 > y - 2,
              )
            )
              continue
            show = true
            offsetY = y - n.py
            offsetX = left - n.px
            blocks.push([left, y, left + labelW, y + labelH])
            break
          }
          if (!show && small && !active && labels < budget && n.p && n.links.length >= 4) {
            const x = n.px < width * 0.5 ? 6 : width - labelW - 7,
              y = n.py - 9
            if (
              Math.abs(x + labelW / 2 - n.px) < labelW / 2 + 39 &&
              !blocks.some(
                ([x1, y1, x2, y2]) => x1 < x + labelW + 1 && x2 > x - 1 && y1 < y + labelH + 2 && y2 > y - 2,
              )
            ) {
              show = true
              offsetY = y - n.py
              offsetX = x - n.px
              blocks.push([x, y, x + labelW, y + labelH])
            }
          }
          if (!show && hot) {
            show = true
            offsetX = clamp(mid, 4, width - labelW - 4) - n.px
            offsetY = (n.py < height / 2 ? 1 : -1) * (n.r + 6) - (n.py < height / 2 ? 0 : labelH)
          }
          if ((hot || n === selected) && n.labelW > labelW) {
            offsetX = clamp(n.px - n.labelW / 2, 4, width - n.labelW - 4) - n.px
          }
          if (show) labels++
        }
        n.text.hidden = !show
        if (show)
          n.text.style.transform = 'translate(' + offsetX.toFixed(1) + 'px,' + offsetY.toFixed(1) + 'px)'
      }
    }
    function step() {
      frameId = 0
      if (!stage.isConnected) return
      const held = drag?.moved && drag.node
      for (const n of graph.nodes) {
        if (n === held || n.fixed) {
          n.vx = n.vy = 0
          continue
        }
        // A dragged body pulls its immediate neighbours. Released nodes settle
        // against local springs, never teleporting the rest of the shoal.
        const respond = held && held.links.includes(n) && !motion.matches
        const tx = n.tx + (respond ? (held.x - held.tx) * 0.19 : 0)
        const ty = n.ty + (respond ? (held.y - held.ty) * 0.19 : 0)
        n.vx = (n.vx + (tx - n.x) * 0.21) * 0.56
        n.vy = (n.vy + (ty - n.y) * 0.21) * 0.56
        n.x += n.vx
        n.y += n.vy
        if (remaining <= 1 && !respond) {
          n.x = n.tx
          n.y = n.ty
          n.vx = n.vy = 0
        }
      }
      paint()
      if (--remaining > 0) frameId = requestAnimationFrame(step)
    }
    function wake(steps = 18) {
      remaining = steps
      if (!frameId) frameId = requestAnimationFrame(step)
    }
    function adjustZoom(next, cx = width / 2, cy = height / 2) {
      next = clamp(next, 0.6, 4.5)
      panX = cx - ((cx - panX) * next) / zoom
      panY = cy - ((cy - panY) * next) / zoom
      zoom = next
      limitPan()
      paint()
    }
    function limitPan() {
      panX = clamp(panX, width * (0.3 - zoom), width * 0.7)
      panY = clamp(panY, height * (0.3 - zoom), height * 0.7)
    }
    function fit() {
      const live = selected ? [selected, ...selected.links] : graph.nodes
      if (!live.length) return
      const xs = live.map((n) => n.tx),
        ys = live.map((n) => n.ty)
      const bounds = [Math.min(...xs), Math.max(...xs), Math.min(...ys), Math.max(...ys)]
      const [l, r, t, b] = bounds
      const s = Math.min(1, (width - 62) / Math.max(1, r - l), (height - 95) / Math.max(1, b - t))
      setCamera(s, (width - (l + r) * s) / 2, (height - (t + b) * s) / 2 - 5)
      paint()
    }
    function keep(n) {
      n.fixed = true
      n.tx = n.x
      n.ty = n.y
      if (!selected) {
        n.homeX = n.x
        n.homeY = n.y
        data.places.set(n.key, [n.x / width, n.y / height])
      }
    }
    function pointerStart(e) {
      if (e.target.closest('button:not(.sea-node)') || e.button !== 0 || !graph.nodes.length) return
      const point = loc(e),
        node = nodeOf(e.target)
      stage.setPointerCapture(e.pointerId)
      pointers.set(e.pointerId, point)
      if (pointers.size > 1) {
        if (drag?.moved && drag.node) keep(drag.node)
        drag = null
        const [a, b] = [...pointers.values()]
        pinch = {
          distance: Math.hypot(a.x - b.x, a.y - b.y) || 1,
          initial: zoom,
          x: (a.x + b.x) / 2,
          y: (a.y + b.y) / 2,
        }
        return
      }
      drag = { node, start: point, baseX: node?.x, baseY: node?.y, panX, panY, moved: false }
      if (e.pointerType === 'mouse') e.preventDefault()
    }
    function pointerMove(e) {
      if (!pointers.has(e.pointerId)) {
        if (e.pointerType === 'mouse' && !drag && !pinch) emphasize(nodeOf(e.target) || null)
        return
      }
      const pt = loc(e)
      pointers.set(e.pointerId, pt)
      if (pinch && pointers.size > 1) {
        const [a, b] = [...pointers.values()]
        const x = (a.x + b.x) / 2,
          y = (a.y + b.y) / 2
        panX += x - pinch.x
        panY += y - pinch.y
        adjustZoom((pinch.initial * Math.hypot(a.x - b.x, a.y - b.y)) / pinch.distance, x, y)
        pinch.x = x
        pinch.y = y
        return
      }
      if (!drag) return
      const dx = pt.x - drag.start.x,
        dy = pt.y - drag.start.y
      if (!drag.moved && Math.hypot(dx, dy) < 5) return
      drag.moved = true
      const node = drag.node
      stage.classList.add('grabbing')
      if (node) {
        node.x = clamp(drag.baseX + dx / zoom, (15 - panX) / zoom, (width - 15 - panX) / zoom)
        node.y = clamp(drag.baseY + dy / zoom, (20 - panY) / zoom, (height - 22 - panY) / zoom)
        emphasize(node)
        if (!motion.matches) wake(10)
      } else {
        panX = drag.panX + dx
        panY = drag.panY + dy
        limitPan()
      }
      paint()
    }
    function pointerEnd(e) {
      if (!pointers.delete(e.pointerId)) return
      if (pinch) {
        if (!pointers.size) pinch = null
        stage.classList.remove('grabbing')
        return
      }
      if (!drag) return
      const { node, moved } = drag
      drag = null
      stage.classList.remove('grabbing')
      if (moved && node) {
        keep(node)
        if (!motion.matches) wake()
      } else if (!moved && e.type === 'pointerup') {
        if (node) choose(node === selected ? null : node)
        else if (selected) choose(null)
      }
      emphasize(null)
    }
    function place() {
      if (!graph) return
      const oldW = width,
        oldH = height
      width = stage.clientWidth
      height = stage.clientHeight
      if (width < 2 || height < 2) return
      if (oldW && oldH) {
        for (const n of graph.nodes) {
          n.x = n.homeX *= width / oldW
          n.y = n.homeY *= height / oldH
        }
        setCamera()
      } else {
        settle(graph.nodes, graph.edges, width, height)
      }
      get('.sea-bg').innerHTML = reefScene(isTouch())
      setTargets()
      for (const n of graph.nodes) {
        n.x = n.tx
        n.y = n.ty
      }
      paint()
    }
    const observer = new ResizeObserver(() => {
      if (width !== stage.clientWidth || height !== stage.clientHeight) place()
    })
    function renderNodes(rows) {
      cancelAnimationFrame(frameId)
      frameId = 0
      drag = pinch = focused = selected = hovered = null
      pointers.clear()
      nav = []
      stage.classList.remove('grabbing', 'is-previewing', 'has-selection')
      width = height = 0
      graph = network(rows)
      const bits = graph.edges.map(() => '<path class="sea-edge"/>').join('')
      plane.innerHTML = rows.length
        ? `<svg class="sea-edges" aria-hidden="true">${bits}</svg>` +
          graph.nodes
            .map(
              (n) =>
                `<button type="button" class="sea-node ${n.p ? 'fish' : 'bubble'}" data-key="${esc(n.key)}" aria-label="${esc(accessibleName(n))}">${icon(n)}<span>${esc(n.label)}</span></button>`,
            )
            .join('')
        : `<div class="sea-empty">${tr('Нет проектов с такими условиями', 'No projects match these filters')}</div>`
      const domNodes = plane.querySelectorAll('.sea-node')
      const domEdges = plane.querySelectorAll('.sea-edge')
      const ctx = document.createElement('canvas').getContext('2d')
      ctx.font = '500 13px Arial'
      for (const n of graph.nodes) {
        n.el = domNodes[n.index]
        n.text = n.el.firstElementChild.nextElementSibling
        n.labelW = Math.ceil(ctx.measureText(n.label).width) + 12
        n.text.style.width = n.labelW + 'px'
        n.el.style.setProperty('--swim-delay', -((n.index * 91) % 750) / 100 + 's')
      }
      graph.edges.forEach((link, i) => {
        link.el = domEdges[i]
      })
      const id = rows.map((n) => n.id).join(',')
      if (data.scope !== id) {
        data.places.clear()
        data.scope = id
        data.camera = null
      }
      selected = graph.byKey.get(data.selection) || null
      if (!selected) data.selection = null
      place()
      if (!data.places.size)
        for (const n of graph.nodes) data.places.set(n.key, [n.homeX / width, n.homeY / height])
      if (data.camera) {
        const [z, x, y] = data.camera
        setCamera(z, x * width, y * height)
      } else setCamera()
      paint()
      popDetail()
    }
    const filter = get('.sea-filters'),
      filterToggle = get('.sea-toggle')
    function toggleFilters(force) {
      filter.hidden = force === undefined ? !filter.hidden : !force
      filterToggle.setAttribute('aria-expanded', String(!filter.hidden))
    }
    function apply(initial = false) {
      if (!initial) {
        data.selection = null
        data.camera = null
      }
      data.query = input.value
      data.filter = fields.filter((el) => el.checked).map((el) => fields.indexOf(el))
      const filtered = matching({ ...data, dept: department })
      filterToggle.classList.toggle('has-filter', !!data.filter.length || !!department)
      renderNodes(filtered)
      if (!initial) reflect()
    }
    function maximize(state) {
      root.classList.toggle('diving', state)
      document.documentElement.classList.toggle('at-sea', state)
      const b = get('[data-action="expand"]')
      b.setAttribute('aria-pressed', String(state))
      b.title = state ? tr('Свернуть', 'Exit full view') : tr('На весь экран', 'Expand map')
      b.setAttribute('aria-label', b.title)
      b.innerHTML = ico(state ? 'cross' : 'expand')
      place()
    }
    input.value = saved.query
    saved.filter.forEach((i) => {
      fields[i].checked = true
    })
    const route = routeKey(arg)
    if (route !== data.selection) data.camera = null
    data.selection = route
    apply(true)
    observer.observe(stage)
    listen(input, 'input', () => apply())
    listen(input, 'keydown', (e) => {
      if (e.key === 'Enter') {
        const q = input.value.toLowerCase().trim()
        const match =
          graph.nodes.find((n) => n.label.toLowerCase() === q) ||
          graph.nodes.find((n) => n.label.toLowerCase().startsWith(q)) ||
          graph.nodes.find((n) => n.p)
        if (match) {
          input.blur()
          choose(match)
        }
      }
    })
    listen(filter, 'change', () => apply())
    listen(stage, 'pointerdown', pointerStart)
    listen(stage, 'pointermove', pointerMove)
    for (const evt of ['pointerup', 'pointercancel', 'lostpointercapture']) listen(stage, evt, pointerEnd)
    listen(stage, 'pointerleave', () => {
      if (!drag) emphasize(null)
    })
    listen(
      stage,
      'wheel',
      (e) => {
        const pt = loc(e)
        e.preventDefault()
        adjustZoom(
          zoom * Math.exp(-clamp(e.deltaY * (e.deltaMode === 1 ? 16 : 1), -240, 240) * 0.0018),
          pt.x,
          pt.y,
        )
      },
      { passive: false },
    )
    listen(stage, 'focusin', (e) => {
      const n = nodeOf(e.target)
      if (n && n.el.matches(':focus-visible')) {
        focused = n
        emphasize(n)
        if (n.px < 16 || n.px > width - 16 || n.py < 24 || n.py > height - 30) {
          panX += width / 2 - n.px
          panY += height / 2 - n.py
          paint()
        }
      }
    })
    listen(stage, 'focusout', () => {
      focused = null
      if (!drag) emphasize(null)
    })
    listen(root, 'click', (e) => {
      const button = e.target.closest('button')
      if (!button) return
      const { key, tab, action, follow, jump } = button.dataset
      if (key && e.detail === 0) choose(graph.byKey.get(key))
      if (tab) {
        data.tab = tab
        popDetail()
      }
      if (follow || jump) {
        choose(graph.byKey.get(follow || jump))
        if (innerWidth <= 820 && stage.getBoundingClientRect().top < 0)
          stage.scrollIntoView({ block: 'start', behavior: motion.matches ? 'instant' : 'smooth' })
      }
      switch (action) {
        case 'filters':
          toggleFilters()
          break
        case 'all-links': {
          const key = selected.key
          department = 0
          input.value = ''
          fields.forEach((f) => (f.checked = false))
          apply()
          choose(graph.byKey.get(key))
          break
        }
        case 'reset':
          department = 0
          input.value = ''
          fields.forEach((f) => (f.checked = false))
          apply()
          break
        case 'restore':
          department = 0
          data.places.clear()
          data.camera = null
          data.selection = null
          data.tab = 'p'
          input.value = ''
          fields.forEach((f) => (f.checked = false))
          toggleFilters(false)
          apply()
          break
        case 'clear':
          choose(null)
          break
        case 'previous':
          choose(nav.pop(), false)
          break
        case 'zoom-in':
          adjustZoom(zoom * 1.32)
          break
        case 'zoom-out':
          adjustZoom(zoom / 1.32)
          break
        case 'fit':
          fit()
          break
        case 'expand':
          maximize(!root.classList.contains('diving'))
          break
      }
    })
    listen(document, 'keydown', (e) => {
      if (e.key === 'Escape') {
        if (!filter.hidden) toggleFilters(false)
        else if (selected) choose(null)
        else if (root.classList.contains('diving')) maximize(false)
        return
      }
      if (!stage.contains(e.target)) return
      const n = nodeOf(e.target)
      const directions = { ArrowRight: [1, 0], ArrowLeft: [-1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] }
      if (Object.hasOwn(directions, e.key)) {
        e.preventDefault()
        const [dx, dy] = directions[e.key]
        if (n) {
          n.x += (dx * 13) / zoom
          n.y += (dy * 13) / zoom
          keep(n)
        } else {
          panX += dx * 24
          panY += dy * 24
          limitPan()
        }
        paint()
      } else if (e.key === '+' || e.key === '=') adjustZoom(zoom * 1.32)
      else if (e.key === '-') adjustZoom(zoom / 1.32)
      else if (e.key === '0') fit()
    })
    destroy = () => {
      data.camera = [zoom, panX / width, panY / height]
      cancelAnimationFrame(frameId)
      observer.disconnect()
      listeners.abort()
      document.documentElement.classList.remove('at-sea')
      destroy = () => {}
    }
  }
  return { page, mount, detach: () => destroy(), projectLink: (p) => url('graph', tag('p:' + p.id)) }
})()
