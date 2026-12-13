import { projects, tt, tr, esc } from './state.js'
const options = (field) => [...new Set(projects.flatMap((p) => p[field]))]
export const groups = [
  ['Направление', 'Discipline', 'directions', options('directions')],
  ['Тип проекта', 'Project type', 'types', options('types')],
  ['Моя роль', 'My role', 'roles', options('roles')],
  ['Участие', 'Involvement', 'participation', options('participation')],
  ['Стадия', 'Stage', 'stage', options('stage')],
  ['Технологии', 'Technologies', 'tech', options('tech').sort()],
  ['Область', 'Industry', 'domain', options('domain')],
  ['Период', 'Period', 'years', options('years').sort((a, b) => b - a)],
]
const labels = {
  live: ['Запущен', 'Released'],
  active: ['В развитии', 'Active'],
  archive: ['В архиве', 'Archived'],
  prototype: ['Прототип', 'Prototype'],
  research: ['Исследование', 'Research'],
  experiment: ['Эксперимент', 'Experiment'],
  team: ['Команда', 'Team'],
  own: ['Свой продукт', 'Personal product'],
  client: ['На заказ', 'Client work'],
  Productivity: ['Совместная работа', 'Productivity'],
  Events: ['Мероприятия', 'Events'],
  Media: ['Медиа', 'Media'],
  Sports: ['Спорт', 'Sports'],
  Operations: ['Операции', 'Operations'],
  Health: ['Здоровье', 'Health'],
  Loyalty: ['Лояльность', 'Loyalty'],
  Services: ['Услуги', 'Services'],
  Education: ['Образование', 'Education'],
  Tourism: ['Туризм', 'Tourism'],
  Corporate: ['Компания', 'Corporate'],
  Infrastructure: ['Инфраструктура', 'Infrastructure'],
  Games: ['Игры', 'Games'],
  Automation: ['Автоматизация', 'Automation'],
  Retail: ['Розница', 'Retail'],
  'Internal Tools': ['Внутренние инструменты', 'Internal tools'],
  Experimental: ['Эксперимент', 'Experimental'],
}
export const facetLabel = (value) => (Object.hasOwn(labels, value) ? tt(labels[value]) : String(value))
const norm = (s) => String(s).trim().toLowerCase().replaceAll('ё', 'е')
const fields = groups.flatMap(([, , key, values]) => values.map((value) => ({ key, value: String(value) })))
export const fieldIndex = (key, value) => fields.findIndex((f) => f.key === key && f.value === String(value))
export function getFilters(query) {
  const tags = (query.get('tags') || '').split(',').map(norm).filter(Boolean)
  const filter = []
  fields.forEach(({ key, value }, i) => {
    if ((query.get(key) || '').split(',').includes(value) || tags.includes(norm(value))) filter.push(i)
  })
  return {
    query: (query.get('q') || '').slice(0, 200),
    filter,
    dept: /^[1-7]$/.test(query.get('dept')) ? Number(query.get('dept')) : 0,
  }
}
export function writeFilters({ query, filter, dept }) {
  const params = new URLSearchParams()
  if (query) params.set('q', query)
  if (dept) params.set('dept', dept)
  const active = filter.map((i) => fields[i]).filter(Boolean)
  for (const [, , key] of groups) {
    const values = active.filter((f) => f.key === key).map((f) => f.value)
    if (values.length) params.set(key, values.join(','))
  }
  return params
}
// Allow one edit or a swapped pair of letters for longer words.
function near(a, b) {
  if (a.length < 5 || Math.abs(a.length - b.length) > 1) return false
  let i = 0
  while (i < a.length && a[i] === b[i]) i++
  if (i === a.length) return true
  if (a.length !== b.length)
    return a.length > b.length ? a.slice(i + 1) === b.slice(i) : b.slice(i + 1) === a.slice(i)
  return (
    a.slice(i + 1) === b.slice(i + 1) ||
    (a[i] === b[i + 1] && a[i + 1] === b[i] && a.slice(i + 2) === b.slice(i + 2))
  )
}
const corpus = new Map(
  projects.map((p) => {
    const text = norm(
      [
        p.title,
        p.summary,
        p.id,
        p.role,
        p.tech,
        p.tasks,
        p.directions,
        p.domain,
        p.roles,
        p.types,
        p.aliases,
        p.problem,
        p.decision,
        p.result,
        p.flow,
        p.years,
        labels[p.domain],
      ]
        .flat(3)
        .join(' '),
    )
    return [p, { text, tokens: text.split(/[^\p{L}\p{N}+#.]+/u) }]
  }),
)
export function matching({ query, filter, dept }) {
  const active = filter.map((i) => fields[i]).filter(Boolean)
  const words = norm(query).split(/\s+/).filter(Boolean)
  const result = projects.filter(
    (p) =>
      (!dept || p.departments.includes(dept)) &&
      groups.every(([, , key]) => {
        const selected = active.filter((f) => f.key === key)
        return !selected.length || selected.some((f) => [p[key]].flat().map(String).includes(f.value))
      }),
  )
  const search = (fuzzy) =>
    result.filter((p) =>
      words.every((w) => {
        const { text, tokens } = corpus.get(p)
        return text.includes(w) || (fuzzy && tokens.some((s) => near(w, s)))
      }),
    )
  const exact = search(false)
  return exact.length || !words.length ? exact : search(true)
}
export function checks(icon) {
  return groups
    .map(
      (
        [a, b, key, values],
        i,
      ) => `<details ${i === 0 ? 'open' : ''}><summary class="spread">${tr(a, b)}${icon('chev')}</summary>
 <div class="checkset">${values.map((v) => `<label class="row"><input type="checkbox" value="${esc(v)}" data-field="${key}"><i>${icon('check')}</i>${esc(facetLabel(v))}<small>${projects.filter((p) => [p[key]].flat().includes(v)).length}</small></label>`).join('')}</div></details>`,
    )
    .join('')
}
