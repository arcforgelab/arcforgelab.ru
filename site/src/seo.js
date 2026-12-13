import { origin, language, tr, tt, byId, frame, arg, metadata, url, base, esc } from './state.js'

export function seo() {
  const { title, description, canonical } = metadata()
  const lang = language()
  const article = frame === 'project'
  const hidden = ['selection', 'menu', 'list'].includes(frame)
  const project = article || frame === 'experiment' ? byId(arg) : null
  const label = frame === 'about' ? tr('Обо мне', 'About me') : frame === 'home' ? tr('Илья Христофоров', 'Ilya Khristoforov') : title.split(' | ')[0]
  const socialTitle = frame === 'home' ? tr('Илья Христофоров — разработка backend и API', 'Ilya Khristoforov — Backend & API development') : label
  const file = lang + '-' + frame + (project || frame === 'lab' ? '-' + arg : '') + '-v2.png'
  const image = origin + '/assets/social/' + file
  const person = {
    '@type': 'Person', '@id': origin + '/#ilya', name: tr('Илья Христофоров', 'Ilya Khristoforov'),
    url: origin + url('about').slice(base.length - 1),
    jobTitle: tr('Backend-инженер и архитектор систем', 'Backend Engineer & Systems Architect'),
    sameAs: ['https://github.com/arcforgelab', 'https://t.me/ArcForgeLab'],
  }
  const site = { '@type': 'WebSite', '@id': origin + '/#site', url: origin + '/', name: 'ArcForgeLab' }
  const page = {
    '@type': article ? 'Article' : frame === 'about' ? 'ProfilePage' : frame === 'work' ? 'CollectionPage' : 'WebPage',
    url: canonical, name: label, description, image, inLanguage: lang,
    author: { '@id': person['@id'] }, isPartOf: { '@id': site['@id'] },
  }
  if (article) {
    page.headline = label
    page.mainEntityOfPage = canonical
  }
  if (frame === 'about') page.mainEntity = page.author
  if (frame === 'home') page.mainEntity = {
    '@type': 'Service', name: tr('Разработка на заказ', 'Custom software development'),
    serviceType: tr('Разработка backend, API и интеграций', 'Backend development, APIs and integrations'),
    provider: page.author, url: canonical,
  }
  const tags = {
    'og:type': article ? 'article' : 'website', 'og:site_name': 'ArcForgeLab',
    'og:locale': tr('ru_RU', 'en_US'), 'og:locale:alternate': tr('en_US', 'ru_RU'),
    'og:url': canonical, 'og:title': socialTitle, 'og:description': description,
    'og:image': image, 'og:image:width': '1200', 'og:image:height': '630',
    'og:image:type': 'image/png', 'og:image:alt': label,
    'twitter:card': 'summary_large_image', 'twitter:title': socialTitle,
    'twitter:description': description, 'twitter:image': image, 'twitter:image:alt': label,
    description, robots: hidden ? 'noindex,follow' : 'max-image-preview:large',
  }
  const graph = JSON.stringify({ '@context': 'https://schema.org', '@graph': [site, person, page] }).replaceAll('<', '\\u003c')
  return { tags, graph, label, file, project, hidden }
}

export function metaAttribute(key) {
  return key.startsWith('og:') ? 'property' : 'name'
}
export function headMarkup({ tags, graph }) {
  return Object.entries(tags).map(([key, value]) =>
    `<meta ${metaAttribute(key)}="${key}" content="${esc(value)}">`
  ).join('\n') + `\n<script type="application/ld+json">${graph}</script>`
}
