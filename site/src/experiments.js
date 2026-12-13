const draw = (x, y, d, cls = '') =>
  '<path class="' + cls + '" transform="translate(' + x + ' ' + y + ')" d="' + d + '"/>'
const plant = (x, scale) => `
    <g transform="translate(${x} 41) scale(${scale} 1)">
      <path class="exp-construction" d="M-2 27h205M-2 96h205M-2 158h205M30 0v178M156 0v178M198 0v178M-6 127l97 49M188 105l-101 67M11 146l173-87"/>
      <g class="exp-ink">
        <path d="M12 128l96-52 89 45-97 53z"/>
        <path d="M12 128v6l88 45 97-52v-6M100 174v5"/>
        <path d="M34 100V30l11-6 10 5v66M34 30l11 5 10-6M45 35v54M34 39l11 6 10-6M34 50l11 6 10-6"/>
        <path d="M60 86V15l10-5 10 5v66M60 15l10 5 10-5M70 20v65M60 27l10 5 10-5M60 38l10 5 10-5"/>
        <path class="exp-shadow" d="M28 127V85l55-29 15 10v-9l30 15V62l40 21 1 52-57 31z"/>
        <path d="M28 85l27-3 54-28-26 2zM55 82V69l54-27v12M55 69l29 15 56-28-31-14M84 84V70l56-28v14M84 70l29 15 55-28-28-15M113 85V71l55-28v14M113 71l22 11 54-28-21-11M135 82v61l54-28V54M28 85l107 55M28 127l107 54v-41M135 181l54-28v-38"/>
        <path d="M28 90l107 55 54-28M28 101l107 55 54-28"/>
        ${Array.from({ length: 10 }, (_, i) => draw(34 + i * 10, 93 + i * 5.13, 'M0 0v11')).join('')}
        ${Array.from({ length: 6 }, (_, i) => draw(143 + i * 8, 141 - i * 4.1, 'M0 0v11')).join('')}
        ${Array.from({ length: 3 }, (_, i) => draw(35 + i * 30, 108 + i * 15.3, 'M0 22V0l23 12v22M0 6l23 12M0 12l23 12')).join('')}
        <path d="M147 174v-15l31-16v16M147 164l31-16M147 169l31-16M135 82l54-28"/>
        <path class="exp-guides" d="M28 85V41m107 41V38m54 16V7M23 48l118 60M132 52l60-31M131 47l7 8m47-37 7 8"/>
      </g>
    </g>`

// Each model contains only the state of its local simulation.
const initial = {
  ritvela: { total: 100, a: 60, planned: true },
  graia: { draft: '', published: '', changed: false, revision: 1 },
  chuluu: { online: true, queue: 0, synced: 0, flushed: 0 },
  efestgame: { inside: false, entries: 0, duplicate: false },
  hoppo: { version: 1, loads: 0, opens: 0, cached: false, hit: false },
  monitoring: { scenario: 0, probe: 0, answer: '' },
  'anti-magick': { core: true, origin: false, cc: false },
  gitops: { step: 0, mismatch: false },
}
const memory = new Map()
const storageKey = (id) => 'arcforgelab:experiment:v1:' + id
const load = (id) => {
  const base = initial[id]
  if (memory.has(id)) return memory.get(id)
  try {
    const saved = JSON.parse(sessionStorage.getItem(storageKey(id)))
    // Whitelist fields and scalar types even when browser storage was edited.
    if (
      saved &&
      Object.keys(base).every((k) => {
        const v = saved[k]
        return (
          typeof v === typeof base[k] &&
          (typeof v !== 'string' || v.length <= 140) &&
          (typeof v !== 'number' || (Number.isSafeInteger(v) && v >= 0 && v <= 99999999))
        )
      })
    ) {
      const s = Object.fromEntries(Object.keys(base).map((k) => [k, saved[k]]))
      if (id === 'ritvela' && (![80, 100].includes(s.total) || s.a > s.total)) return { ...base }
      if (id === 'monitoring' && (s.probe > 2 || s.scenario > 1)) return { ...base }
      if (id === 'gitops' && s.step > 4) return { ...base }
      return s
    }
  } catch {
    /* Blocked storage or an unreadable previous revision. */
  }
  return { ...base }
}
const save = (id, state) => {
  memory.set(id, state)
  try {
    sessionStorage.setItem(storageKey(id), JSON.stringify(state))
  } catch {
    /* In-memory fallback. */
  }
}

