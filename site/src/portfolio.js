import { base, byId, projects } from './state.js'
import { articleFor, contact, demoFor, demoOrigin, github, gitlab, techOrigin, telegram } from './domains.js'
import { selected } from './editions.js'
import { career } from './career.js'
import { passDemo } from './pass-demo.js'
import { cacheDemo } from './cache-demo.js'

function icon(d) {
  return `<svg aria-hidden="true" viewBox="0 0 24 24" class="arrow"><path d="${d}" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round" stroke-linecap="round"/></svg>`
}
export const arrow = icon('M5 19 19 5M6 5H19V18')
const down = icon('M12 3v18M5 14l7 7 7-7')
const download = icon('M12 2v13M6 9l6 6 6-6M3 15v5h18v-5')

function profileLinks() {
  return `<a href="${github}">GitHub ${arrow}</a><a href="${gitlab}">GitLab ${arrow}</a>`
}

function eventList(cv) {
  return cv.events
    .map(
      (event) => `<div class="event">
    <h3>${event.title}</h3><span class="eyebrow">${event.date}</span>
    <p>${event.text}</p><a class="inline" href="${event.link}">${event.label} ${arrow}</a>
  </div>`,
    )
    .join('')
}

export function portfolio(lang, kind) {
  const en = lang === 'en',
    i = Number(en)
  const t = (ru, english) => (en ? english : ru)
  const cv = career(lang)
  const local = base + lang + '/'
  const tech = techOrigin + '/' + lang + '/'
  const work = tech + 'work/'
  const resume = local + 'resume/'
  const cvLink = `<a class="pill" href="${base}assets/${cv.file}" download>${download} ${t('Скачать резюме', 'Download résumé')} <small>PDF</small></a>`
  const more = `<a href="${resume}">${t('Резюме', 'Résumé')} ${arrow}</a>`
  const portrait = `<img src="${base}assets/portrait.png" width="912" height="912" alt="${cv.name}">`
  const historyLinks = `<div class="calls">${more}${profileLinks()}</div>`
  const contactBlock = () => `<section class="contact" id="contact">
    <div class="wrap">
      <div><h2>${t('Обсудим проект?', 'Have a project in mind?')}</h2>
      <p>${t('Помогу спроектировать API, наладить выпуск приложения или найти причину сбоев. Расскажите о задаче или о роли, которую предлагаете в команде.', 'I can help design an API, automate releases or track down a production issue. Tell me about your project or the role you have in mind.')}</p></div>
      <div class="channels"><a href="${telegram}" class="pill">${t('Написать в Telegram', 'Message on Telegram')} ${arrow}</a>
      <a class="inline" href="mailto:${contact}">${contact}</a></div>
    </div>
  </section>`
  function resumePage() {
    const entries = (list) =>
      list
        .map(
          (p) => `<div class="cv-item">
      <h3><a href="${p.link}">${p.title} ${arrow}</a></h3>
      <span class="eyebrow">${p.period}</span><p>${p.text}</p>
    </div>`,
        )
        .join('')
    return `<main class="cv wrap">
      <div class="cv-actions"><p class="eyebrow">${t('Резюме', 'Résumé')} / ${cv.location}</p>${cvLink}</div>
      <h1>${cv.name}</h1>
      <p class="cv-role">${cv.position}</p>
      <p class="cv-lead">${cv.intro}</p>
      <div id="contact" class="cv-links"><a href="mailto:${contact}">${contact}</a><a href="${telegram}">Telegram ${arrow}</a>${profileLinks()}</div>
      <section><h2>${t('Технологии', 'Technologies')}</h2>
        <dl>${cv.skills.map(([category, list]) => `<div><dt>${category}</dt><dd>${list}</dd></div>`).join('')}</dl></section>
      <section><h2>${t('Работа в SmartOm', 'Work at SmartOm')}</h2>${entries(cv.work)}</section>
      <section><h2>${t('Другие проекты', 'Other projects')}</h2>${entries(cv.projects)}</section>
      <section><h2>${t('Выступления и события', 'Speaking and community')}</h2>${eventList(cv)}</section>
      <div class="calls">${cvLink}<a href="${work}">${t('Все проекты', 'All projects')} ${arrow}</a></div>
    </main>`
  }

  const profile = `<section class="story-profile wrap">
    <div class="portrait">${portrait}</div>
    <div><p class="eyebrow">${cv.location}</p><h1>${cv.name}</h1>
    <p class="cv-role">${cv.position}</p><p>${cv.intro}</p>
    <p>${t(
      `Мне интересно, что происходит после нажатия кнопки. Кто увидит правку в <a href="${tech}experiments/graia/">общем документе</a>? Что будет, если <a href="${tech}articles/payment-retry/">подтверждение оплаты придёт дважды</a>? Я разбираю эти вопросы в лаборатории и статьях.`,
      `I like to follow what happens after a click. Who sees an edit in a <a href="${tech}experiments/graia/">shared document</a>? What if a <a href="${tech}articles/payment-retry/">payment confirmation arrives twice</a>? My experiments and articles explore those questions.`,
    )}</p>
    ${historyLinks}</div>
  </section>`
  const background = () => `<section class="practice wrap" id="experience">
    <div class="experience-title"><h2>${t('Опыт работы', 'Experience')}</h2>
      <p>${t(
        `В SmartOm разрабатываю серверную часть приложений и настраиваю <a href="${work}monitoring/">мониторинг</a>. По журналам и трассировкам нахожу, на каком шаге прервался запрос пользователя.`,
        `At SmartOm, I build backend services and set up <a href="${work}monitoring/">monitoring</a>. I use logs and traces to pinpoint where a user request failed.`,
      )}</p>
      <div class="calls">${more}${kind === 'home' ? `<a href="${local}about/">${t('Обо мне', 'About me')} ${arrow}</a>` : ''}</div>
    </div>
    <div class="track">
      <div><span class="eyebrow">2026</span><p>${t(
        `В <a href="${work}graia/">Graia</a> реализовал совместное редактирование статей на Yjs. Авторы могут вносить правки, пока сервер не опубликует черновик по расписанию.`,
        `Built collaborative editing with Yjs in <a href="${work}graia/">Graia</a>. Authors can keep editing until the server publishes their draft at the scheduled time.`,
      )}</p></div>
      <div><span class="eyebrow">2025–2026</span><p>${t(
        `Настроил <a href="${work}smartom/">выпуск сайта и API SmartOm</a>. Отдельный тест имитирует сбой резервного копирования и проверяет, что миграция не началась.`,
        `Automated <a href="${work}smartom/">website and API releases at SmartOm</a>. A test simulates a failed backup and verifies that the database migration never starts.`,
      )}</p></div>
      <div><span class="eyebrow">2024–2026</span><p>${t(
        `В магазине <a href="${work}uzorutum/">«УзорУтум»</a> работал над интеграцией с платёжным сервисом. Повторное уведомление об оплате не удваивает сумму в отчёте.`,
        `Worked on payment integration for <a href="${work}uzorutum/">UzorUtum</a>. Repeated payment notifications leave the reported revenue unchanged.`,
      )}</p></div>
      <div><span class="eyebrow">2023–2024</span><p>${t(
        `Разрабатывал профили и чат в <a href="${work}oneself/">OneSelfJob</a>, интерфейс каталога и чтения в <a href="${work}bbteam/">BBTeam</a>.`,
        `Worked on profiles and chat for <a href="${work}oneself/">OneSelfJob</a> and on the catalogue and reader for <a href="${work}bbteam/">BBTeam</a>.`,
      )}</p></div>
    </div>
  </section>`
  const community = () => `<section class="community wrap">
    <h2>${t('Выступления и события', 'Speaking and community')}</h2>
    <div class="events">${eventList(cv)}</div>
  </section>`
  if (kind === 'resume') return resumePage()
  if (kind === 'about') return `<main>${profile}${background()}${community()}${contactBlock()}</main>`

  const info = `<div class="author-id"><img src="${base}assets/author.png" width="128" height="128" alt="">
    <div><p class="position">${cv.position}</p>
    <p class="author-detail">${t('Якутск · В разработке с 2022 года', 'Yakutsk · In software since 2022')}</p></div></div>`
  const headline = `<h1>${cv.name.replace(' ', ' <span>')}</span></h1>`
  const intro = `<p class="intro">${t(
    `Разрабатываю backend и автоматизирую выпуск сервисов. В SmartOm настроил <a href="${work}smartom/">проверку перед миграцией</a>, чтобы не менять базу без резервной копии.`,
    `I build backend services and automate releases. At SmartOm, I added a <a href="${work}smartom/">pre-migration check</a> that blocks database changes if a backup fails.`,
  )}</p>`
  const tools =
    '<ul class="toolset"><li>TypeScript</li><li>PostgreSQL</li><li>Docker</li><li>GitLab CI/CD</li></ul>'
  const actions = `<div class="calls"><a class="pill" href="#work">${t('К проектам', 'My work')} ${down}</a><a href="${base}assets/${cv.file}" download>${download} ${t('Резюме PDF', 'Résumé PDF')}</a><a href="${github}">GitHub ${arrow}</a></div>`
  const lead = `<div class="heading">${info}${headline}${intro}${tools}${actions}</div>`
  const projectsLink = `<a class="all-projects" href="${work}">${t('Все проекты', 'All projects') + ' · ' + projects.length} ${arrow}</a>`
  const caseHeader = `<div class="section-title"><h2>${t('Инженерные решения', 'Engineering decisions')}</h2>${projectsLink}</div>`
  function feature(item) {
    const { id, question, role, demo, article } = item
    const name = byId(id).title[i]
    const demoLink = demoOrigin + '/' + demoFor[id] + '/' + (en ? '?lang=en' : '')
    const post = tech + 'articles/' + articleFor[id] + '/'
    return `<article class="feature" id="${id}">
      <div class="case-text"><a class="project-title" href="${work + id}/">${name} ${arrow}</a>
        <h3>${question[i]}</h3><p>${role[i]}</p>
      </div>
      ${id === 'efestgame' ? passDemo(lang) : cacheDemo(lang)}
      <div class="case-links"><a href="${post}">${article[i]} ${arrow}</a><a href="${demoLink}">${demo[i]} ${arrow}</a></div>
    </article>`
  }
  const lab = `<div class="lab-link"><a href="${tech}complex/">${t('В лабораторию', 'Explore the lab')} ${arrow}</a><a href="#contact">${t('Обсудить задачу', 'Discuss a project')} ${down}</a></div>`
  const cases = `<section class="sea" id="work"><div class="wrap">${caseHeader}
    <div class="pair">${selected.map(feature).join('')}</div>${lab}</div></section>`
  const hero = `<section class="hero"><div class="wrap">${lead}</div></section>`
  return `<main>${hero}${cases}${background()}${community()}${contactBlock()}</main>`
}
