import { frame, arg, base, url, projects, experiments, departments, tr, tt, num, byId } from './state.js'
import { art, ico, tags, tabs, arrow, bookmark, years, status, index, paperHeader } from './ui.js'
import { printArt, mark } from './polar.js'
import { archive, selection } from './archive.js'
import { ocean } from './ocean.js'
function poster() {
  return (
    `<div class="board paper poster ">
<div class="desktopArt" aria-hidden="true">${printArt('day')}</div>
<div class="shell">${paperHeader(0)}<div class="posterbody">
<div class="headline">
<div class="eyeline row">${ico('pin')} ${tr('Якутск, Россия', 'Yakutsk, Russia')}</div>
<h1>${tr('Илья<br>Христофоров', 'Ilya<br>Khristoforov')}</h1>
<h2>${tr('Backend-инженер и архитектор систем', 'Backend Engineer & Systems Architect')}</h2>
<p>${tr('Веду продукты от идеи до запуска. Проектирую API, пишу код и&nbsp;отвечаю за&nbsp;работу сервисов после релиза.', 'I help teams take products from idea to launch. I design APIs, write code and keep services running after release.')}</p>
<div class="ctas row"><a class="primary row" href="${url('chart')}">${tr('Исследовать комплекс', 'Explore the facility')} ${ico('down')}</a>
<a class="link row" href="${url('work')}">${tr('Все проекты', 'All projects')} ${ico('out')}</a></div>
</div></div></div>
<a aria-label="${tr('Семь отделов', 'Seven departments')}" class="mobileArt"  href="${url('chart')}">${printArt('day', true).replaceAll('id="', 'id="mobile-').replaceAll('url(#', 'url(#mobile-')}</a>
</div>` + chart(true)
  )
}

