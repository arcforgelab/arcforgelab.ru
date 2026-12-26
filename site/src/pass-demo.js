const gate = `<svg class="pass-demo-scene" viewBox="0 0 500 180" aria-hidden="true">
  <g fill="none" stroke="#1084e9">
    <path opacity=".65" d="M0 28H50L66 12H128M193 157H263L275 145H500M291 158V12M494 39H440L422 21H388"/>
    <path stroke-dasharray="3 5" d="M159 161H23V40M470 55V15M284 33H370"/>
    <path d="M18 161H28M23 156V166M286 145H296M467 145H477M472 140V150M465 21H475M470 16V26"/>
  </g>
  <path fill="#1084e9" d="M125 9h6v6h-6zM190 154h6v6h-6zM385 18h6v6h-6z"/>
  <g transform="rotate(-9 126 92)">
    <path fill="#04152f" opacity=".6" d="M27 48h204v104H27z"/>
    <path fill="#fbfcff" d="M24 40H228V81a11 11 0 0 0 0 22V144H24V103a11 11 0 0 0 0-22Z"/>
    <path fill="#c77136" d="M24 40H81V144H24V103a11 11 0 0 0 0-22Z"/>
    <path fill="#fbfcff" d="M56 73l5 13 14 1-11 9 4 14-12-8-12 8 4-14-11-9 14-1Z"/>
    <path stroke="#04152f" stroke-width="1.5" stroke-dasharray="4 4" d="M178 40V144"/>
    <g fill="#04152f" text-anchor="middle" font-family="Cloick, Arial, sans-serif">
      <text x="129" y="79" font-size="14">E-festgame</text>
      <text x="129" y="117" font-size="33">#042</text>
    </g>
    <path stroke="#04152f" stroke-width="2" d="M188 53v76m4 0V53m10 0v76m7 0V53m4 0v76"/>
    <path stroke="#04152f" stroke-width="4" d="M197 53v76m9 0V53"/>
    <path class="pass-demo-scan" stroke="currentColor" stroke-width="3" d="M185 51v80"/>
  </g>

  <g stroke="currentColor" stroke-width="2.5" fill="none">
    <path d="M237 76h51" stroke-dasharray="5 5"/>
    <path d="M278 68l9 8-9 8"/>
  </g>
  <path fill="#04152f" d="M277 145l52-30h171l-52 30Z"/>
  <path fill="currentColor" d="M366 131l24-12 24 12h-12l-12-6-12 6zm0 13 24-12 24 12h-12l-12-6-12 6Z"/>
  <path fill="#0865b8" d="M441 64l30-10 16 1v80l-16 10h-30Z"/>
  <path fill="#1084e9" d="M441 64h30v81h-30Z"/>
  <path fill="#b7e6fb" d="M441 64l16-10h30l-16 10Z"/>
  <path fill="#04152f" d="M441 132h30v6h-30Z"/>
  <path fill="currentColor" d="M441 70h30v5h-30Z"/>
  <path fill="#0865b8" d="M300 44l18-10h44v101l-18 10h-44Z"/>
  <path fill="#1084e9" d="M300 44h44v101h-44Z"/>
  <path fill="#d4f4f4" d="M300 44l18-10h44l-18 10Z"/>
  <path fill="#04152f" d="M300 132h44v6h-44Z"/>
  <path stroke="#04152f" stroke-width="2" d="M307 113h15m-15 5h15m-15 5h15"/>
  <rect x="306" y="51" width="32" height="31" rx="4" fill="#04152f"/>
  <g stroke="currentColor" stroke-width="3.5" fill="none">
    <path class="pass-demo-wait" d="M313 66h4m3 0h4m3 0h4"/>
    <path class="pass-demo-check" d="M313 66l6 6 12-12"/>
    <path class="pass-demo-cross" d="M315 59l14 14m0-14-14 14"/>
  </g>
  <g class="pass-demo-bar">
    <path fill="#04152f" d="M331 90h115v15H331Z"/>
    <path fill="#fbfcff" d="M331 88h115v14H331Z"/>
    <path fill="#c77136" d="M350 102l8-14h12l-8 14Zm26 0 8-14h12l-8 14Zm26 0 8-14h12l-8 14Z"/>
  </g>
  <circle cx="331" cy="95" r="10" fill="#04152f"/>
  <circle cx="331" cy="95" r="4" fill="currentColor"/>
</svg>`

export function passDemo(lang) {
  const t = (ru, en) => (lang === 'en' ? en : ru)
  const steps = t(
    [
      ['ready', 'Гость у входа', 'Попробуйте пройти дважды.', 'Предъявить билет'],
      ['open', 'Вход разрешён', 'Проверьте тот же билет ещё раз.', 'Предъявить снова'],
      ['duplicate', 'Вход отклонён', 'Гость уже внутри.', 'Отметить выход'],
      ['exit', 'Выход отмечен', 'Теперь можно войти снова.', 'Войти снова'],
      ['open', 'Вход разрешён', 'Тот же билет сработал снова.', 'Предъявить снова'],
    ],
    [
      ['ready', 'At the gate', 'Try to enter twice.', 'Scan ticket'],
      ['open', 'Entry granted', 'Try the same ticket again.', 'Scan again'],
      ['duplicate', 'Entry denied', 'The guest is already inside.', 'Record exit'],
      ['exit', 'Exit recorded', 'The ticket is valid again.', 'Re-enter'],
      ['open', 'Re-entry granted', 'The same ticket worked again.', 'Scan again'],
    ],
  )

  return `<div class="pass-demo model" role="group" aria-label="${t('Проверка билета E-festgame № 042', 'E-festgame ticket #042 check')}">
    <div class="model-head">
      <span>${t('Учебная модель', 'Interactive example')}</span>
      <button type="button" class="model-reset" aria-label="${t('Сбросить модель билета', 'Reset ticket example')}" hidden>
        <svg viewBox="0 0 20 20" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M3 3v6h6M3 9a7 7 0 1 1 1 5"/></svg>${t('Сбросить', 'Reset')}
      </button>
    </div>
    ${gate}
    <div class="model-foot">
      <div role="status" aria-live="polite" aria-atomic="true">
        <strong>${t('Билет № 042', 'Ticket #042')}</strong>
        <span>${t('Первый вход разрешён. Пройти по тому же билету снова можно только после отметки о выходе.', 'The first scan grants entry. The same ticket can only be used again after an exit is recorded.')}</span>
      </div>
      <button type="button" class="model-action" hidden></button>
    </div>
    <script>
      (() => {
        const demo = document.currentScript.parentElement
        const steps = ${JSON.stringify(steps)}
        const action = demo.querySelector('.model-action')
        const reset = demo.querySelector('.model-reset')
        const status = demo.querySelector('[role="status"]')
        let index
        function show(step) {
          index = step
          const [state, title, hint, label] = steps[step]
          demo.dataset.state = state
          status.firstElementChild.textContent = title
          status.lastElementChild.textContent = hint
          action.textContent = label
        }
        action.onclick = () => show(index === steps.length - 1 ? 2 : index + 1)
        reset.onclick = () => show(0)
        show(0)
        action.hidden = reset.hidden = false
      })()
    </script>
  </div>`
}