const pad = (n) => String(n).padStart(2, '0')
const btn = (action, label, kind = '', props = '') =>
  `<button type="button" data-exp="${action}" class="exp-button ${kind}" ${props}>${label}</button>`
const main = (action, label, disabled = false) => btn(action, label, 'exp-main', disabled ? 'disabled' : '')
const toggle = (action, label, on) => btn(action, label, 'exp-switch', `role="switch" aria-checked="${on}"`)
const row = (...items) => `<div class="exp-row">${items.join('')}</div>`
const labels = (columns) =>
  `<div class="exp-columns">${columns
    .map(([label, value]) => `<div><span>${label}</span><strong>${value}</strong></div>`)
    .join('')}</div>`
const plate = (title, code, body) => `<div class="exp-blueprint">
    <div class="exp-folio"><span>${title}</span><span>${code}</span></div>${body}</div>`
const drawing = (
  body,
  height = 180,
) => `<svg class="exp-drawing" viewBox="0 0 640 ${height}" aria-hidden="true">
    <path class="exp-construction" d="M0 ${height / 2}h640M320 0v${height}M0 ${height - 18}h640M0 16h640M15 0v${height}M625 0v${height}"/>
    <path class="exp-guides" d="M15 10v12m-6-6h12M625 10v12m-6-6h12M15 ${height - 24}v12m-6-6h12M625 ${height - 24}v12m-6-6h12"/>
    ${body}</svg>`
const wire = (from, to, on) => draw(from, 90, 'M0 0h' + (to - from), on ? 'exp-flow' : 'exp-off')
const device =
  'M-23-55h46q7 0 7 7v96q0 7-7 7h-46q-7 0-7-7v-96q0-7 7-7M-10-46h20M-10 46h20M-21 0h8l6-15L2 15l6-15h13'
const server =
  'M-44-32l28-16h59v82L15 50h-59zM-44-32H15l28-16M15-32v82M-44-5H15l28-16M-44 22H15l28-16M-35-19h6m6 0H5M-35 8h6m6 0H5M-35 35h6m6 0H5'
const database =
  'M-41-34a41 14 0 1 0 82 0a41 14 0 1 0-82 0v68a41 14 0 1 0 82 0v-68M-41-12a41 14 0 1 0 82 0M-41 11a41 14 0 1 0 82 0'
const scene = (question, diagram, controls, status, note, warn = false) => ({
  question,
  diagram,
  controls,
  status,
  note,
  warn,
})

function ritvela(s, t) {
  const a = s.planned ? s.a : '—',
    b = s.planned ? s.total - s.a : '—'
  const diagram = drawing(
    `
      ${plant(26, 1)}${plant(614, -1)}
      <path class="${s.planned ? 'exp-link' : 'exp-off'}" d="M276 125H224M364 125h52M234 117l-10 8 10 8M406 117l10 8-10 8"/>
      <circle class="exp-card-bg" cx="320" cy="125" r="46"/>
      <circle class="exp-rim" cx="320" cy="125" r="53"/>
      <text x="320" y="135" text-anchor="middle" class="exp-total">${s.total}</text>
      <path class="exp-link" d="M320 59v14m0 104v14M256 125h13m102 0h13"/>`,
    250,
  )
  return scene(
    t(
      'Что будет с планом цехов, если заказ изменится?',
      'What happens to the production plan when an order changes?',
    ),
    plate(
      t('Распределение заказа', 'Order allocation') + (s.planned ? '' : ' · ' + s.total),
      'R / 01.01',
      diagram +
        `<div class="exp-labels">
          <div><span>${t('Цех', 'Shop')} A</span><strong data-a>${a}</strong></div>
          <div><span>${t('Цех', 'Shop')} B</span><strong data-b>${b}</strong></div>
        </div>
        <div class="exp-slider ${s.planned ? '' : 'exp-idle'}">
          <div class="exp-scale" aria-hidden="true"><i></i><b></b></div>
          <input type="range" data-exp="split" min="0" max="${s.total}" value="${s.a}" aria-label="${t('Объём заказа для цеха A', 'Units assigned to shop A')}" ${s.planned ? '' : 'disabled'}>
        </div>
        <div class="exp-ticks"><span>0</span><span>20</span><span>40</span><span>60</span><span>80</span><span>100%</span></div>`,
    ),
    row(
      s.planned
        ? main('resize', t('Изменить заказ до ', 'Change order to ') + (s.total === 100 ? 80 : 100))
        : main('allocate', t('Распределить заново', 'Reallocate')),
    ),
    s.planned
      ? t('Весь заказ распределён', 'Order fully allocated')
      : t('Прежний план сброшен', 'Previous plan cleared'),
    s.planned
      ? t(
          'Перетащите регулятор, чтобы перераспределить работу между цехами. Затем измените объём заказа.',
          'Move the slider to shift units between shops. Then change the order size.',
        )
      : t(
          'Оба цеха ждут нового плана. Распределите между ними обновлённый заказ.',
          'Both shops are waiting for a new plan. Split the revised order between them.',
        ),
    !s.planned,
  )
}