const questions = [
  [
    'Что меняется в цехе, когда магазин исправляет заказ?',
    'What happens on the shop floor when a store updates an order?',
  ],
  [
    'Что видит читатель, пока два автора редактируют статью?',
    'What do readers see while two authors edit the same page?',
  ],
  [
    'Куда попадёт запись о тренировке, если пропадёт связь?',
    'Where does a training entry go if you lose your connection?',
  ],
  [
    'Как проверить, что новую версию увидели пользователи?',
    'How do you know the release reached your users?',
  ],
  ['Сервис остановился или просто пропал сигнал?', 'Did the service stop or did we just lose the signal?'],
  [
    'Почему каталог открывается быстрее во второй раз?',
    'Why does the second catalogue request take a shorter path?',
  ],
  [
    'Как собрать игровую систему из независимых модулей?',
    'How do independent modules come together in a game?',
  ],
]
const labs = [
  ['ritvela', 'efestgame', 'geekfest'],
  ['graia', 'hoppo', 'uzorutum'],
  ['chuluu', 'looca', 'drivee'],
  ['gitops', 'proxmox', 'platform'],
  ['monitoring', 'status', 'gefest'],
  ['hoppo', 'presentation', 'core'],
  ['anti-magick', 'nft', 'formflow'],
]
function lab() {
  const d = Math.min(7, Math.max(1, Number(arg) || 1)),
    idx = d - 1,
    items = labs[idx].map(byId),
    piece = byId(experiments[idx])
  return tabs(
    'laboratory',
    `<div class="chapter spread">${arrow(url('chart'), tr('Все отделы', 'All departments'))}
 <div class="spotnav row">${departments.map(([a, b], i) => `<a href="${url('lab', i + 1)}" title="${tr(a, b)}" class="${idx === i ? 'chosen' : ''}">${num(i + 1)}</a>`).join('')}</div>
 <a class="row back next" href="${url('lab', 1 + (d % 7))}">${tr('Дальше', 'Next')}${ico('right')}</a></div>
 <div class="labgrid"><div class="labcol">
 <div class="kicker label">${tr('Отдел', 'Department')} ${num(d)} / 07</div><h1>${tt(departments[idx])}</h1>
 <div class="labart">${art(piece)}<small class="mono">Fig. ${num(d)} / ${tt(piece.title)}</small></div>
 </div><div class="labinfo"><div class="label kicker">${tr('Полевой опыт', 'Field experiment')} · ${tt(piece.title)}</div>
 <h2>${tt(questions[idx])}</h2>
 <a class="primary row" href="${url('experiment', piece.id)}">${tr('Открыть эксперимент', 'View experiment')}${ico('right')}</a>

${d === 1 ? `<a class="extra-lab row" href="${url('experiment', 'efestgame')}">${tr('Ещё один опыт · Повторный вход', 'Extra experiment · Repeat entry')} ${ico('out')}</a>` : ''}<div class="rel"><div class="label">${tr('Связанные проекты', 'Related projects')}</div>
 ${items.map((p) => `<a class="row" href="${url('project', p.id)}"><strong>${tt(p.title)}</strong><span class="mono">${p.tech.slice(0, 2).join(' · ')}</span>${ico('out')}</a>`).join('')}</div>
 <a class="link row" href="${url('work', 'd' + d)}">${tr('Все проекты отдела', 'All department projects')}${ico('right')}</a></div></div>`,
    0,
  )
}
function chart(inline = false) {
  const depths = ['014', '042', '058', '085', '120', '165', '240']
  const paths = [
    'M-14 21Q54 -4 166 19T513 -18V172H-12Z',
    'M-4 90Q61 124 233 76T494 34V265H-20Z',
    'M-4 162Q110 100 250 140T517 89V276H-23Z',
    'M-15 208Q60 257 233 196T498 195V369H-17Z',
    'M-13 292Q88 196 299 266T505 260V456H-17Z',
    'M-22 367Q122 358 235 332T507 363V500H-35Z',
    'M-15 418Q106 356 227 413T506 379V501H-18Z',
  ]
  const colors = ['#bfe8dd', '#75cec6', '#3fa7d1', '#147ed1', '#0d58a8', '#0b3875', '#032448']
  const str = mark
  const drawing = `<svg viewBox="0 0 480 480" role="img" aria-label="${tr('Семь глубин', 'Seven depths')}">${paths.map((d, i) => `<path d="${d}" fill="${colors[i]}"/>`).join('')}<path fill="none" stroke="#fffbeb" stroke-dasharray="3 4" stroke-width="1.4" d="M86 44C75 93 356 11 330 89S94 59 132 175C154 242 370 130 352 219C335 302 89 158 104 289C114 380 423 309 357 360S168 287 158 427"/><g fill="#f8f6ed" fill-rule="evenodd" transform="translate(175 252) rotate(7) scale(.33)"><path d="${str}"/></g><g fill="#f8f6ed"><path id="fish" d="M10 1Q23 -6 37 1Q26 8 10 3L2 7V-4Z" transform="translate(231 206) scale(.48)"/><path d="M10 1Q23 -6 37 1Q26 8 10 3L2 7V-4Z" transform="translate(244 191) scale(.54)"/><path d="M10 1Q23 -6 37 1Q26 8 10 3L2 7V-4Z" transform="translate(259 201) scale(.6)"/></g></svg>`
  const easterEgg = `<button class="duck" data-note aria-label="${tr('Секретный отсек', 'Secret compartment')}" aria-expanded="false"><img width="34" height="34" alt="" src="data:image/png;base64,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"></button><aside class="note" hidden>
 <button data-note aria-label="${tr('Закрыть', 'Close')}">${ico('cross')}</button><h3>${tr('Отсек 00', 'Compartment 00')}</h3>
 <p>${tr('У ArcForgeLab раньше был другой символ. Эта утка жила на главной странице и убегала от курсора. Теперь у неё свой уголок подо льдом.', 'Before the shark, a rubber duck lived on my homepage and ran away from the cursor. It now has a quiet corner under the ice.')}</p>
 <a href="${url('graph')}" class="row">${tr('К обитателям глубин', 'Meet the marine life')} ${ico('right')}</a></aside>`
  const panel = `<div class="cutaway"><div><div class="label kicker">${tr('Подо льдом', 'Under the ice')}</div>
 <h1>${tr('Семь отделов', 'Seven departments')}</h1><div class="chartlinks">${departments.map((d, i) => `<a class="row" href="${url('lab', i + 1)}"><span class="mono">${num(i + 1)}</span><h3>${tt(d)}</h3><span class="mono">${depths[i]} ${tr('м', 'm')}</span>${ico('out')}</a>`).join('')}</div>
 </div><div class="depth-art">${drawing}${easterEgg}${[
   [86, 44],
   [330, 89],
   [132, 175],
   [352, 219],
   [104, 289],
   [357, 360],
   [158, 427],
 ]
   .map(
     ([x, y], i) =>
       `<a title="${tt(departments[i])}" aria-label="${tt(departments[i])}" style="left:${x / 4.8}%;top:${y / 4.8}%" class="level" href="${url('lab', i + 1)}">${num(i + 1)}</a>`,
   )
   .join('')}</div></div>`
  if (inline)
    return `<section class="chart paper chart-inline"><div class="shell">${panel.replace('<h1>', '<h2>').replace('</h1>', '</h2>')}</div></section>`
  return tabs('chart', panel, 0)
}
function about() {
  return tabs(
    'about',
    `<div class="casegrid who"><figure class="portrait"><img src="${base}assets/portrait.png" width="912" height="912" alt="${tr('Илья Христофоров', 'Ilya Khristoforov')}"><figcaption class="mono">ArcForgeLab &nbsp; / &nbsp; ${tr('Якутск', 'Yakutsk')} · UTC+9</figcaption></figure><div>
 <div class="kicker label">${tr('Илья Христофоров', 'Ilya Khristoforov')}</div>
 <h1>${tr('Давайте<br>знакомиться', 'Let’s talk')}</h1>
 <p>${tr('Мне интересно, как устроены сложные вещи. Например, как сохранить общее расписание двух цехов или доставить видео зрителю, когда пропадает связь.', 'I like figuring out how complex things work. How do two workshops stay on the same schedule? How do you keep video playing on an unreliable connection?')}</p>
 <p>${tr('Помогаю командам разобраться в задаче, спроектировать систему и довести её до запуска. Остаюсь рядом, когда приходят первые пользователи.', 'I help teams define the problem, design a system and get it into production. I stay involved when the first users arrive.')}</p>
 <div class="ctas row"><a class="primary row" href="https://t.me/ArcForgeLab">${tr('Обсудить роль', 'Discuss a role')}${ico('out')}</a><a class="link row" href="https://github.com/arcforgelab">GitHub ${ico('out')}</a></div><a class="email" href="https://t.me/ArcForgeLab">Telegram · @ArcForgeLab</a>
 </div></div>`,
    2,
  )
}
function menu() {
  return tabs(
    'mini',
    `<div class="minimal">${[
      ['home', 'На главную', 'Home'],
      ['chart', 'Комплекс', 'Facility'],
      ['work', 'Проекты', 'Projects'],
      ['graph', 'Связи', 'Graph'],
      ['about', 'Обо мне', 'About'],
    ]
      .map(([s, a, b]) => `<a class="spread" href="${url(s)}">${tr(a, b)} ${ico('out')}</a>`)
      .join('')}</div>`,
    0,
  )
}
const experimentNames = [
  ['Заказ изменился', 'A change of order'],
  ['Один черновик', 'A shared draft'],
  ['Связь потеряна', 'Going offline'],
  ['Версия на сервере', 'The version in use'],
  ['Пропавший сигнал', 'A missing signal'],
  ['Второй запрос', 'The second request'],
  ['Связанные модули', 'Connected modules'],
  ['Один билет, два входа', 'One ticket, two entries'],
]
const experimentPrompts = [
  [
    'Магазин заказал сто булочек. Два цеха поделили заказ. В последний момент магазин уменьшает количество до восьмидесяти.',
    'A store orders a hundred rolls. Two bakeries divide the order. The store then cuts it to eighty.',
  ],
  [
    'Два редактора правят общую статью. Сравните их черновик с версией, которую видит читатель.',
    'Two editors are working on one article. Compare their draft with the published copy.',
  ],
  [
    'Добавьте тренировку без интернета. Затем верните связь и проследите за очередью записей.',
    'Add a workout offline. Reconnect and watch the queue sync.',
  ],
  [
    'Проследите за обновлением приложения от сборки до проверки версии у пользователя.',
    'Follow an update from build to release. Check which version actually reached the user.',
  ],
  [
    'Сервис перестал подавать сигналы. Сопоставьте показания разных источников и определите причину.',
    'The service has gone quiet. Compare the signals to work out what went wrong.',
  ],
  [
    'Откройте каталог дважды. Затем добавьте новое видео и сравните маршруты запросов.',
    'Open the catalogue twice. Add a video and compare the routes the requests take.',
  ],
  [
    'Соберите систему из игрового ядра и дополнений. Посмотрите, что меняется при отключении зависимостей.',
    'Connect add-ons to a game module, then disconnect a dependency to see what changes.',
  ],
  [
    'Попробуйте пройти по одному билету дважды. Затем отметьте выход и повторите попытку.',
    'Scan one ticket twice. Record an exit, then try entering again.',
  ],
]
function experiment() {
  const i = experiments.indexOf(arg),
    d = i === 7 ? 1 : i + 1,
    p = byId(arg)
  return tabs(
    'experience',
    `<div class="chapter spread">${arrow(url('lab', d), tt(departments[d - 1]))}<div class="mono">${index(p)} / ${num(i + 1)}</div></div>
 <div class="exgrid"><div class="story"><div class="label kicker">${tr('Полевой опыт', 'Field experiment')} / ${num(i + 1)}</div><h1>${tt(experimentNames[i])}</h1>
 <p>${tt(experimentPrompts[i])}</p>
 <div class="story-art">${art(p)}</div>
 <a class="link row" href="${url('project', p.id)}">${tt(p.title)} ${ico('out')}</a>
 </div><div id="exp"><noscript>${tr('Для интерактивного опыта нужен JavaScript.', 'Enable JavaScript to try the experiment.')}</noscript></div></div>`,
    0,
  )
}
function project() {
  const p = byId(arg)
  const related = projects
    .filter((k) => k !== p && k.departments.includes(p.departments[0]))
    .sort(
      (a, b) =>
        b.tech.filter((x) => p.tech.includes(x)).length - a.tech.filter((x) => p.tech.includes(x)).length,
    )
    .slice(0, 2)
  const stage = [index(p), p.years.length ? years(p) : '', status(p)]
    .filter(Boolean)
    .join(' &nbsp; / &nbsp; ')
  return tabs(
    'case',
    `<div class="chapter spread">
 <a data-back class="row back" href="${url('work')}">${ico('left')}${tr('К архиву', 'Back to archive')}</a>
 <div class="row case-actions"><a class="row back" href="${ocean.projectLink(p)}">${ico('graph')}${tr('На карте', 'View graph')}</a>${bookmark(p)}</div></div>
 <div class="casegrid"><section><div class="label kicker">${stage}</div>
 <h1>${tt(p.title)}</h1><p class="summary">${tt(p.summary)}</p>${tags(p)}</section>
 <div class="blueprint"><div data-cover>${art(p)}</div><button class="layers row" data-xray aria-pressed="false">${ico('layer')} ${tr('Слои', 'Layers')} <kbd>X</kbd></button></div></div>
 <div class="profile strip"><div class="label">${tr('Моя работа', 'My work')}</div><h3>${tt(p.role)}</h3></div>
 <div class="casegrid lower"><div><div class="kicker label">${tr('Инженерное решение', 'Engineering decision')}</div>
 <h2>${tt(p.problem)}</h2>
 ${experiments.includes(p.id) ? `<a class="primary row" href="${url('experiment', p.id)}">${tr('Провести эксперимент', 'Try the experiment')} ${ico('right')}</a>` : ''}</div>
 <div class="what"><p>${tt(p.decision)}</p><p>${tt(p.result)}</p><div class="pathrow row">${p.flow.map(tt).join(ico('right'))}</div></div></div>
 ${p.history ? `<details class="evolution"><summary>${tr('Как менялся проект', 'Project history')} ${ico('chev')}</summary><ol>${p.history.map((v) => `<li>${tt(v)}</li>`).join('')}</ol></details>` : ''}
 <div class="profile nextq"><div class="label">${tr('Следующий вопрос', 'Next question')}</div><h3>${tt(p.next)}</h3></div>
 <div class="caserel spread"><span class="label">${tr('Похожие проекты', 'Related projects')}</span>${related.map((k) => `<a class="link row" href="${url('project', k.id)}">${tt(k.title)} ${ico('out')}</a>`).join('')}</div>`,
  )
}
const pages = {
  home: poster,
  chart,
  lab,
  work: archive,
  list: archive,
  graph: () => ocean.page(),
  project,
  about,
  experiment,
  selection,
  menu,
}
export function renderPage() {
  const footer = `<footer class="site-footer"><div class="shell spread"><a class="row" href="${url('home')}">ArcForgeLab</a><a href="${url('graph')}">${tr('Экосистема', 'Ecosystem')}</a>
 <a class="row" href="${url('about')}">${tr('Обсудить роль', 'Discuss a role')} ${ico('out')}</a></div></footer>`
  return pages[frame]() + footer
}
