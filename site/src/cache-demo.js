function diagram(t) {
  return `<svg class="cache-demo-scene" viewBox="0 0 500 180" aria-hidden="true">
    <g fill="none" stroke="#1084e9">
      <path opacity=".7" d="M0 14H127L143 30H184M305 12H374L389 27H500M149 125H188L201 138H294L307 125H357"/>
      <path stroke-dasharray="3 5" d="M168 12V114M339 30V119M478 41V125H448"/>
      <path d="M163 24H173M168 19V29M334 110H344M339 105V115M473 56H483M478 51V61"/>
    </g>
    <path fill="#1084e9" d="M181 27h6v6h-6zM302 9h6v6h-6zM354 122h6v6h-6z"/>

    <g stroke-width="3" stroke="currentColor" fill="none">
      <path d="M192 75H161M170 66l-10 9 10 9"/>
      <path class="cache-demo-read" d="M358 75H310M319 66l-10 9 10 9"/>
    </g>

    <rect x="21" y="36" width="130" height="89" rx="10" fill="#04152f"/>
    <rect x="21" y="31" width="130" height="89" rx="10" fill="#fbfcff"/>
    <path stroke="#04152f" stroke-width="4" d="M63 42h29m4 0h12M30 108h31m4 0h7m17 0h24m4 0h14"/>
    <g class="cache-demo-first">
      <path fill="#1084e9" d="M30 52h53v47H30z"/>
      <circle cx="70" cy="64" r="7" fill="#fbfcff"/>
      <path fill="#011c51" d="M30 88l19-26 15 19 7-6 12 13v11H30z"/>
      <path fill="#78d9d8" d="M39 76l10-14 11 14-9-3-6 5-1-5zM89 52h53v47H89z"/>
      <path fill="#c77136" d="M95 79l21-23v23zM119 64l15 15h-15z"/>
      <path fill="#04152f" d="M94 81h43l-7 9h-28z"/>
      <path fill="#0865b8" d="M89 87q10-4 24 1t29-1v12H89z"/>
    </g>
    <g class="cache-demo-second">
      <path fill="#011c51" d="M30 52h53v47H30z"/>
      <path fill="#78d9d8" d="M47 82l10 6-16 4zM65 84l-3-12 11 3z"/>
      <path fill="#fbfcff" d="M46 78q11-23 30-21-1 20-23 28z"/>
      <circle cx="63" cy="69" r="5" fill="#1084e9"/>
      <path stroke="#fbfcff" stroke-width="2" d="M37 63h8m-4-4v8M68 90h8m-4-4v8"/>
      <path fill="#ffb283" d="M89 52h53v47H89z"/>
      <circle cx="103" cy="65" r="9" fill="#fbfcff"/>
      <path fill="#0865b8" d="M89 90l14-16 10 8 14-19 15 23v13H89z"/>
      <path fill="#04152f" d="M105 99l13-21h-7l10-16 11 16h-7l13 21z"/>
    </g>
    <path fill="#fbfcff" d="M34 83v12l10-6zm59 0v12l10-6z"/>
    <circle cx="34" cy="34" r="21" fill="currentColor" stroke="#04152f" stroke-width="3"/>
    <circle cx="34" cy="29" r="7" fill="#04152f"/>
    <path fill="#04152f" d="M21 46a14 10 0 0 1 26 0 18 18 0 0 1-26 0Z"/>

    <path stroke="#b7e6fb" stroke-width="6" d="M224 19v110m17 0V19m18 0v110m17 0V19M196 48h108m0 18H196m0 18h108m0 18H196"/>
    <rect x="205" y="28" width="90" height="93" rx="8" fill="#1084e9"/>
    <rect x="211" y="34" width="78" height="81" rx="4" fill="#04152f"/>
    <g font-family="Cloick, Arial, sans-serif" font-size="22">
      <rect x="217" y="40" width="66" height="31" rx="4" fill="#78d9d8"/>
      <text x="225" y="63" fill="#04152f">A</text>
      <path fill="#04152f" d="M260 47v17l14-8.5z"/>
      <rect class="cache-demo-empty" x="217" y="78" width="66" height="31" rx="4" stroke="#1084e9" stroke-width="2" stroke-dasharray="5 4"/>
      <g class="cache-demo-filled">
        <rect x="217" y="78" width="66" height="31" rx="4" fill="#ffb283"/>
        <text x="225" y="101" fill="#04152f">${t('Б', 'B')}</text>
        <path fill="#04152f" d="M260 85v17l14-8.5z"/>
      </g>
    </g>

    <g class="cache-demo-db">
      <path fill="#0865b8" d="M367 44h94v60a47 16 0 0 1-94 0z"/>
      <path fill="#1084e9" d="M367 44h62v75q-53 4-62-15z"/>
      <path stroke="#04152f" stroke-width="3" fill="none" d="M367 64a47 16 0 0 0 94 0m-94 20a47 16 0 0 0 94 0"/>
      <ellipse cx="414" cy="44" rx="47" ry="16" fill="#b7e6fb"/>
      <ellipse cx="414" cy="44" rx="30" ry="8" fill="#1084e9"/>
      <path stroke="#fbfcff" stroke-width="4" d="M385 67l16 3m-16 17 16 3m-16 17 16 3"/>
      <circle cx="447" cy="106" r="6" fill="#ffb283" stroke="#04152f" stroke-width="2"/>
    </g>
    <g text-anchor="middle" fill="#fbfcff">
      <text class="cache-demo-profile" x="85" y="160">${t('Профиль А', 'Profile A')}</text>
      <text x="250" y="160">${t('Кэш', 'Cache')}</text>
      <text x="414" y="160">${t('Чтений БД', 'DB reads')} <tspan class="cache-demo-count" fill="#78d9d8">1</tspan></text>
    </g>
  </svg>`
}