function graia(s, t) {
  const editor = (side) => `<label class="exp-editor"><span>${t('Редактор ', 'Editor ')}${side}</span>
      <textarea rows="3" data-exp="write${side}" maxlength="140" spellcheck="false"></textarea></label>`
  return scene(
    t('Кто увидит правку до публикации?', 'Who sees an edit before publication?'),
    plate(
      t('Общий черновик', 'Shared draft'),
      'G / 02.01',
      `<div class="exp-pair">${editor('A')}${editor('B')}</div>
        <div class="exp-reader">${t('Читатель', 'Reader')} / v${pad(s.revision)}</div><div data-reader></div>`,
    ),
    row(main('publish', t('Обновить публикацию', 'Publish changes'))),
    s.changed ? t('Черновик изменён', 'Draft changed') : t('Версии совпадают', 'Versions match'),
    s.changed
      ? t(
          'Второй редактор уже видит правки. Читатель увидит новую версию после публикации.',
          'Both editors see the change. The reader sees the new version only after publication.',
        )
      : t(
          'Измените текст в любом окне. У редакторов один черновик, а у читателя отдельная опубликованная копия.',
          'Edit either window. The editors share one draft. The reader sees a separate published copy.',
        ),
    s.changed,
  )
}

function chuluu(s, t) {
  const packets = Array.from({ length: Math.min(7, s.queue) }, (_, i) =>
    draw(175 + i * 33, 79, 'M0 0h20v22H0zM5 7h10M5 14h10', 'exp-packet'),
  ).join('')
  return scene(
    t('Куда попадёт тренировка без связи?', 'Where does a workout go when you’re offline?'),
    plate(
      t('Синхронизация', 'Sync queue'),
      'C / 03.01',
      drawing(
        draw(107, 90, device) +
          draw(533, 90, server) +
          wire(146, 478, s.online) +
          (s.online
            ? draw(477, 90, 'M-14-14L0 0l-14 14')
            : packets + draw(440, 90, 'M-10-10L10 10M-10 10L10-10', 'exp-alert')),
      ) +
        labels([
          [t('На телефоне', 'Device'), pad(s.synced + s.queue)],
          [t('В очереди', 'Queued'), pad(s.queue)],
          [t('На сервере', 'Server'), pad(s.synced)],
        ]),
    ),
    row(
      toggle('network', t('Связь', 'Network'), s.online),
      main('workout', t('Добавить тренировку', 'Log workout')),
    ),
    !s.online
      ? t('Автономный режим', 'Offline')
      : s.flushed
        ? t('Из очереди перенесено ', 'Synced from queue ') + s.flushed
        : t('Есть связь', 'Connected'),
    !s.online
      ? t(
          'Добавьте тренировку и включите связь. Очередь сохраняет записи на телефоне до синхронизации.',
          'Log a workout and reconnect. The queue holds new entries on the phone until it can sync.',
        )
      : s.flushed
        ? t(
            'Записи синхронизированы. Повторное подключение не добавит копий.',
            'Sync is complete. Reconnecting again will not duplicate the entries.',
          )
        : t(
            'Выключите связь и добавьте несколько тренировок подряд.',
            'Turn off the network and log a few workouts in a row.',
          ),
    !s.online,
  )
}

