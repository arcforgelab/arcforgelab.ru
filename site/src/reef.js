// Under the ice. Water, cut-paper shelves and two quiet beds of seaweed.

let serial = 0
export function reefScene(narrow = false) {
  const w = narrow ? 400 : 1200,
    h = narrow ? 630 : 680
  const prefix = 'reef-' + ++serial + '-'
  const ink = '#031932',
    night = '#04152c',
    tide = '#0c4663',
    glint = '#a9e8df'
  const path = (fill, d, opacity = 1) => '<path fill="' + fill + '" d="' + d + '" opacity="' + opacity + '"/>'
  const group = (body, transform, opacity = 1) =>
    '<g transform="' + transform + '" opacity="' + opacity + '">' + body + '</g>'
  const at = (body, x, y, size = 1, angle = 0) =>
    group(body, 'translate(' + x + ' ' + y + ') rotate(' + angle + ') scale(' + size + ')')
  const dot = (x, y, r, color, a = 1) =>
    '<circle cx="' + x + '" cy="' + y + '" r="' + r + '" fill="' + color + '" opacity="' + a + '"/>'
  const ref = (name) => 'url(#' + prefix + name + ')'
  const gradient = (name, stops) =>
    '<linearGradient id="' +
    prefix +
    name +
    '" x2="0" y2="1">' +
    stops
      .map(
        ([offset, color, opacity]) =>
          '<stop offset="' + offset + '" stop-color="' + color + '" stop-opacity="' + opacity + '"/>',
      )
      .join('') +
    '</linearGradient>'
  const screen = (name, size, radius, color) =>
    '<pattern id="' +
    prefix +
    name +
    '" width="' +
    size +
    '" height="' +
    size +
    '" patternUnits="userSpaceOnUse" patternTransform="rotate(-24)">' +
    dot(1, 1, radius, color) +
    '</pattern>'
  const definitions =
    '<defs>' +
    gradient('depth', [
      [0, '#075680', 1],
      [0.22, '#06466f', 1],
      [0.59, '#06315a', 1],
      [1, '#052144', 1],
    ]) +
    gradient('light', [
      [0, '#6ecfdb', 0.14],
      [0.44, '#55bcd4', 0.048],
      [1, '#4ba8cb', 0],
    ]) +
    screen('pale', 4.5, 0.9, glint) +
    screen('shade', 4, 0.85, night) +
    '</defs>'

  // The surface is a narrow strip and a few slivers of light in the current.
  const canopy =
    path(
      '#0f7498',
      'M0 0H1200V82C1131 48 1066 35 1015 35C914 36 843 59 692 39C481 11 410 41 324 40C209 38 147 9 0 91Z',
      0.61,
    ) +
    path(
      '#2994ad',
      'M0 0H1200V59C1141 36 1069 20 979 26C869 31 815 48 684 28C554 8 434 16 364 30C268 48 157 2 0 69Z',
      0.66,
    ) +
    path(
      '#59b8c3',
      'M0 0H1200V36C1108 9 1032 15 929 22C766 34 765 19 677 13C538 4 460 7 375 19C253 37 191-7 0 51Z',
      0.67,
    ) +
    path('#a8dfd6', 'M0 0H295C195 11 124 4 0 32ZM778 0H1200V20C1068-2 952 28 778 0Z', 0.9) +
    path('#d8efe6', 'M0 0H156L113 5L107 10L48 8L0 17ZM984 0H1200V9L1132 5L1069 9L1095 3Z', 0.95) +
    path(
      ref('shade'),
      'M0 46Q103 4 258 19Q98 15 0 65ZM769 26Q831 35 933 23Q842 42 769 26ZM1032 26Q1133 25 1200 53V68Q1138 37 1032 26Z',
      0.23,
    ) +
    path(
      glint,
      'M18 54Q82 30 126 30Q74 35 18 54ZM93 29L145 20L176 20ZM244 17L308 22L334 20L295 25ZM358 30Q394 22 454 22L387 26ZM638 19L729 29L684 21ZM748 40Q810 45 864 37Q826 47 748 40ZM974 14L1060 10L1023 14ZM1085 31Q1151 40 1198 63Q1165 43 1085 31Z',
      0.75,
    )
  const light =
    path(
      ref('light'),
      'M58 26H179L53 289H0V143ZM206 26H237L121 246ZM250 21H419L197 403H104ZM467 13H537L386 297ZM916 23H997L1042 310H1001ZM1027 21H1101L1200 197V320ZM1136 28H1185L1200 119Z',
      0.57,
    ) +
    path(
      ref('light'),
      'M27 37H66L0 207V119ZM149 36H181L47 239ZM536 14H565L367 420ZM749 30H825L848 328ZM989 24H1023L1122 310Z',
      0.36,
    )
  let water = '<rect width="' + w + '" height="' + h + '" fill="' + ref('depth') + '"/>'
  water += group(light, 'scale(' + w / 1200 + ' ' + (narrow ? 0.8 : 1) + ')')
  water += group(canopy, 'scale(' + w / 1200 + ' ' + (narrow ? 0.69 : 1) + ')')

  // Deterministic microparticles. Leave open space behind labels and lines.
  let seed = 739
  const rand = () => (seed = (seed * 16807) % 2147483647) / 2147483647
  let grains = ''
  for (let i = 0; i < (narrow ? 61 : 157); i++) {
    const edge = i % 3 === 0
    const u = edge ? rand() * 0.08 + (i % 2 ? 0.92 : 0) : rand()
    grains += dot(
      Math.round(u * w),
      Math.round(45 + rand() * (h - 85)),
      (0.4 + rand() * (edge ? 1.05 : 0.73)).toFixed(2),
      edge ? '#acdeda' : '#94cbd8',
      (0.13 + rand() * (edge ? 0.33 : 0.17)).toFixed(2),
    )
  }

  const shoal = (fish, color) =>
    fish
      .map(([x, y, s, r]) =>
        at(path(color, 'M-12-4L-7-.7C-2-4 6-4 11-1C6 2-2 3-7 .8L-12 4L-11 0Z'), x, y, s, r),
      )
      .join('')
  const minnows = shoal(
    [
      [11, 26, 0.42, -14],
      [24, 14, 0.65, -24],
      [41, 23, 0.5, -14],
      [51, 8, 0.89, -21],
      [73, 15, 0.51, -18],
      [82, -4, 0.68, -13],
      [33, 37, 0.35, -15],
    ],
    '#a7d8d8',
  )
  const fry = shoal(
    [
      [13, 20, 0.56, 12],
      [23, 10, 0.38, 5],
      [43, 7, 0.7, 15],
      [37, 24, 0.54, 9],
      [56, 32, 0.43, 3],
      [60, 16, 0.62, 10],
    ],
    '#85ccce',
  )
  const schools =
    group(
      minnows,
      'translate(' + (narrow ? 1 : 17) + ' ' + (narrow ? 96 : 102) + ') scale(' + (narrow ? 0.59 : 1) + ')',
      0.65,
    ) +
    group(
      fry,
      'translate(' + w + ' ' + (narrow ? 451 : 486) + ') scale(' + (narrow ? '-.60 .60' : '-1 1') + ')',
      0.6,
    ) +
    (narrow ? '' : group(minnows, 'translate(1170 60) scale(-.72 .72)', 0.33))

  // Seabed cut in three overlapping planes. The horizon recedes in the middle.
  const floor =
    path(
      '#0d4464',
      'M0 552Q39 549 89 582L138 598L169 621Q233 640 317 630C434 617 511 669 631 654C752 639 791 631 898 636Q1000 641 1058 611L1104 594L1137 565L1200 540V680H0Z',
      0.6,
    ) +
    path(
      '#0a3858',
      'M0 569L36 570L76 604L122 612L163 633Q243 630 342 648L428 658Q515 670 598 664L717 653Q802 642 910 654Q989 649 1063 620L1104 611L1131 591L1200 559V680H0Z',
    ) +
    path(
      ref('pale'),
      'M0 558L35 566L76 604L119 612L160 636L67 630L0 596ZM1063 620L1104 610L1131 591L1200 553V606L1096 625Z',
      0.18,
    ) +
    path(
      ink,
      'M0 598C84 576 134 653 249 648L296 652Q430 665 551 670Q742 658 806 665C931 678 988 624 1084 630L1152 597L1200 588V680H0Z',
    ) +
    path(
      '#155476',
      'M0 594L50 592L84 600L111 616L57 604L77 612L16 606ZM992 643L1030 629L1092 623L1168 583L1200 581V590L1140 609L1099 627L1048 632Z',
    ) +
    path(
      night,
      'M0 634L52 622L94 631L132 654L243 668L365 680H0ZM751 680Q898 660 964 667L1012 651Q1093 651 1200 603V680Z',
    ) +
    path(
      '#18537a',
      'M186 655L242 651L268 654L215 653ZM311 656L368 659L383 663ZM783 652L836 649L868 654ZM903 662L927 655L954 655ZM1010 648L1072 633L1039 645Z',
      0.7,
    )
  const seabed = group(
    floor,
    'translate(0 ' + h + ') scale(' + w / 1200 + ' ' + (narrow ? 0.66 : 1) + ') translate(0 -680)',
  )

  const frond = (a, b) =>
    path(a, 'M0 0C-23-37 11-39-6-71C-17-90-7-108 8-120C-3-94 16-86 13-66C11-45-3-28 9 0Z') +
    path(b, 'M4 0C-16-46 20-43-1-86Q-5-99 6-113Q-4-96 4-84C21-55-6-36 6-4Z', 0.6)
  const kelp = (a, b) => {
    const leaf = frond(a, b)
    return (
      at(leaf, -4, 5, 0.82, -29) +
      at(leaf, 9, 0, 0.84, 24) +
      at(leaf, 3, 6, 1.17, 6) +
      at(leaf, 18, 5, 0.62, 48) +
      at(leaf, -10, 4, 0.55, -51)
    )
  }
  const fern = (a, b) =>
    path(
      a,
      'M-4 2Q-19-29-2-63Q13-93 9-112Q16-97 3-66Q-12-29 2 2Z M-8-30Q-35-36-31-61Q-21-46-8-30ZM-8-21Q4-49 23-47Q19-30-8-21ZM-5-47Q-29-60-25-83Q-15-64-5-47ZM-3-53Q7-74 28-72Q23-59-3-53ZM4-74Q-13-87-10-104Q3-99 4-74ZM7-84Q13-106 30-104Q25-91 7-84Z',
    ) + path(b, 'M-5-9Q-13-31 0-59Q-9-32-5-9ZM-4-26L17-43L1-27ZM5-59L19-68L11-60Z')
  const coral =
    path(
      '#b86662',
      'M-5 3Q-2-19-6-28C-10-38-23-30-28-40Q-33-49-39-50C-48-52-48-58-44-58Q-38-54-31-55C-26-55-33-70-28-70Q-24-70-24-59L-23-46Q-22-38-10-40Q-6-43-11-54Q-17-64-15-77Q-13-82-11-77L-8-64Q-5-59 0-68L3-82Q6-85 7-79Q7-68-2-60Q-6-56-2-46L1-34Q3-30 9-37Q14-45 11-53T14-58L18-47Q24-48 26-58Q28-67 31-62Q33-46 21-41Q15-39 13-29Q13-25 23-29Q34-35 36-47Q37-52 40-48L39-38Q46-39 49-46Q55-49 52-41Q48-33 38-32Q33-32 30-26Q23-18 11-21Q3-22 4 4Z',
    ) +
    path(
      '#ed9273',
      'M-23-46Q-17-32-9-40L-5-29ZM-13-68Q-16-83-12-77ZM5-35Q12-37 13-48Q17-37 5-35ZM19-42Q31-50 29-59Q35-48 19-42ZM6-21Q19-19 31-27Q23-17 6-21Z',
    )
  const left =
    at(kelp('#09526b', '#1c7181'), 17, -72, 0.91, -6) +
    at(fern('#187888', '#469c9f'), 57, -59, 0.77, 10) +
    at(kelp('#0c405d', '#14677e'), 91, -42, 0.57, 22) +
    at(coral, 110, -28, 0.66, 13) +
    at(kelp('#031c36', '#164259'), 16, -35, 0.88, -6) +
    path(night, 'M-5-55L22-64L63-48L82-34L109-36L140-25L162-11L226 0H-5Z') +
    path(tide, 'M0-55L22-64L65-47L41-49L29-56L5-47ZM75-34L111-36L136-24L113-29L109-25Z') +
    path(ref('pale'), 'M0-46L23-56L63-38L39-20L0-15Z', 0.23) +
    at(fern('#0c475b', '#296778'), 45, 6, 0.56, 28)
  const right =
    at(kelp('#0d4865', '#13627c'), 11, -81, 0.97, -5) +
    at(fern('#196275', '#379197'), 66, -63, 0.78, 12) +
    at(kelp('#092c49', '#114963'), 86, -44, 0.64, 17) +
    at(coral, 40, -47, 0.94, -4) +
    at(fern('#0a5265', '#237f83'), 145, -25, 0.52, 23) +
    path(night, 'M-2-62L24-68L73-54L102-33L158-31L195-13Q252-12 325 0H-2Z') +
    path('#11425d', 'M0-60L21-69L73-54L108-30L54-46L66-50L28-58L13-51ZM95-32L162-31L203-11L156-24L144-17Z') +
    path(ref('pale'), 'M-3-50L30-56L82-39L56-18L0-9ZM83-26L152-25L179-14L119-14Z', 0.22) +
    at(kelp('#09324d', '#13546a'), 1, 7, 0.64, 24)
  const s = narrow ? 0.49 : 1
  const garden =
    at(left, 0, h, s) + group(right, 'translate(' + w + ' ' + h + ') scale(' + -s + ' ' + s + ')')
  return (
    '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ' +
    w +
    ' ' +
    h +
    '" preserveAspectRatio="none" aria-hidden="true">' +
    definitions +
    water +
    grains +
    schools +
    seabed +
    garden +
    '</svg>'
  )
}
