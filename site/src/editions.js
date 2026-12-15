// All portfolio copy below is public. Examples use invented inputs only.
export const selected = [
  {
    id: 'efestgame',
    label: ['Платформа для мероприятий', 'Event platform'],
    story: [
      'Участник может выйти и вернуться по тому же QR-пропуску. Если показать его дважды подряд на входе, сканер заметит повтор.',
      'An attendee can leave and return with the same QR pass. A second scan at the entrance without an exit is flagged as a duplicate.',
    ],
    role: [
      'Спроектировал архитектуру и API. Разрабатывал кабинет организатора и сайт участника.',
      'I designed the architecture and APIs and worked on the organiser dashboard and attendee site.',
    ],
    demo: ['Демо расписания', 'Schedule demo'],
  },
  {
    id: 'hoppo',
    label: ['Детская видеоплатформа', 'Children’s video platform'],
    story: [
      'Дети смотрят видео на якутском языке. На одном планшете можно переключаться между профилями, у каждого зрителя своя подборка.',
      'Children watch videos in the Sakha language. Each viewer gets a personal selection, even when several profiles share a device.',
    ],
    role: [
      'Работал над API, кэшированием подборок и доставкой видео по частям через HLS.',
      'I worked on the API, profile-specific caching and segmented video delivery over HLS.',
    ],
    demo: ['Демо видеотеки', 'Video library demo'],
  },
]
export const stories = [
  {
    slug: 'return-pass',
    project: 'efestgame',
    title: ['Можно ли войти дважды по одному QR-коду?', 'Can you enter twice with the same QR code?'],
    intro: [
      'Повторное сканирование и возвращение гостя выглядят одинаково для камеры. Разница в том, что происходило с пропуском между этими событиями.',
      'A duplicate scan and a returning guest look the same to a camera. The distinction lies in what happened between scans.',
    ],
    parts: [
      [
        'Два разных вопроса',
        'Two separate questions',
        'Одобрение заявки говорит, что человеку разрешено участвовать. Оно ничего не говорит о том, находится ли он в зале. Если при входе навсегда пометить пропуск использованным, после обеда гостю придётся искать организатора.',
        'An approved application means a person is allowed in. It tells us nothing about whether they are already inside. Permanently marking a pass as used on entry leaves guests unable to return after lunch.',
      ],
      [
        'Что проверяет сервер',
        'What the server checks',
        'В E-festgame Cloud у заявки свой статус, а у посещения своя история. Сначала сервер проверяет допуск. Затем смотрит на последнюю отметку о проходе. Если гость уже внутри, повторный вход отклоняется. После отметки о выходе тот же код снова подходит.',
        'E-festgame Cloud keeps application status separate from attendance history. The server checks admission first, then the most recent event. A guest already inside cannot enter again. Once an exit is recorded, the same pass works again.',
      ],
      [
        'Как проверить на одном пропуске',
        'How to test one pass',
        'В тестовом мероприятии одобрите заявку. На сканере последовательно отметьте вход, ещё один вход, выход и возвращение. В истории должны остаться три успешные операции. Отклонённое сканирование не должно менять положение гостя.',
        'Approve an application for a test event. Scan in twice, scan out, then scan in again. The history should contain three successful transitions. The rejected scan must leave the guest’s status unchanged.',
      ],
      [
        'Граница такой проверки',
        'What this test misses',
        'Последовательный тест пропустит проблему с двумя сканерами. В отдельной проверке стоит отправить два запроса на вход одновременно и убедиться, что успел пройти только один. Проверка последней отметки и запись новой должны согласовываться на сервере.',
        'A sequential test misses the case of two scanners. Send two simultaneous entry requests for one guest and check that only one succeeds. Reading the last entry and recording the next one must be coordinated on the server.',
      ],
    ],
  },
  {
    slug: 'viewer-cache',
    project: 'hoppo',
    title: ['Как не перепутать подборки двух зрителей', 'Keeping two viewers’ recommendations separate'],
    intro: [
      'Два зрителя на одном планшете открывают одну и ту же категорию. Для сервиса это похожие запросы, но выдача может отличаться.',
      'Two viewers on the same tablet open the same category. The requests look similar, yet the results can differ.',
    ],
    parts: [
      [
        'Что можно переиспользовать',
        'What can be reused',
        'В «Хоппо» готовая подборка на время сохраняется в кэше. Если тот же зритель повторно откроет её с теми же параметрами, сервис сможет отдать список без нового обращения к базе.',
        'Hoppo temporarily caches a prepared list of videos. When a viewer returns with the same parameters, the service can reuse the list without another database query.',
      ],
      [
        'Почему названия категории мало',
        'Why a category alone is insufficient',
        'Представим, что в ключе только раздел и номер страницы. Первый профиль заполнил кэш, второй выбрал тот же раздел и получил чужой результат. Поэтому в ключ входят профиль зрителя и параметры поиска. Само видео плеер получает отдельно, фрагментами по HLS.',
        'Imagine a key containing only a category and page number. The first profile primes the cache and the second gets its results. That is why the key includes the viewer profile and search parameters. The player retrieves the actual video separately in HLS segments.',
      ],
      [
        'Когда подборка устаревает',
        'When a list goes stale',
        'После изменения каталога связанные списки сбрасываются. Это особенно важно при удалении ролика. Иначе карточка останется в подборке, хотя воспроизвести её уже нельзя.',
        'Catalogue changes invalidate related lists. This matters when an editor removes a video. A stale card might still invite a viewer to play a video that is no longer available.',
      ],
      [
        'Проверка с двумя профилями',
        'A two-profile test',
        'Заведите два тестовых профиля с заведомо разными подборками. Откройте один раздел сначала в первом профиле, затем во втором и вернитесь к первому. Повторите после изменения каталога. Для каждого шага сравните идентификаторы роликов с ожидаемым списком.',
        'Create two test profiles with deliberately different selections. Open the same category in the first profile, switch to the second, then switch back. Repeat after a catalogue edit. At each step compare the video IDs with the expected list.',
      ],
    ],
  },
  {
    slug: 'payment-retry',
    project: 'uzorutum',
    title: [
      'Как учесть оплату один раз, если уведомлений два',
      'Counting a payment once when notifications arrive twice',
    ],
    intro: [
      'Покупатель оплатил заказ один раз. Сервер магазина дважды получил подтверждение. Что должно попасть в отчёт о продажах?',
      'A customer pays once. The store receives two notifications. What should the sales report contain?',
    ],
    parts: [
      [
        'Где появляется лишняя продажа',
        'Where a duplicate sale starts',
        'Если при каждом уведомлении прибавлять сумму к выручке, повторная доставка сообщения исказит отчёт. При этом у покупателя может быть одно списание, а в отчёте две продажи.',
        'Adding revenue on every notification makes the total depend on the number of deliveries. The buyer may see a single charge while the report shows two sales.',
      ],
      [
        'Что считать подтверждением',
        'What counts as confirmation',
        'В магазине «УзорУтум» сервер сверяет состояние операции с платёжной системой. Для учёта важен идентификатор подтверждённого платежа. Повторная сверка этой же операции не увеличивает сумму.',
        'In UzorUtum, the server checks the transaction with the payment provider. The confirmed payment ID is what matters for accounting. Checking that transaction again does not add revenue.',
      ],
      [
        'Проверка отчёта',
        'Checking the report',
        'Возьмём учебный заказ на 1 200 ₽. До оплаты выручка по нему нулевая. После первого подтверждения ожидаем 1 200 ₽. После второго уведомления и ручной сверки в отчёте по-прежнему должно быть 1 200 ₽.',
        'Take an illustrative order worth 1,200 rubles. Its revenue starts at zero and rises to 1,200 after confirmation. A second notification and a manual reconciliation should leave it at 1,200.',
      ],
      [
        'Что ещё проверить',
        'One more test',
        'Повторите сценарий с другим платежом на ту же сумму. Теперь итог должен вырасти. Так можно убедиться, что система различает две операции по идентификатору и не теряет вторую продажу из-за совпадения сумм.',
        'Repeat with a different payment of the same amount. The total must increase this time. That checks that distinct IDs are counted separately even when payment amounts match.',
      ],
    ],
  },
]
// URL, source directory, thumbnail, title pair, instruction pair, related project (if any).
export const demos = [
  [
    'events',
    'events',
    'desktop',
    ['Расписание конференции', 'Conference schedule'],
    ['Измените зал и проверьте программу глазами гостя.', 'Change a room and check the attendee view.'],
    'efestgame',
  ],
  [
    'media',
    'media',
    '01',
    ['Видеотека', 'Video library'],
    ['Остановите видео и смените профиль зрителя.', 'Pause a video and switch viewer profiles.'],
    'hoppo',
  ],
  [
    'shop',
    'shop',
    '01',
    ['Магазин украшений', 'Jewellery store'],
    [
      'Подберите размер кольца и сравните способы доставки.',
      'Choose a ring size and compare delivery options.',
    ],
    'uzorutum',
  ],
  [
    'commerce',
    'commerce',
    'desktop',
    ['Аналитика магазина', 'Sales dashboard'],
    ['Нажмите на дату графика, чтобы увидеть заказы за день.', 'Pick a date on the chart to see its orders.'],
    'uzorutum',
  ],
  [
    'order',
    'order',
    'receipt',
    ['Приёмка поставки', 'Goods receipt'],
    [
      'Сверьте накладную на 48 изделий с доставкой из 46.',
      'Compare 46 delivered items with an invoice for 48.',
    ],
    'ritvela',
  ],
  [
    'telegram',
    'tickets',
    '02',
    ['Поддержка в Telegram', 'Telegram support'],
    ['Создайте обращение и ответьте от имени оператора.', 'Open a ticket and reply as the operator.'],
  ],
  [
    'board',
    'board',
    'detail',
    ['Доска задач', 'Task board'],
    [
      'Перенесите задачу и посмотрите, как изменилась аналитика.',
      'Move a task and watch the sprint totals change.',
    ],
    'graia',
  ],
  [
    'import',
    'import',
    '01',
    ['Загрузка остатков', 'Stock import'],
    ['Загрузите один файл дважды и сравните результаты.', 'Import the same data twice and compare results.'],
  ],
  [
    'monitoring',
    'monitor',
    '01',
    ['Мониторинг сайта', 'Website monitoring'],
    [
      'Восстановите сервис и проверьте журнал инцидента.',
      'Restore the service and check the incident history.',
    ],
    'monitoring',
  ],
  [
    'deploy',
    'deploy',
    '02',
    ['Выпуск приложения', 'Application release'],
    [
      'Сравните успешный выпуск со сбоем проверки готовности.',
      'Compare a successful release with a failed readiness check.',
    ],
    'gitops',
  ],
  [
    'session',
    'session',
    '01',
    ['Восстановление формы', 'Form recovery'],
    ['Повторите вход и проверьте, остался ли черновик.', 'Sign back in to check that the draft survives.'],
  ],
]