function efestgame(s, t) {
  const barcode = Array.from(
    { length: 26 },
    (_, i) =>
      `<rect x="${78 + i * 6}" y="64" width="${(i % 4) + 1}" height="52" fill="currentColor" stroke="none"/>`,
  ).join('')
  return scene(
    t('Пропустит ли турникет один билет дважды?', 'Can the same ticket admit someone twice?'),
    plate(
      t('Контроль входа', 'Admission control'),
      'E / 08.01',
      drawing(
        draw(0, 0, 'M45 36h243v40a14 14 0 0 0 0 28v40H45v-40a14 14 0 0 0 0-28zM256 36v108') +
          barcode +
          wire(307, 420, s.inside && !s.duplicate) +
          draw(510, 90, 'M-69 50V-52H69V50H50v-82H-50v82zM-85 50H85') +
          draw(
            510,
            99,
            s.duplicate ? 'M-16-16L16 16M-16 16L16-16' : 'M-16 0l13 13L20-11',
            s.duplicate ? 'exp-alert' : 'exp-pass',
          ),
      ) +
        labels([
          [t('Билет', 'Ticket'), '#042'],
          [t('Гость', 'Guest'), s.inside ? t('Внутри', 'Inside') : t('Снаружи', 'Outside')],
          [t('Входов', 'Entries'), pad(s.entries)],
        ]),
    ),
    row(
      main('scan', t('Предъявить билет', 'Scan ticket')),
      btn('leave', t('Отметить выход', 'Check out'), '', s.inside ? '' : 'disabled'),
    ),
    s.duplicate
      ? t('Повторный вход отклонён', 'Duplicate entry declined')
      : s.inside
        ? s.entries > 1
          ? t('Повторный вход разрешён', 'Re-entry granted')
          : t('Вход разрешён', 'Entry granted')
        : s.entries
          ? t('Выход зарегистрирован', 'Guest checked out')
          : t('Гость у входа', 'At the gate'),
    s.duplicate
      ? t(
          'Гость уже внутри. Отметьте выход, чтобы разрешить проход по тому же билету.',
          'The guest is already inside. Check them out before using the ticket again.',
        )
      : s.inside
        ? t(
            'Билет отмечен на входе. Предъявите его ещё раз.',
            'The ticket was scanned at the entrance. Try scanning it again.',
          )
        : s.entries
          ? t('Теперь по билету можно пройти снова.', 'The ticket is now valid for re-entry.')
          : t(
              'Предъявите билет дважды подряд, затем отметьте выход и повторите вход.',
              'Scan twice in a row, check out, then scan again.',
            ),
    s.duplicate,
  )
}

function hoppo(s, t) {
  const film =
    'M-54-40H54v80H-54zM-54-25H54M-54 25H54M-10-14L14 0-10 14z' +
    Array.from({ length: 6 }, (_, i) => 'M' + (i * 17 - 48) + '-33h10m-10 66h10').join('')
  const chip =
    'M-36-36H36V36H-36zM-17-17H17V17H-17z' +
    Array.from({ length: 5 }, (_, i) => {
      const k = i * 13 - 26
      return 'M' + k + '-36v-11M' + k + ' 36v11M-36 ' + k + 'h-11M36 ' + k + 'h11'
    }).join('')
  return scene(
    t('Когда можно пропустить запрос к базе?', 'When can we skip a database query?'),
    plate(
      t('Видеокаталог', 'Video catalog') + ' / v' + pad(s.version),
      'H / 06.01',
      drawing(
        draw(107, 90, film) +
          wire(171, 262, s.cached) +
          draw(320, 90, chip, s.cached ? '' : 'exp-faint') +
          wire(378, 482, s.cached && !s.hit) +
          draw(533, 90, database, s.hit ? 'exp-faint' : ''),
      ) +
        labels([
          [t('Открытий', 'Opens'), pad(s.opens)],
          [t('Кэш', 'Cache'), s.cached ? 'v' + pad(s.version) : t('Пусто', 'Empty')],
          [t('Чтений БД', 'DB reads'), pad(s.loads)],
        ]),
    ),
    row(
      main('open', t('Открыть подборку', 'Open collection')),
      btn('catalog', t('Изменить каталог', 'Edit catalog')),
    ),
    s.hit
      ? t('Ответ из кэша', 'Cache hit')
      : s.cached
        ? t('Подборка прочитана из базы', 'Read from database')
        : s.version > 1
          ? t('Кэш сброшен', 'Cache cleared')
          : t('Первый запрос', 'First request'),
    s.hit
      ? t(
          'У того же зрителя с теми же фильтрами уже есть сохранённая подборка. Теперь измените каталог.',
          'The same viewer and filters reuse the saved collection. Now edit the catalog.',
        )
      : s.cached
        ? t(
            'Результат сохранён. Откройте подборку ещё раз и сравните счётчики.',
            'The result is cached. Open the collection again and compare the counters.',
          )
        : s.version > 1
          ? t(
              'Каталог обновился. Следующий запрос заново соберёт подборку из базы.',
              'The catalog changed. The next request will read a fresh collection from the database.',
            )
          : t(
              'Откройте одну подборку дважды. Сравните путь первого и второго запроса.',
              'Open the same collection twice. Compare the first and second request paths.',
            ),
    !s.cached && s.version > 1,
  )
}

