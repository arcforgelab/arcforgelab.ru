import { homeOrigin, socialProfiles } from './domains.js'
import { origin, language, tr, byId, frame, arg, metadata, url, esc } from './state.js'

export function socialFile(lang, kind, id) {
  return [lang, kind, id, 'v5'].filter(Boolean).join('-') + '.png'
}

export function seo() {
  const { title, description, canonical } = metadata()
  const lang = language()
  const article = frame === 'project'
  const hidden = ['selection', 'menu', 'list'].includes(frame)
  const project = article || frame === 'experiment' ? byId(arg) : null
  const label = title.split(' | ')[0]
  const socialTitle = label
  const file = socialFile(lang, frame, project || frame === 'lab' ? arg : '')
  const image = origin + '/assets/social/' + file
  const person = {
    '@type': 'Person',
    '@id': homeOrigin + '/#ilya',
    name: tr('Илья Христофоров', 'Ilya Khristoforov'),
    url: url('about'),
    jobTitle: tr('Старший разработчик', 'Senior Software Developer'),
    worksFor: { '@type': 'Organization', name: 'SmartOm' },
    sameAs: socialProfiles,
  }
  const site = { '@type': 'WebSite', '@id': origin + '/#site', url: origin + '/', name: 'ArcForgeLab Tech' }
  const page = {
    '@type': article ? 'Article' : frame === 'work' ? 'CollectionPage' : 'WebPage',
    url: canonical,
    name: label,
    description,
    image,
    inLanguage: lang,
    author: { '@id': person['@id'] },
    isPartOf: { '@id': site['@id'] },
  }
  if (article) {
    page.headline = label
    page.mainEntityOfPage = canonical
  }
  const tags = {
    'og:type': article ? 'article' : 'website',
    'og:site_name': 'ArcForgeLab',
    'og:locale': tr('ru_RU', 'en_US'),
    'og:locale:alternate': tr('en_US', 'ru_RU'),
    'og:url': canonical,
    'og:title': socialTitle,
    'og:description': description,
    'og:image': image,
    'og:image:width': '1200',
    'og:image:height': '630',
    'og:image:type': 'image/png',
    'og:image:alt': label,
    'twitter:card': 'summary_large_image',
    'twitter:title': socialTitle,
    'twitter:description': description,
    'twitter:image': image,
    'twitter:image:alt': label,
    description,
    robots: hidden ? 'noindex,follow' : 'max-image-preview:large',
  }
  const graph = JSON.stringify({
    '@context': 'https://schema.org',
    '@graph': [site, person, page],
  }).replaceAll('<', '\\u003c')
  return { tags, graph, label, file, project, hidden }
}

export function metaAttribute(key) {
  return key.startsWith('og:') ? 'property' : 'name'
}
export function headMarkup({ tags, graph }) {
  return (
    Object.entries(tags)
      .map(([key, value]) => `<meta ${metaAttribute(key)}="${key}" content="${esc(value)}">`)
      .join('\n') + `\n<script type="application/ld+json">${graph}</script>`
  )
}
