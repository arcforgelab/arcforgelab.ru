import { brand, printArt } from './polar.js'
import { byId, esc, base } from './state.js'
import { cover } from './covers.js'
import { homeOrigin, techOrigin, demoOrigin, demoFor, contact, telegram } from './domains.js'
import { demos, stories, selected } from './editions.js'

const arrow =
  '<svg aria-hidden="true" viewBox="0 0 24 24" class="arrow"><path d="M5 19 19 5M6 5H19V18" fill="none" stroke="currentColor" stroke-width="1.8"/></svg>'
const logo = '<span class="logo" aria-hidden="true">' + brand + '</span>ArcForgeLab'
const github = 'https://github.com/arcforgelab'
export function showcase(kind, lang, id = '') {
  const alt = lang === 'en',
    at = Number(alt)
  const t = (ru, en) => (alt ? en : ru)
  const name = t('Илья Христофоров', 'Ilya Khristoforov')
  const home = homeOrigin + '/' + lang + '/',
    tech = techOrigin + '/' + lang + '/',
    demosURL = demoOrigin + '/' + lang + '/'
  const work = tech + 'work/',
    articles = tech + 'articles/'
  const isHome = kind === 'home',
    isAbout = kind === 'about'
  const isGallery = kind === 'demos',
    isArticle = kind === 'article'
  const story = stories.find((p) => p.slug === id)
  const section = isHome || isAbout ? homeOrigin : isGallery ? demoOrigin : techOrigin
  const path =
    isHome || isGallery ? '' : isAbout ? 'about/' : isArticle ? 'articles/' + id + '/' : 'articles/'
  const title = isHome
    ? name + t(' — разработка веб-сервисов и API', ' — Web services and APIs')
    : isAbout
      ? t('Обо мне · ', 'About · ') + name
      : isGallery
        ? t('Интерактивные демо', 'Interactive demos')
        : isArticle
          ? story.title[at]
          : t('Статьи о разработке', 'Engineering articles')
  const description = isHome
    ? t(
        'Илья Христофоров, backend-инженер. Разрабатываю веб-сервисы, API и интеграции. Две работы из практики и способы связаться со мной.',
        'Ilya Khristoforov, backend engineer. Web services, APIs and integrations. Two selected projects and how to get in touch.',
      )
    : isAbout
      ? t(
          'Опыт Ильи Христофорова в разработке продуктов и запуске сервисов. Связаться по почте или в Telegram.',
          'Ilya Khristoforov’s work on digital products and deployments. Email and Telegram contact details.',
        )
      : isGallery
        ? t(
            'Попробуйте магазин, видеотеку, расписание, аналитику и другие интерактивные примеры в браузере на вымышленных данных.',
            'Explore a store, video library, schedule, analytics and other hands-on examples with fictional data.',
          )
        : isArticle
          ? story.intro[at]
          : t(
              'Инженерные разборы Ильи Христофорова. Пропуска, кэширование видео и надёжный учёт платежей.',
              'Engineering notes by Ilya Khristoforov on event passes, video caching and reliable payment accounting.',
            )
  const baseLink = section + '/' + lang + '/' + path
  const homeRef = isHome ? '' : home
  const menu =
    isHome || isAbout
      ? [
          [homeRef + '#work', t('Работы', 'Work')],
          [articles, t('Статьи', 'Articles')],
          [demosURL, t('Демо', 'Demos')],
          ['#contact', t('Контакты', 'Contact')],
        ]
      : [
          [work, t('Проекты', 'Projects')],
          [articles, t('Статьи', 'Articles')],
          [demosURL, t('Демо', 'Demos')],
          [home + '#contact', t('Контакты', 'Contact')],
        ]
  const header = `<header class="mast wrap">
    <a class="word" href="${home}">${logo}</a>
    <nav aria-label="${t('Навигация', 'Navigation')}">${menu.map(([href, text]) => `<a href="${href}"${href === baseLink ? ' aria-current="page"' : ''}>${text}</a>`).join('')}</nav>
    <div class="langs">${['ru', 'en'].map((l) => `<a href="${base + l + '/' + path}" hreflang="${l}" lang="${l}" ${l === lang ? 'aria-current="page"' : ''}>${l.toUpperCase()}</a>`).join('<span>/</span>')}</div>
  </header>`
  const footer = `<footer class="wrap"><a class="word" href="${home}">${logo}</a><a href="${github}">GitHub ${arrow}</a><a href="${telegram}">Telegram ${arrow}</a><a href="mailto:${contact}">${contact}</a></footer>`
  const hero = () => `<div class="hero"><div class="polar">${printArt('day')}</div>${header}
    <div class="wrap heading"><p class="eyebrow"><span class="dot"></span>${t('Якутск, Россия', 'Yakutsk, Russia')}</p>
    <h1>${name.replace(' ', '<br>')}</h1>
    <h2>${t('Backend-инженер и архитектор систем', 'Backend engineer & systems architect')}</h2>
    <p class="intro">${t('Разрабатываю веб-сервисы и API. Помогаю командам связать системы, запустить продукт и поддерживать его после релиза.', 'I build web services and APIs, connect systems and help teams take products into production and keep them running.')}</p>
    <div class="calls"><a class="pill" href="${telegram}">${t('Обсудить проект', 'Discuss a project')} ${arrow}</a><a href="#work">${t('Мои работы', 'Selected work')} <span>↓</span></a></div>
    </div><div class="mobile-sea">${printArt('day', true).replaceAll('id="', 'id="mob-').replaceAll('url(#', 'url(#mob-')}</div></div>`
  const cases =
    () => `<section class="sea" id="work"><div class="wrap"><div class="section-title"><h2>${t('Избранные проекты', 'Selected projects')}</h2><a href="${work}">${t('Все проекты', 'All projects')} ${arrow}</a></div><div class="pair">
    ${selected
      .map(({ id, label, story, role, demo }) => {
        const project = byId(id),
          detail = work + id + '/'
        return `<article class="feature"><a class="illustration" aria-label="${esc(project.title[at])}" href="${detail}">${cover(project)}</a>
      <p class="eyebrow">${label[at]}</p><h3><a href="${detail}">${project.title[at]} ${arrow}</a></h3>
      <p>${story[at]}</p><p class="role">${role[at]}</p>
      <div class="case-links"><a href="${detail}">${t('Разбор проекта', 'Case study')} ${arrow}</a><a href="${demoOrigin}/${demoFor[id]}/${alt ? '?lang=en' : ''}">${demo[at]} ${arrow}</a></div></article>`
      })
      .join('')}</div></div></section>`
  const author = () => `<section class="bio wrap" id="contact">
    <img src="${base}assets/portrait.png" width="912" height="912" alt="${name}" ${isAbout ? '' : 'loading="lazy"'}>
    <div><p class="eyebrow">${t('Илья Христофоров · Якутск', 'Ilya Khristoforov · Yakutsk')}</p>
    ${isAbout ? `<h1>${name}</h1>` : `<h2>${t('Обсудим задачу?', 'Have a project in mind?')}</h2>`}
    <p>${t('В коммерческой разработке с 2022 года. Работаю ведущим разработчиком. Выступал на DriveeCon с докладом об автоматизации инфраструктуры, был экспертом HACK-the-ICE 8.0.', 'I’ve worked in commercial software development since 2022 and now work as a lead developer. I spoke at DriveeCon about infrastructure automation and served as an expert at HACK-the-ICE 8.0.')}</p>
    ${isAbout ? `<p>${t('Моя специализация — серверная разработка. Проектирую API и модели данных, разбираюсь в работе существующих систем и автоматизирую выпуск приложений. Основные инструменты — TypeScript, PostgreSQL, Docker и GitLab CI/CD.', 'I specialise in backend engineering. I design APIs and data models, investigate existing systems and automate releases with TypeScript, PostgreSQL, Docker and GitLab CI/CD.')}</p>` : ''}
    <p>${t('Напишите, что хотите запустить или исправить. Я уточню детали и предложу, с чего начать.', 'Tell me what you want to launch or fix. I’ll ask about the details and suggest a first step.')}</p>
    <div class="calls"><a class="pill" href="mailto:${contact}">${contact} ${arrow}</a><a href="${telegram}">Telegram ${arrow}</a></div></div>
  </section>`
  const articlesPage = () =>
    `<main class="wrap library"><h1>${t('Статьи', 'Articles')}</h1>${stories
      .map(
        ({ title, intro, slug, project }) => `
    <a class="entry" href="${base + lang}/articles/${slug}/"><figure>${cover(byId(project))}</figure><div>
    <span class="eyebrow">${byId(project).title[at]}</span><h2>${title[at]} ${arrow}</h2><p>${intro[at]}</p></div></a>`,
      )
      .join('')}</main>`
  const storyPage =
    () => `<main class="reading wrap"><a class="back" href="${base + lang}/articles/">← ${t('Все статьи', 'All articles')}</a>
    <article><h1>${story.title[at]}</h1><p class="by">${name}　/　${byId(story.project).title[at]}</p><figure>${cover(byId(story.project))}</figure>
    <p class="lead">${story.intro[at]}</p>${story.parts.map((part) => `<h2>${part[at]}</h2><p>${part[at + 2]}</p>`).join('')}</article>
    <a class="pill" href="${work + story.project}/">${byId(story.project).title[at]} ${arrow}</a></main>`
  const gallery = () => `<main class="wrap gallery"><h1>${title}</h1>
    <p class="lead">${t('Откройте любой пример и попробуйте его в браузере. Все данные вымышлены. Оплаты, отправка сообщений и ответы серверов имитируются.', 'Open any example in your browser. The demo interfaces are in Russian and use fictional data. Payments, outgoing messages and server responses are simulated.')}</p>
    <div class="demos">${demos
      .map(
        (
          [slug, , , title, how],
          i,
        ) => `<a class="sample" href="${base + slug}/${alt ? '?lang=en' : ''}"><figure>
    <img src="${base + slug}/preview.png" ${i > 1 ? 'loading="lazy"' : ''} alt=""></figure>
    <h2>${title[at]} ${arrow}</h2><p>${how[at]}</p></a>`,
      )
      .join('')}</div></main>`
  const content = isHome
    ? `<main>${hero()}${cases()}${author()}</main>`
    : header +
      (isAbout
        ? `<main>${author()}</main>`
        : isGallery
          ? gallery()
          : isArticle
            ? storyPage()
            : articlesPage())
  return {
    content: content + footer,
    title,
    description,
    canonical: baseLink,
    origin: section,
    path,
    name,
    project: story?.project,
    label: isHome ? name : title,
  }
}