function monitoring(s, t) {
  const missing = s.scenario === 1
  const cause = missing ? 'telemetry' : 'service'
  const probes = [t('Метрики', 'Metrics'), t('Журнал', 'Logs'), t('Зависимости', 'Dependencies')]
  const data = [
    t('За последние пять минут нет новых точек.', 'No new samples for the past five minutes.'),
    missing
      ? t('Новые запросы продолжают получать HTTP 200.', 'New requests still return HTTP 200.')
      : t('На входе повторяются ответы HTTP 503.', 'The gateway keeps returning HTTP 503.'),
    missing
      ? t(
          'API отвечает. Сборщик перестал передавать метрики.',
          'API responds. The collector stopped forwarding metrics.',
        )
      : t(
          'Сборщик работает. API потерял соединение с базой.',
          'Collector online. The API lost its database connection.',
        ),
  ]
  const found = s.answer === cause
  const probeLine = [
    draw(
      0,
      0,
      'M35 110l22-10 22 5 22-7 22-27 22 26 22-12 22 6 22-45 22 31 22-3 22 4 22-11 22 23 22-6 22 19 22-14 22 4',
      'exp-signal',
    ) +
      draw(420, 90, 'M0-58v116M12 0h174', 'exp-off') +
      '<circle cx="409" cy="93" r="5" class="exp-packet"/>',
    Array.from(
      { length: 3 },
      (_, i) =>
        `<g transform="translate(45 ${43 + i * 44})">
        <text class="exp-readout" y="12">00:0${i + 1}</text>${draw(135, 0, 'M0 0h216m15 0h49', 'exp-off')}
        <text class="exp-readout ${missing ? '' : 'exp-bad'}" x="442" y="12">${missing ? '200' : '503'}</text></g>`,
    ).join(''),
    draw(105, 90, server) +
      wire(164, 268, !missing) +
      draw(320, 90, 'M-45-22l22-22h46l22 22v44l-22 22h-46l-22-22z') +
      '<text class="exp-readout" x="320" y="100" text-anchor="middle">API</text>' +
      wire(370, 480, missing) +
      draw(535, 90, database) +
      draw(missing ? 214 : 425, 90, 'M-12-12l24 24m0-24-24 24', 'exp-alert'),
  ][s.probe]
  return scene(
    t('Пропал график. Сервис упал?', 'The graph went blank. Is the service down?'),
    plate(
      t('Наблюдение ', 'Observation ') + pad(s.scenario + 1),
      'M / 05.01',
      drawing(probeLine) + `<p class="exp-reading" aria-live="polite">${data[s.probe]}</p>`,
    ),
    row(...probes.map((p, i) => btn('probe' + i, p, 'exp-probe', 'aria-pressed="' + (s.probe === i) + '"'))) +
      row(
        btn(
          'service',
          t('Сбой сервиса', 'Service failure'),
          '',
          'aria-pressed="' + (s.answer === 'service') + '"',
        ),
        btn(
          'telemetry',
          t('Потеря данных', 'Missing data'),
          '',
          'aria-pressed="' + (s.answer === 'telemetry') + '"',
        ),
        btn('scenario', t('Другой случай', 'Switch case'), 'exp-plain'),
      ),
    !s.answer
      ? t('Сопоставьте сигналы', 'Compare the signals')
      : found
        ? missing
          ? t('Верно. Работает сервис, пропали метрики', 'Correct. The service is up, metrics are missing')
          : t('Верно. Сервис недоступен', 'Correct. The service is down')
        : t('Проверьте ещё один сигнал', 'Check another signal'),
    found
      ? missing
        ? t(
            'Запросы выполняются. Причину разрыва ищем в сборе метрик.',
            'Requests succeed. Investigate the metrics pipeline.',
          )
        : t(
            'Ошибки запросов и недоступная база указывают на сбой сервиса.',
            'Failed requests and the unreachable database point to a service outage.',
          )
      : t(
          'Посмотрите журнал и зависимости, выберите причину. В обоих случаях график выглядит одинаково.',
          'Inspect the logs and dependencies, then choose the cause. Both cases have the same gap in the graph.',
        ),
    !!s.answer && !found,
  )
}

