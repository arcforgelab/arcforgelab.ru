import { contact, github, gitlab, homeOrigin, techOrigin, telegram } from './domains.js'
import { byId } from './state.js'

// Periods below belong to projects. Do not infer employment dates from them.
export function career(lang) {
  const en = lang === 'en'
  const t = (ru, english) => (en ? english : ru)
  function project(id, text, title) {
    const p = byId(id)
    const first = p.years[0]
    const last = p.years.at(-1)
    return {
      id,
      title: title || p.title[Number(en)],
      text,
      period: first === last ? String(first) : first + '–' + last,
      link: techOrigin + '/' + lang + '/work/' + id + '/',
    }
  }

  return {
    name: t('Илья Христофоров', 'Ilya Khristoforov'),
    location: t('Якутск, Россия', 'Yakutsk, Russia'),
    job: t('Старший разработчик', 'Senior Software Developer'),
    employer: 'SmartOm',
    position: t('Старший разработчик в SmartOm', 'Senior Software Developer at SmartOm'),
    specialty: t('Серверная разработка и инфраструктура', 'Backend engineering and infrastructure'),
    intro: t(
      'В коммерческой разработке с 2022 года. Проектирую API и модели данных, автоматизирую выпуск приложений и разбираю сбои в работающих системах.',
      'I’ve been building software professionally since 2022. I design APIs and data models, automate deployments and investigate production incidents.',
    ),
    skills: [
      [t('Серверная часть', 'Backend'), 'TypeScript, Bun, Elysia, REST, OpenAPI'],
      [t('Данные и очереди', 'Data and messaging'), 'PostgreSQL, Redis, RabbitMQ, S3'],
      [t('Инфраструктура', 'Infrastructure'), 'Docker, Kubernetes, GitLab CI/CD, Grafana, Loki, Tempo'],
    ],
    work: [
      project(
        'graia',
        t(
          'Разработал совместное редактирование статей на Yjs и публикацию по расписанию. Авторы могут править общий черновик до выпуска, а читатели видят последнюю опубликованную версию.',
          'Built collaborative editing with Yjs and scheduled publishing. Authors can keep editing a shared draft while readers see the last published version.',
        ),
      ),
      project(
        'smartom',
        t(
          'Настроил выпуск сайта и API. Отдельный тест имитирует сбой резервного копирования и проверяет, что миграция базы не запустилась.',
          'Automated website and API releases. A test simulates backup failure and verifies that the database migration never starts.',
        ),
        t('Контроль выпуска', 'Release checks'),
      ),
      project(
        'hoppo',
        t(
          'Разрабатывал API видеоплатформы на якутском языке. Разделил кэш подборок по профилям и фильтрам, настроил доставку видео из S3 по HLS.',
          'Developed APIs for a Sakha-language video platform. Keyed cached lists by viewer and filters, and set up HLS streaming from S3.',
        ),
      ),
      project(
        'monitoring',
        t(
          'Связал метрики, журналы и трассировки запросов. От жалобы пользователя можно перейти к конкретному запросу, фоновому заданию или ответу внешнего сервиса.',
          'Connected metrics, logs and traces so the team can follow a user report to an API request, a background job or an external service response.',
        ),
      ),
    ],
    projects: [
      project(
        'efestgame',
        t(
          'Спроектировал архитектуру и API для организаторов фестивалей. Сервис проверяет допуск и историю проходов. После выхода можно вернуться с тем же билетом.',
          'Designed the architecture and APIs for festival organisers. The service checks approval and the entry log so guests can return with the same pass after leaving.',
        ),
      ),
      project(
        'uzorutum',
        t(
          'Разрабатывал API магазина и интеграции с платёжным сервисом. Повторные уведомления об одной оплате не увеличивают сумму в отчёте.',
          'Built store APIs and payment integrations. Repeated notifications for the same payment do not inflate reported revenue.',
        ),
      ),
      project(
        'oneself',
        t(
          'Разрабатывал профили, чат и веб-клиент для поиска специалистов. Заказчик может найти исполнителя и обсудить условия в одном приложении.',
          'Built profiles, chat and the web client for a services marketplace. Customers can find a specialist and discuss terms in one app.',
        ),
      ),
    ],
    events: [
      {
        title: 'DriveeCon',
        date: t('Апрель 2026', 'April 2026'),
        text: t(
          'Выступил с докладом «От ручной инфраструктуры к автономной эксплуатации: как мы строим платформу Solomon».',
          'Spoke about building Solomon and moving from manual infrastructure management to autonomous operations.',
        ),
        link: 'https://driveecon.ru/#speakers',
        label: t('Спикеры · трек «Данные»', 'Speakers · Data track'),
      },
      {
        title: 'HACK-the-ICE 8.0',
        date: t('Декабрь 2026', 'December 2026'),
        text: t('Был экспертом хакатона.', 'Served as a hackathon expert.'),
        link: 'https://tpykt.ru/2026/11/18/hack-the-ice-8-0-pora-rastopit-lyod-svezhimi-ideyami/',
        label: t('О хакатоне', 'About the event'),
      },
    ],
    github,
    gitlab,
    telegram,
    contact,
    home: homeOrigin + '/' + lang + '/',
    file: 'Ilya-Khristoforov-' + lang + '.pdf',
  }
}