export function cacheDemo(lang) {
  const t = (ru, en) => (lang === 'en' ? en : ru)
  const copy = {
    profiles: t(['Профиль А', 'Профиль Б'], ['Profile A', 'Profile B']),
    reads: t('Чтений БД', 'DB reads'),
    database: t('Из базы данных', 'From the database'),
    cache: t('Из кэша', 'From the cache'),
    first: t('Подборка А теперь в кэше.', 'The list for A is now cached.'),
    repeat: t('Те же ролики без запроса к БД.', 'Same videos, no new DB read.'),
    second: t('У профиля Б своя подборка.', 'Profile B has its own list.'),
    saved: t(
      ['У профиля А прежние ролики.', 'У профиля Б прежние ролики.'],
      ['The original list for profile A.', 'The original list for profile B.'],
    ),
    again: t('Открыть снова', 'Open again'),
    switchTo: t(['К профилю А', 'К профилю Б'], ['Switch to A', 'Switch to B']),
  }

  return `<div class="cache-demo model" role="group" aria-label="${t('Кэш видеоподборок Хоппо', 'Hoppo video list cache')}">
    <div class="model-head">
      <span>${t('Учебная модель', 'Interactive example')}</span>
      <button type="button" class="model-reset" aria-label="${t('Сбросить модель кэша', 'Reset cache example')}" hidden>
        <svg viewBox="0 0 20 20" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M3 3v6h6M3 9a7 7 0 1 1 1 5"/></svg>${t('Сбросить', 'Reset')}
      </button>
    </div>
    ${diagram(t)}
    <div class="model-foot">
      <div role="status" aria-live="polite" aria-atomic="true">
        <strong>${t('Подборка профиля А', 'Videos for profile A')}</strong>
        <span>${t('У каждого профиля своя подборка. При первом открытии она берётся из базы, затем из кэша.', 'Each profile has its own list. The first visit loads it from the database. Later visits use the cache.')}</span>
        <span class="cache-demo-stats"></span>
      </div>
      <button type="button" class="model-action" hidden></button>
    </div>
    <script>
      (() => {
        const demo = document.currentScript.parentElement
        const copy = ${JSON.stringify(copy)}
        const action = demo.querySelector('.model-action')
        const reset = demo.querySelector('.model-reset')
        const status = demo.querySelector('[role="status"]')
        const cached = new Set()
        let next
        function show(profile) {
          const hit = cached.has(profile)
          cached.add(profile)
          const name = copy.profiles[profile]
          demo.dataset.source = hit ? 'cache' : 'db'
          demo.dataset.profile = profile
          demo.dataset.reads = cached.size
          demo.querySelector('.cache-demo-profile').textContent = name
          demo.querySelector('.cache-demo-count').textContent = cached.size
          status.firstElementChild.textContent = hit ? copy.cache : copy.database
          status.querySelector('span').textContent = hit
            ? (cached.size === 1 ? copy.repeat : copy.saved[profile])
            : (profile === 0 ? copy.first : copy.second)
          status.lastElementChild.textContent = name + '. ' + copy.reads + ' ' + cached.size + '.'
          next = cached.size === 1 && !hit ? profile : 1 - profile
          action.textContent = next === profile ? copy.again : copy.switchTo[next]
        }
        action.onclick = () => show(next)
        reset.onclick = () => {
          cached.clear()
          show(0)
        }
        show(0)
        action.hidden = reset.hidden = false
      })()
    </script>
  </div>`
}
