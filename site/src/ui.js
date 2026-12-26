import { demoOrigin } from './domains.js'
import { base, en, frame, langLink, params, projects, tt, tr, url, esc, saved } from './state.js'
import { checks, facetLabel, getFilters, writeFilters } from './filter.js'
import { brand } from './polar.js'
import { cover } from './covers.js'
const symbols = {
  out: 'M5 19 19 5M6 5H19V18',
  down: 'M12 3v18M5 14l7 7 7-7',
  right: 'M3 12h18m-7-7 7 7-7 7',
  left: 'M21 12H3m7-7-7 7 7 7',
  layer: 'M2 7 12 2l10 5-10 5ZM2 12l10 5 10-5M2 17l10 5 10-5',
  pin: 'M20 10c0 5-8 12-8 12S4 15 4 10a8 8 0 1 1 16 0ZM15 10a3 3 0 1 1-6 0 3 3 0 1 1 6 0Z',
  menu: 'M3 7h18M3 16h18',
  cross: 'M5 5l14 14M5 19 19 5',
  mouse: 'M12 2a7 7 0 0 0-7 7v6a7 7 0 1 0 14 0V9a7 7 0 0 0-7-7ZM12 6v4',
  scope: 'M20 12a8 8 0 1 1-16 0 8 8 0 0 1 16 0ZM2 12h5m10 0h5M12 2v5m0 10v5M11 12h2',
  plus: 'M2 12h20M12 2v20',
  line: 'M3 12h18',
  search: 'M18 10.5a7.5 7.5 0 1 1-15 0 7.5 7.5 0 1 1 15 0ZM16 16l6 6',
  grid: 'M3 3h7v7H3ZM14 3h7v7h-7ZM3 14h7v7H3ZM14 14h7v7h-7Z',
  list: 'M3 5h18M3 12h18M3 19h18',
  graph:
    'M6 7l4 10m3 0 5-7M8 5l9 1M7 5a2.5 2.5 0 1 1 -5 0 2.5 2.5 0 1 1 5 0ZM22 7a2.5 2.5 0 1 1-5 0 2.5 2.5 0 1 1 5 0ZM14 19a2.5 2.5 0 1 1-5 0 2.5 2.5 0 1 1 5 0Z',
  bookmark: 'M5 3h14v18l-7-5-7 5Z',
  filter: 'M3 7h12m4 0h2M3 17h3m4 0h11M15 4h4v6h-4ZM6 14h4v6H6Z',
  play: 'M6 3 21 12 6 21Z',
  chev: 'M6 9l6 6 6-6',
  check: 'M4 12l6 6 10-12',
  folder: 'M2 6V4h8l3 3h9v13H2Z',
  expand: 'M3 9V3h6m6 0h6v6M3 15v6h6m6 0h6v-6',
  send: 'M3 10 21 3l-5 18-5-7-8-4Zm8 4L21 3',
}
export const ico = (n) =>
  '<svg class="i" viewBox="0 0 24 24" aria-hidden="true"><path d="' + symbols[n] + '"/></svg>'
const paperHeader = (active = 1) => `<header>
<a class="brand row" href="${url('home')}"><span class="shark" aria-hidden="true">${brand}</span>ArcForgeLab</a>
<nav class="row" aria-label="${tr('Навигация', 'Navigation')}">
<a href="${url('work')}"${active === 1 ? ' aria-current="' + (frame === 'work' ? 'page' : 'location') + '"' : ''}>${tr('Проекты', 'Projects')}</a>
<a href="${base}${en ? 'en' : 'ru'}/articles/">${tr('Статьи', 'Articles')}</a>
<a href="${demoOrigin}/${en ? 'en' : 'ru'}/">${tr('Демо', 'Demos')}</a>
</nav>
<div class="actions row"><span class="lang">
<a href="${langLink(false)}" lang="ru" hreflang="ru"${en ? '' : ' aria-current="page"'}>RU</a><i aria-hidden="true">/</i>
<a href="${langLink(true)}" lang="en" hreflang="en"${en ? ' aria-current="page"' : ''}>EN</a></span>
<a class="hire row" href="${url('home')}#contact">${tr('Связаться', 'Contact')} ${ico('out')}</a>
<a class="mobile" href="${url(frame === 'menu' ? 'home' : 'menu')}" aria-label="${frame === 'menu' ? tr('На главную', 'Home') : tr('Меню', 'Menu')}">${ico(frame === 'menu' ? 'cross' : 'menu')}</a></div></header>`
const index = (p) => 'AFL ' + String(projects.indexOf(p) + 1).padStart(3, '0')
const tabs = (label, content, active = 1) =>
  `<div class="board paper ${label}"><div class="shell">${paperHeader(active)}${content}</div></div>`
const years = (p) => (p.years.length ? [...new Set([p.years[0], p.years.at(-1)])].join('–') : '—')
const status = (p) => facetLabel(p.stage)
const arrow = (to, label) => `<a class="row back" href="${to}">${ico('left')}${label}</a>`
const art = (p, x = false) => `<figure class="cover">${cover(p, x)}</figure>`
const cardText = {
  graia: [
    'Рабочие пространства, задачи и совместное редактирование документов.',
    'Workspaces, tasks and collaborative editing.',
  ],
  ritvela: ['От заказа магазина до плана работы цеха.', 'From a retail order to a production schedule.'],
  efestgame: [
    'Платформа для организаторов и участников мероприятий.',
    'One platform for event organisers and attendees.',
  ],
  hoppo: [
    'Видеоплатформа для детей на якутском языке.',
    'A children’s video platform in the Sakha language.',
  ],
  chuluu: ['Мобильный дневник тренировок с офлайн-режимом.', 'A training log that also works offline.'],
}
const intro = (p) => tt(cardText[p.id] || p.summary)
const viewLinks = (v) =>
  `<div class="views row">${[
    ['work', 'grid', 'Атлас', 'Atlas'],
    ['list', 'list', 'Реестр', 'Registry'],
    ['graph', 'graph', 'Связи', 'Graph'],
  ]
    .map(
      ([to, i, a, b]) =>
        `<a class="row ${v === to ? 'chosen' : ''}" href="${url(to, '', en, writeFilters(getFilters(params)))}" aria-label="${tr(a, b)}">${ico(i)}<span>${tr(a, b)}</span></a>`,
    )
    .join('')}</div>`

const filterData = () => checks(ico)
const saving = (p) =>
  saved.has(p.id) ? tr('Убрать из подборки', 'Remove from shortlist') : tr('В подборку', 'Shortlist')
const bookmark = (p) =>
  `<button class="save row" data-save="${p.id}" title="${saving(p)}" aria-label="${saving(p)} · ${esc(tt(p.title))}" aria-pressed="${saved.has(p.id)}">${ico('bookmark')}</button>`
const tags = (p, values = p.tech) =>
  `<div class="tags">${values.map((t) => `<a href="${url('work', '', en, { tech: t })}">${esc(t)}</a>`).join('')}</div>`
export { paperHeader, tabs, index, years, status, arrow, art, intro, filterData, viewLinks, tags, bookmark }
