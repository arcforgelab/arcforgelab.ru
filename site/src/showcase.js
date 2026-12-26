import { brand, mark } from './polar.js'
import { byId, esc, base } from './state.js'
import { cover } from './covers.js'
import { homeOrigin, techOrigin, demoOrigin, contact, telegram, github, gitlab } from './domains.js'
import { demos, stories } from './editions.js'

import { arrow, portfolio } from './portfolio.js'

const logo = '<span class="logo" aria-hidden="true">' + brand + '</span>ArcForgeLab'
const footerLogo = `<span class="logo" aria-hidden="true"><svg viewBox="0 0 405 235"><path fill="currentColor" fill-rule="evenodd" d="${mark}"/></svg></span>ArcForgeLab`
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
    isAbout = kind === 'about',
    isResume = kind === 'resume'
  const personal = isHome || isAbout || isResume
  const isGallery = kind === 'demos',
    isArticle = kind === 'article'
  const story = stories.find((p) => p.slug === id)
  const section = personal ? homeOrigin : isGallery ? demoOrigin : techOrigin
  const path =
    isHome || isGallery ? '' : personal ? kind + '/' : isArticle ? 'articles/' + id + '/' : 'articles/'
  const title = isHome
    ? name + t(' — backend-разработка и инфраструктура', ' — Backend engineering and infrastructure')
    : isResume
      ? t('Резюме · ', 'Résumé · ') + name
      : isAbout
        ? t('Обо мне · ', 'About · ') + name
        : isGallery
          ? t('Интерактивные демо', 'Interactive demos')
          : isArticle
            ? story.title[at]
            : t('Статьи о разработке', 'Engineering articles')
  const description = isHome
    ? t(
        'Илья Христофоров, старший разработчик в SmartOm. Проектирую API, разрабатываю веб-сервисы и автоматизирую выпуск приложений. Проекты, эксперименты и резюме.',
        'Ilya Khristoforov, Senior Software Developer at SmartOm. Backend services, API design, automated deployments, interactive examples and résumé.',
      )
    : isResume
      ? t(
          'Резюме Ильи Христофорова. Старший разработчик в SmartOm, Якутск. TypeScript, PostgreSQL, Docker, GitLab CI/CD. Опыт, технические решения и PDF.',
          'Ilya Khristoforov’s résumé. Senior Software Developer at SmartOm in Yakutsk. TypeScript, PostgreSQL, Docker, GitLab CI/CD. Projects, experience and a downloadable PDF.',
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
  const front = personal ? base + lang + '/' : home
  const current = personal ? front + path : baseLink
  const menu = personal
    ? [
        [(isHome ? '' : front) + '#work', t('Проекты', 'Work')],
        [front + 'about/', t('Обо мне', 'About')],
        [front + 'resume/', t('Резюме', 'Résumé')],
        [articles, t('Статьи', 'Articles')],
        [demosURL, t('Демо', 'Demos')],
      ]
    : [
        [work, t('Проекты', 'Projects')],
        [tech + 'complex/', t('Лаборатория', 'Lab')],
        [articles, t('Статьи', 'Articles')],
        [demosURL, t('Демо', 'Demos')],
      ]
  const header = `<a class="skip" href="#main">${t('К содержанию', 'Skip to content')}</a>
  <header class="mast wrap">
    <a class="word" href="${front}">${logo}</a>
    <nav aria-label="${t('Навигация', 'Navigation')}">${menu.map(([href, text]) => `<a href="${href}"${href === current ? ' aria-current="page"' : ''}>${text}</a>`).join('')}</nav>
    <div class="mast-actions">
      <div class="langs">${['ru', 'en'].map((l) => `<a href="${base + l + '/' + path}" hreflang="${l}" lang="${l}"${l === lang ? ' aria-current="page"' : ''}>${l.toUpperCase()}</a>`).join('<span aria-hidden="true">/</span>')}</div>
      <a class="write" href="${personal ? '' : home}#contact">${t('Связаться', 'Contact')}</a>
    </div>
  </header>`
  const footer = `<footer><div class="wrap"><a class="word" href="${front}">${footerLogo}</a>
    <a href="${front}resume/">${t('Резюме', 'Résumé')}</a><a href="${github}">GitHub ${arrow}</a><a href="${gitlab}">GitLab ${arrow}</a>
    <a href="${telegram}">Telegram ${arrow}</a><a href="mailto:${contact}">${contact}</a></div></footer>`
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
  const content = personal
    ? portfolio(lang, kind)
    : isGallery
      ? gallery()
      : isArticle
        ? storyPage()
        : articlesPage()
  return {
    content: header + content.replace('<main', '<main id="main" tabindex="-1"') + footer,
    title,
    description,
    canonical: baseLink,
    origin: section,
    path,
    name,
    project: story?.project,
    label: isHome ? name : isAbout ? t('Обо мне', 'About me') : isResume ? t('Резюме', 'Résumé') : title,
  }
}