function antiMagick(s, t) {
  const active = Number(s.core) * (Number(s.origin) + Number(s.cc))
  const block = (
    x,
    y,
    pixels,
    on,
  ) => `<g transform="translate(${x} ${y})" class="${on ? 'exp-pixel' : 'exp-faint'}">
      <path d="M-48-29v-19h19M29-48h19v19M48 29v19H29M-29 48h-19V29"/>
      ${pixels
        .flatMap((row, i) =>
          [...row].map((cell, j) =>
            cell === ' '
              ? ''
              : `<rect x="${-40 + j * 10}" y="${-40 + i * 10}" width="10" height="10" stroke="none" fill="${cell === '+' ? '#ff987b' : 'currentColor'}"/>`,
          ),
        )
        .join('')}</g>`
  const left = [
    '   ++   ',
    '  +##+  ',
    ' +#  #+ ',
    '+# ++ #+',
    '+# ++ #+',
    ' +#  #+ ',
    '  +##+  ',
    '   ++   ',
  ]
  const core = [
    '  ####  ',
    ' #    # ',
    '# ++++ #',
    '# +##+ #',
    '# +##+ #',
    '# ++++ #',
    ' #    # ',
    '  ####  ',
  ]
  const right = [
    '########',
    '#      #',
    '# +    #',
    '#  +   #',
    '# + ++ #',
    '#      #',
    '########',
    '  ####  ',
  ]
  const label = (on) => (!on ? t('Выкл.', 'Off') : s.core ? t('Активен', 'Active') : t('Ждёт', 'Waiting'))
  return scene(
    t('Какие модули зависят от ядра?', 'Which modules depend on the core?'),
    plate(
      t('Граф модулей', 'Module graph'),
      'A / 07.01',
      drawing(
        block(106, 90, left, s.core && s.origin) +
          wire(169, 257, s.core && s.origin) +
          block(320, 90, core, s.core) +
          wire(383, 471, s.core && s.cc) +
          block(534, 90, right, s.core && s.cc),
      ) +
        labels([
          ['Origins', label(s.origin)],
          [t('Ядро', 'Core'), s.core ? t('Активно', 'Active') : t('Выкл.', 'Off')],
          ['CC: Tweaked', label(s.cc)],
        ]),
    ),
    row(
      toggle('origin', 'Origins', s.origin),
      toggle('core', t('Ядро', 'Core'), s.core),
      toggle('cc', 'CC: Tweaked', s.cc),
    ),
    !s.core
      ? t('Ядро отключено', 'Core offline')
      : t('Активных дополнений ', 'Active add-ons ') + active + ' / 2',
    !s.core
      ? t(
          'Выбор модулей сохранён. Включите ядро, чтобы восстановить связи.',
          'Your module selection is saved. Turn the core back on to restore the connections.',
        )
      : active
        ? t(
            'Отключите ядро. Оба дополнения используют его, но друг от друга не зависят.',
            'Turn off the core. Both add-ons depend on it, and neither requires the other.',
          )
        : t(
            'Подключите дополнения. Одно управляет способностями, другое связывает систему с игровой консолью.',
            'Connect the add-ons. One controls abilities, the other links the system to the in-game console.',
          ),
    !s.core,
  )
}

