import {
  url,
  en,
  tr,
  tt,
  num,
  frame,
  params,
  esc,
  departments,
  updateQuery,
  saved,
  shortlist,
} from './state.js'
import {
  art,
  intro,
  ico,
  viewLinks,
  filterData,
  index,
  years,
  status,
  tags,
  tabs,
  arrow,
  bookmark,
} from './ui.js'
import { facetLabel, getFilters, writeFilters, matching } from './filter.js'

const featured = {
  graia: ['Yjs', 'React', 'Bun'],
  ritvela: ['Elysia', 'Prisma', 'PWA'],
  efestgame: ['React', 'Bun', 'PostgreSQL'],
  hoppo: ['HLS', 'Redis', 'RabbitMQ'],
  chuluu: ['Expo', 'SQLite', 'React Native'],
  looca: ['Flutter', 'NestJS', 'React'],
}
function card(p, layer) {
  const top = featured[p.id]?.filter((t) => p.tech.includes(t)) || p.tech.slice(0, 3)
  return `<article class="record">${bookmark(p)}
  <a class="record-link" href="${url('project', p.id)}">${art(p, layer)}
  <div class="micro spread"><span>${index(p)}</span><span class="stage ${p.stage}">${status(p)}</span></div>
  <div class="spread rec-title"><h3>${tt(p.title)}</h3>${ico('out')}</div>
  <p>${intro(p)}</p></a>${tags(p, top)}</article>`
}
function list(rows) {
  return `<div class="register"><div class="reghead label"><span>${tr('Проект', 'Project')}</span><span>${tr('Роль', 'Role')}</span><span>${tr('Стек', 'Stack')}</span><span>${tr('Период', 'Period')}</span></div>
 ${rows.map((p) => `<div class="regrow"><a href="${url('project', p.id)}"><div class="row">${art(p)}<b>${tt(p.title)}</b></div><span>${p.roles[0] || status(p)}</span><span class="mono">${p.tech.slice(0, 2).join(' · ')}</span><span>${years(p)}</span></a>${bookmark(p)}</div>`).join('')}</div>`
}
function content(rows, filters, page, layer) {
  if (!rows.length)
    return `<div class="nothing"><h3>${tr('Ничего не нашлось', 'No matches')}</h3><button class="link" data-clear>${tr('Сбросить фильтры', 'Reset filters')}</button></div>`
  const max = frame === 'list' ? 10 : 6
  const items = rows.slice(page * max, (page + 1) * max)
  const cards =
    frame === 'list' ? list(items) : `<div class="cards">${items.map((p) => card(p, layer)).join('')}</div>`
  const pagination = Array.from({ length: Math.ceil(rows.length / max) }, (_, i) => {
    const query = writeFilters(filters)
    if (i) query.set('page', i + 1)
    if (layer) query.set('layers', '1')
    return `<a class="${i === page ? 'chosen' : ''}" ${i === page ? 'aria-current="page"' : ''} data-pg="${i}" href="${url(frame, '', en, query)}">${num(i + 1)}</a>`
  }).join('')
  return cards + (rows.length > max ? `<div class="pages row">${pagination}</div>` : '')
}
export function archive() {
  const filters = getFilters(params)
  const matches = matching(filters)
  return tabs(
    'archive',
    `<div class="archivehead spread">
  <h1>${tr('Архив исследований', 'Research archive')}</h1>
  <a class="collect row" aria-label="${tr('Открыть подборку', 'Open shortlist')}" href="${url('selection')}">${ico('bookmark')}${tr('Подборка', 'Shortlist')} <em>${saved.size}</em></a></div>
  <div class="tools row"><label class="finder row">${ico('search')}<input id="lookup" maxlength="200" type="search" aria-label="${tr('Поиск проектов', 'Project search')}" placeholder="${tr('Найти проект, технологию или задачу', 'Find a project, technology or challenge')}"><kbd>/</kbd></label>${viewLinks(frame)}</div>
  <div class="catalog"><aside class="filters" id="facets"><div class="filterhead spread"><b class="row">${ico('filter')}${tr('Фильтры', 'Filters')}</b><button class="label clear" data-clear hidden>${tr('Сбросить', 'Reset')}</button></div>
  ${filterData()}</aside>
  <div class="results"><div class="spread topstrip"><button class="row filterswitch" aria-controls="facets" aria-expanded="false" data-filters>${ico('filter')}${tr('Фильтры', 'Filters')}</button>
  <div class="row total"><span id="count" aria-live="polite">${tr('Проекты', 'Projects')} · ${num(matches.length)}</span></div>
  <button class="row layers" data-layers ${frame === 'list' ? 'hidden' : ''}>${ico('layer')}${tr('Слои', 'Layers')} <kbd>X</kbd></button></div>
  <div id="chosen"></div><div id="items">${content(matches, filters, 0, false)}</div>
  <a class="archive-drawer spread" href="${url('work', '', en, { stage: 'archive' })}">${ico('folder')}${tr('Ранние проекты', 'Early projects')}${ico('right')}</a>
  </div></div>`,
  )
}
export function initArchive() {
  const root = document.querySelector('.archive')
  const find = (q) => root.querySelector(q),
    fields = [...root.querySelectorAll('.checkset input')],
    input = find('#lookup')
  const filters = getFilters(params)
  let layer = frame === 'work' && params.get('layers') === '1'
  let page = Math.max(0, (Number.parseInt(params.get('page'), 10) || 1) - 1)
  input.value = filters.query
  filters.filter.forEach((i) => {
    fields[i].checked = true
  })
  function draw(initial = false) {
    filters.query = input.value
    filters.filter = fields.flatMap((f, i) => (f.checked ? [i] : []))
    const rows = matching(filters)
    page = Math.min(page, Math.max(0, Math.ceil(rows.length / (frame === 'list' ? 10 : 6)) - 1))
    const query = writeFilters(filters)
    for (const [i, link] of [...root.querySelectorAll('.views a')].entries())
      link.href = url(['work', 'list', 'graph'][i], '', en, query)
    if (page) query.set('page', page + 1)
    if (layer) query.set('layers', '1')
    if (!initial) updateQuery(query)
    find('#count').textContent = tr('Проекты', 'Projects') + ' · ' + num(rows.length)
    find('.clear').hidden = !filters.filter.length && !filters.dept && !filters.query
    find('#chosen').innerHTML =
      (filters.dept ? `<button data-dep>${tt(departments[filters.dept - 1])} ×</button>` : '') +
      filters.filter
        .map((i) => `<button data-drop="${i}">${esc(facetLabel(fields[i].value))} ×</button>`)
        .join('')
    find('.layers').classList.toggle('on', layer)
    find('.layers').setAttribute('aria-pressed', String(layer))
    if (!initial || page || layer) find('#items').innerHTML = content(rows, filters, page, layer)
  }
  input.oninput = () => {
    page = 0
    draw()
  }
  fields.forEach((f) => (f.onchange = input.oninput))
  root.onclick = (e) => {
    const b = e.target.closest('button,a[data-pg]')
    if (!b || b.hasAttribute('data-save') || e.ctrlKey || e.metaKey || e.shiftKey || e.altKey) return
    const d = b.dataset
    if ('filters' in d) {
      b.setAttribute('aria-expanded', String(find('.filters').classList.toggle('shown')))
      return
    }
    if ('layers' in d) layer = !layer
    else if ('pg' in d) {
      e.preventDefault()
      page = +d.pg
      find('.tools').scrollIntoView()
    } else {
      page = 0
      if ('clear' in d) {
        fields.forEach((f) => (f.checked = false))
        input.value = ''
        filters.dept = 0
      }
      if ('drop' in d) fields[+d.drop].checked = false
      if ('dep' in d) filters.dept = 0
    }
    draw()
  }
  draw(true)
}
export function selection() {
  const rows = shortlist(),
    shared = params.has('ids')
  const link = rows.length
    ? `<button class="link row" data-share>${ico('out')}${tr('Копировать ссылку', 'Copy link')}</button>`
    : ''
  const entries = rows
    .map(
      (p, i) => `<div class="short-item">
  <a class="selected-item" href="${url('project', p.id)}">${art(p)}<div><div class="label">${num(i + 1)} / ${years(p)}</div><h2>${tt(p.title)}</h2><p>${tt(p.role)}</p></div><div><strong>${tt(p.problem)}</strong><p>${tt(p.decision)}</p></div>${ico('out')}</a>
  ${!shared ? bookmark(p) : ''}</div>`,
    )
    .join('')
  const empty = `<div class="nothing"><h3>${tr('Здесь пока нет проектов', 'No projects saved yet')}</h3>
 <p>${tr('Отметьте интересные работы закладкой в архиве. Подборку можно отправить коллегам одной ссылкой.', 'Bookmark projects in the archive and share the shortlist with your team.')}</p>
 <a href="${url('work')}" class="primary row">${tr('Выбрать проекты', 'Choose projects')} ${ico('right')}</a></div>`
  return tabs(
    'selection',
    `<div class="chapter spread">${arrow(url('work'), tr('Весь архив', 'All projects'))}${link}</div>
 <div role="status" id="copy-status"></div><h1>${tr('Подборка для встречи', 'Interview shortlist')}</h1>${entries || empty}`,
  )
}
