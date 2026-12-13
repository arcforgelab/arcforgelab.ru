import { projects } from './projects.js'
export { projects }
export const origin = 'https://arcforgelab.ru'
export const byId = (id) => projects.find((p) => p.id === id)
export const num = (n) => String(n).padStart(2, '0')
export const esc = (value) =>
  String(value)
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
export const experiments = [
  'ritvela',
  'graia',
  'chuluu',
  'gitops',
  'monitoring',
  'hoppo',
  'anti-magick',
  'efestgame',
]
export const departments = [
  ['Продуктовая лаборатория', 'Product lab'],
  ['Архитектура и Backend', 'Architecture & Backend'],
  ['Мобильные системы', 'Mobile systems'],
  ['Инфраструктура', 'Infrastructure'],
  ['Обсерватория', 'Observatory'],
  ['Медиасистемы', 'Media systems'],
  ['Экспериментальный отдел', 'Experimental lab'],
]
const base =
  typeof document === 'undefined' ? process.env.BASE_PATH || '/' : document.documentElement.dataset.base
if (!/^\/(?:[A-Za-z0-9._-]+\/)*$/.test(base) || base.includes('..'))
  throw new Error('BASE_PATH must be / or /directory/')
export { base }
export let en = false,
  frame = 'home',
  arg = '',
  params = new URLSearchParams()
export const tr = (a, b) => (en ? b : a)
export const tt = (pair) => pair[Number(en)]
export const language = () => tr('ru', 'en')
const viewPaths = {
  home: '',
  chart: 'complex/',
  work: 'work/',
  list: 'work/list/',
  graph: 'work/graph/',
  about: 'about/',
  selection: 'work/selection/',
  menu: 'menu/',
}
const dynamic = { lab: 'complex/', experiment: 'experiments/', project: 'work/' }
export const catalogue = () => ['work', 'list', 'graph'].includes(frame)
export function url(name, key = '', english = en, search = '') {
  const query = new URLSearchParams(search)
  if (name === 'graph' && key) query.set('node', key)
  if (name === 'work' && /^d[1-7]$/.test(key)) query.set('dept', key[1])
  const suffix = Object.hasOwn(dynamic, name)
    ? dynamic[name] + encodeURIComponent(key) + '/'
    : viewPaths[name]
  if (suffix === undefined) throw new Error('Unknown view')
  return base + (english ? 'en/' : 'ru/') + suffix + (query.size ? '?' + query : '')
}
export const pages = Object.keys(viewPaths)
  .map((name) => [name, ''])
  .concat(
    departments.map((_, i) => ['lab', String(i + 1)]),
    projects.map((p) => ['project', p.id]),
    experiments.map((id) => ['experiment', id]),
  )
const routes = new Map()
for (const english of [false, true])
  for (const [view, id] of pages) {
    routes.set(url(view, id, english), { english, view, id })
  }
export function lookup(path) {
  return routes.get(path.endsWith('/') ? path : path + '/')
}
export function setState({ english, view, id }, search = '') {
  en = english
  frame = view
  params = new URLSearchParams(search)
  arg = view === 'graph' ? params.get('node') || '' : id
}
export function langLink(english) {
  return url(frame, arg, english, params)
}
export function updateQuery(search) {
  params = new URLSearchParams(search)
  if (frame === 'graph') arg = params.get('node') || ''
  const to = langLink(en)
  if (location.pathname + location.search !== to) history.replaceState(history.state, '', to)
  document.querySelectorAll('.lang a').forEach((a, i) => a.setAttribute('href', langLink(i === 1)))
}
export const saved = new Set()
export function shortlist() {
  const ids = params.has('ids') ? params.get('ids').split(',') : Array.from(saved)
  return [...new Set(ids)].map(byId).filter(Boolean)
}
export function metadata() {
  const full = tr('Илья Христофоров', 'Ilya Khristoforov')
  const titles = {
    home: full + tr(' — Backend-инженер и архитектор систем', ' — Backend Engineer & Systems Architect'),
    about: tr('Обо мне — ', 'About me — ') + full,
    work: tr('Архив исследований', 'Research archive'),
    list: tr('Реестр проектов', 'Project registry'),
    chart: tr('Семь отделов', 'Seven departments'),
    selection: tr('Подборка для встречи', 'Interview shortlist'),
    graph: tr('Экосистема проектов', 'Project ecosystem'),
    menu: tr('Меню', 'Menu'),
  }
  const project = byId(arg)
  const title =
    frame === 'lab'
      ? tt(departments[Number(arg) - 1])
      : frame === 'project'
        ? tt(project.title)
        : frame === 'experiment'
          ? tr('Эксперимент · ', 'Experiment · ') + tt(project.title)
          : titles[frame]
  const descriptions = {
    menu: tr('Навигация по портфолио Ильи Христофорова.', 'Browse Ilya Khristoforov’s portfolio.'),
    selection: tr('Соберите подборку проектов для обсуждения на встрече.', 'Select projects to discuss at a meeting.'),
    list: tr('Список проектов с фильтрами по технологиям и направлениям.', 'Filter the project list by technology and discipline.'),
    home: tr('Заказать разработку у Ильи Христофорова. Проектирую backend и API, связываю сервисы и настраиваю инфраструктуру. Обсудить проект можно в Telegram.', 'Hire Ilya Khristoforov for backend development, API design, integrations and infrastructure. Explore my work and discuss your project on Telegram.'),
    work: tr('Проекты Ильи Христофорова. Задачи, архитектурные решения и результаты разработки веб-сервисов, мобильных приложений и инфраструктуры.', 'Explore Ilya Khristoforov’s software projects, architecture decisions and results across web, mobile and infrastructure.'),
    graph: tr('Интерактивная карта связей между проектами и технологиями ArcForgeLab.', 'Explore connections between ArcForgeLab projects and technologies on an interactive map.'),
    chart: tr('Семь направлений работы Ильи Христофорова от проектирования продукта до мониторинга и экспериментов.', 'Explore seven areas of my work, from product design to monitoring and experiments.'),
    lab: title + tr('. Проекты и инженерные решения Ильи Христофорова.', '. Projects and engineering decisions by Ilya Khristoforov.'),
  }
  return {
    title: title + ' | ArcForgeLab',
    description:
      frame === 'project' || frame === 'experiment'
        ? (frame === 'experiment' ? tr('Интерактивный опыт. ', 'Interactive experiment. ') : '') + tt(project.summary)
        : descriptions[frame] ?? tr(
            'Илья Христофоров. Проектирую API, пишу код и отвечаю за инфраструктуру цифровых продуктов. Портфолио, инженерные решения и интерактивные эксперименты.',
            'Ilya Khristoforov. I design APIs, write code and operate digital products. Explore my projects, engineering decisions and interactive experiments.',
          ),
    canonical: origin + url(frame, frame === 'graph' ? '' : arg, en).slice(base.length - 1),
  }
}