function gitops(s, t) {
  const stages = ['CI', t('Копия', 'Backup'), t('Релиз', 'Deploy'), t('Версия', 'Verify')]
  const hints = [
    t('Сначала проверьте сборку новой версии в CI.', 'Run CI checks on the new build first.'),
    t(
      'Сборка v02 проверена. Сохраните копию рабочей версии v01 перед выпуском.',
      'Build v02 passed its checks. Back up the running version v01 before release.',
    ),
    t(
      'Исходное состояние сохранено. Теперь можно запустить выпуск v02.',
      'The previous state is saved. You can now release v02.',
    ),
    s.mismatch
      ? t(
          'Проверка вернула v01 вместо v02. Повторите выпуск, затем снова проверьте версию.',
          'The check returned v01 instead of v02. Redeploy and check again.',
        )
      : t(
          'Сравните версию в браузере с версией выпуска. Можно смоделировать старый ответ.',
          'Compare the browser version with the release. You can simulate a stale response.',
        ),
    t(
      'Браузер получил v02, как и ожидалось. Следующий шаг в реальном продукте — пройти пользовательский сценарий.',
      'The browser received v02 as expected. On a real product, test the user journey next.',
    ),
  ]
  const tools = ['ci', 'backup', 'deploy', 'verify']
  const actions = [
    t('Запустить CI', 'Run CI'),
    t('Создать копию', 'Create backup'),
    t('Выпустить v02', 'Deploy v02'),
    t('Проверить версию', 'Verify version'),
  ]
  const current = s.mismatch ? 2 : s.step
  const band = stages
    .map((_, i) => {
      const done = i < s.step,
        x = 80 + i * 160
      return (
        (i ? wire(x - 115, x - 45, i <= s.step) : '') +
        `<circle cx="${x}" cy="90" r="42" class="${done ? 'exp-card-bg' : i === current ? 'exp-link' : 'exp-rim'}"/>` +
        (done
          ? draw(x, 90, 'M-17 0l10 10 23-23', 'exp-tick')
          : s.mismatch && i === 3
            ? draw(x, 90, 'M-12-12l24 24m0-24-24 24', 'exp-alert')
            : `<text class="exp-readout" x="${x}" y="101" text-anchor="middle">${pad(i + 1)}</text>`)
      )
    })
    .join('')
  const statuses = [
    t('Новая сборка v02', 'New build v02'),
    t('Проверки прошли', 'Checks passed'),
    t('Копия создана', 'Backup created'),
    t('Версия ещё не подтверждена', 'Version not verified yet'),
    t('Выпуск подтверждён', 'Release verified'),
  ]
  return scene(
    t('Как убедиться, что новая версия дошла до пользователя?', 'Did the new release reach the user?'),
    plate(
      t('Этапы выпуска', 'Release stages'),
      'D / 04.01',
      drawing(band) +
        labels(
          stages.map((name, i) => [
            name,
            i < s.step ? (i === 1 ? 'v01' : 'v02') : i === 3 && s.mismatch ? 'v01' : '—',
          ]),
        ),
    ),
    row(
      s.step === 4 ? '' : main(tools[current], actions[current]),
      s.step === 3 && !s.mismatch
        ? btn('stale', t('Проверить при старом ответе', 'Simulate stale response'))
        : '',
    ),
    s.mismatch ? t('Версии не совпали', 'Version mismatch') : statuses[s.step],
    hints[s.step],
    s.mismatch,
  )
}

const renderers = { ritvela, graia, chuluu, efestgame, hoppo, monitoring, 'anti-magick': antiMagick, gitops }
const transitions = {
  ritvela(s, a) {
    if (a === 'resize') {
      s.total = s.total === 100 ? 80 : 100
      s.planned = false
      s.a = 0
    }
    if (a === 'allocate') {
      s.a = Math.round(s.total * 0.6)
      s.planned = true
    }
  },
  graia(s, a) {
    if (a === 'publish' && s.changed && s.draft.trim()) {
      s.published = s.draft
      s.changed = false
      s.revision++
    }
  },
  chuluu(s, a) {
    s.flushed = 0
    if (a === 'network') {
      s.online = !s.online
      if (s.online) {
        s.flushed = s.queue
        s.synced += s.queue
        s.queue = 0
      }
    }
    if (a === 'workout') s[s.online ? 'synced' : 'queue']++
  },
  efestgame(s, a) {
    if (a === 'scan') {
      s.duplicate = s.inside
      if (!s.inside) s.entries++
      s.inside = true
    }
    if (a === 'leave') {
      s.inside = false
      s.duplicate = false
    }
  },
  hoppo(s, a) {
    if (a === 'open') {
      s.opens++
      s.hit = s.cached
      if (!s.hit) s.loads++
      s.cached = true
    }
    if (a === 'catalog') {
      s.version++
      s.hit = false
      s.cached = false
    }
  },
  monitoring(s, a) {
    if (a === 'scenario') {
      s.scenario = 1 - s.scenario
      s.probe = 0
      s.answer = ''
    } else if (a.startsWith('probe')) s.probe = Number(a.slice(-1))
    else s.answer = a
  },
  'anti-magick'(s, a) {
    if (['core', 'cc', 'origin'].includes(a)) s[a] = !s[a]
  },
  gitops(s, a) {
    if (a === 'stale') s.mismatch = true
    if (a === 'deploy' && s.mismatch) s.mismatch = false
    else if (a === ['ci', 'backup', 'deploy', 'verify'][s.step]) s.step++
  },
}

export function mountExperiment(element, id, lang) {
  if (!element) return
  if (!Object.hasOwn(initial, id)) {
    element.replaceChildren()
    return
  }
  const t = (ru, en) => (lang === 'en' ? en : ru)
  let state = load(id)
  const root = document.createElement('section')
  root.className = 'exp-atlas'
  root.lang = t('ru', 'en')
  root.dataset.experiment = id
  root.innerHTML = `<h3 class="exp-title"></h3><div class="exp-view"></div>
      <div class="exp-margin" role="status" aria-atomic="true"><span class="exp-mark" aria-hidden="true"></span>
        <div><strong></strong><p></p></div></div>
      <div class="exp-foot"><span>${t('Учебная модель', 'Simulation')}</span>${btn('reset', t('Начать заново', 'Reset'), 'exp-reset')}</div>`
  element.replaceChildren(root)
  const find = (selector) => root.querySelector(selector)
  const view = find('.exp-view')

  function updateStatus(scene) {
    const outcome = find('.exp-margin')
    outcome.classList.toggle('exp-warn', scene.warn)
    outcome.querySelector('strong').textContent = scene.status
    outcome.querySelector('p').textContent = scene.note
  }
  function updateSplit() {
    const { a, total, planned } = state
    const range = find('input')
    range.setAttribute('aria-valuetext', t(a + ' из ' + total, a + ' of ' + total))
    find('.exp-scale').style.setProperty('--exp-share', (100 * a) / total + '%')
    if (planned) {
      find('[data-a]').textContent = a
      find('[data-b]').textContent = total - a
    }
  }
  function updateDraft(source) {
    const sample = t('Проверить чертёж до пятницы.', 'Review the drawing by Friday.')
    const published = state.published || sample
    const draft = state.changed ? state.draft : published
    // User input is never interpolated into generated markup.
    for (const editor of view.querySelectorAll('textarea')) {
      if (editor !== source) editor.value = draft
    }
    find('[data-reader]').textContent = published
    find('[data-exp="publish"]').disabled = !draft.trim() || draft === published
  }

  function render() {
    const result = renderers[id](state, t)
    find('.exp-title').textContent = result.question
    view.innerHTML = result.diagram + result.controls
    if (id === 'ritvela') updateSplit()
    if (id === 'graia') updateDraft()
    updateStatus(result)
  }
  root.addEventListener('input', (e) => {
    const field = e.target
    if (field.dataset.exp === 'split') {
      state.a = field.valueAsNumber
      updateSplit()
    } else if (field.matches('textarea')) {
      const published = find('[data-reader]').textContent
      const changed = field.value !== published
      // Keep the original reader copy when changing language mid-edit.
      if (changed) state.published = published
      state.draft = field.value
      if (changed !== state.changed) {
        state.changed = changed
        updateStatus(graia(state, t))
      }
      updateDraft(field)
    } else return
    save(id, state)
  })
  root.addEventListener('click', (e) => {
    const button = e.target.closest('button[data-exp]')
    if (!button || button.disabled) return
    const action = button.dataset.exp
    if (action === 'reset') state = { ...initial[id] }
    else transitions[id](state, action)
    save(id, state)
    render()
    // Restore keyboard focus across an updated diagram or a new step.
    const next =
      [...view.querySelectorAll('button:enabled')].find((b) => b.dataset.exp === action) ||
      find('.exp-view button:enabled') ||
      find('.exp-reset')
    if (action !== 'reset') next.focus({ preventScroll: true })
  })
  render()
}
