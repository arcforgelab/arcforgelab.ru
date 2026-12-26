import { plate } from './plates.js'

const dk = '#04152f',
  nav = '#0b3878',
  bl = '#0865b8',
  lt = '#1084e9',
  mint = '#78d9d8',
  white = '#fbfcff',
  pale = '#d4f4f4',
  copper = '#c77136',
  pink = '#ecab7e'
const path = (color, d, attrs = '') => `<path fill="${color}" d="${d}" ${attrs}/>`
const rect = (color, x, y, w, h, r = 0) =>
  `<rect fill="${color}" x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}"/>`
const circle = (color, x, y, r) => `<circle fill="${color}" cx="${x}" cy="${y}" r="${r}"/>`
const place = (body, x = 0, y = 0, angle = 0, s = 1) =>
  `<g transform="translate(${x} ${y}) rotate(${angle}) scale(${s})">${body}</g>`
const stroke = (color, d, width = 1.5, attrs = '') =>
  path('none', d, `stroke="${color}" stroke-width="${width}" ${attrs}`)
const many = (n, f) => Array.from({ length: n }, (_, i) => f(i)).join('')
const gull = (x, y, s = 1, col = dk) =>
  place(path(col, 'M-18 -3Q-7 -3 0 2Q8 -6 17 -6Q7 -2 1 6Q-8 -1 -18 -3'), x, y, 0, s)
const stars = (x, y, f = white, s = 1) =>
  place(path(f, 'M0 -15Q1 -1 14 0Q1 1 0 14Q-1 1 -14 0Q-1 -1 0 -15'), x, y, 0, s)
const page = (color, rules, detail = true) =>
  rect(color, 0, 0, 112, 146, 3) +
  rect(rules, 13, 17, 38, 7) +
  many(4, (i) => rect(rules, 13, 34 + i * 8, i === 3 ? 58 : 82, 2)) +
  (detail
    ? rect(pale, 13, 76, 86, 55) +
      circle(copper, 75, 95, 12) +
      path(bl, 'M13 124L44 92L66 115L80 104L99 127V131H13Z')
    : many(4, (i) => rect(rules, 13, 76 + i * 8, 70, 2)))

const scenes = {
  graia: (pat) =>
    rect('#86cfc7', 0, 0, 480, 240) +
    circle('#bde7db', 115, 13, 182) +
    path(pat, 'M72 0Q161 28 303 7T500 144L494 0Z') +
    path(bl, 'M0 131Q104 92 230 145T500 42V255H0Z') +
    path(dk, 'M0 176Q136 115 323 200Q388 228 505 154V253H0Z') +
    place(page(nav, mint, false), 110, 94, -26) +
    place(page(copper, dk, false), 255, 25, 18) +
    place(page(white, dk), 166, 41, -7) +
    place(path(dk, 'M0 0L49 33L27 35L15 58Z') + path(white, 'M0 0L30 33L28 35L15 58Z'), 346, 123, -15, 0.75) +
    stars(79, 68) +
    stars(392, 90, white, 0.65) +
    stars(152, 32, dk, 0.55) +
    stroke(white, 'M-23 63Q65 180 154 127', '1.8', 'stroke-dasharray="4 5"'),
  ritvela: (pat) =>
    rect('#f9b699', 0, 0, 480, 240) +
    circle(white, 344, 88, 68) +
    path(copper, 'M0 121L102 73L231 139L287 98L368 130L480 81L492 253H0Z') +
    path(pat, 'M290 131L480 81V212H212Z') +
    rect(dk, 116, 105, 200, 83) +
    path(white, 'M111 111L176 76V112L243 76V112L311 76V181H111Z') +
    rect(dk, 131, 43, 15, 60) +
    rect(bl, 150, 64, 14, 30) +
    rect(white, 135, 49, 7, 5) +
    many(
      3,
      (i) =>
        rect(bl, 126 + 64 * i, 120, 45, 14) +
        rect(dk, 126 + 64 * i, 148, 34, 31) +
        rect(white, 148 + 64 * i, 120, 3, 14),
    ) +
    path(mint, 'M-4 149Q142 139 258 169T492 136V240H-4Z') +
    path(bl, 'M-3 162Q115 150 281 192T490 145V251H-4Z') +
    path(dk, 'M-9 187Q108 164 292 213T483 170V251H-3Z') +
    place(
      rect(white, 0, 0, 67, 34) +
        path(dk, 'M69 8h20l14 16v10H69Z') +
        path(mint, 'M75 12h12l8 10H75Z') +
        circle(dk, 15, 34, 9) +
        circle(dk, 84, 34, 9) +
        circle(white, 15, 34, 3) +
        circle(white, 84, 34, 3) +
        rect(copper, 8, 13, 32, 7),
      276,
      138,
      5,
    ) +
    gull(220, 41, 0.75) +
    gull(248, 30, 0.5),
  efestgame: (pat) =>
    rect('#0e4ea2', 0, 0, 480, 240) +
    circle(dk, 390, 211, 185) +
    circle(lt, 102, 8, 144) +
    path(pat, 'M-5 0L205 240H-10Z') +
    stars(74, 104) +
    stars(399, 56, mint, 0.8) +
    stars(427, 125, copper, 1.3) +
    stars(99, 190, copper, 0.75) +
    place(
      path(mint, 'M0 0H232V37A16 16 0 0 0 232 69V114H0V69A16 16 0 0 0 0 37Z') +
        stroke(dk, 'M174 0V114', 2, 'stroke-dasharray="4 5"') +
        many(7, (i) => rect(dk, 186 + i * 5, 15, 2 + (i % 2), 80)),
      130,
      30,
      15,
    ) +
    place(
      path(white, 'M0 0H232V37A16 16 0 0 0 232 69V114H0V69A16 16 0 0 0 0 37Z') +
        path(copper, 'M0 0H166V114H0V69A16 16 0 0 0 0 37Z') +
        stroke(dk, 'M166 0V114', 2, 'stroke-dasharray="5 5"') +
        many(12, (i) => rect(dk, 178 + i * 3.8, 14, i % 3 === 0 ? 3 : 1.25, 85)) +
        place(
          path(white, 'M0 -40L9 -14L38 -13L16 4L24 34L0 17L-24 34L-16 4L-38 -13L-9 -14Z'),
          80,
          56,
          6,
          0.96,
        ),
      94,
      102,
      -16,
    ) +
    many(10, (i) =>
      place(
        rect([white, copper, mint][i % 3], 0, 0, 4, 10),
        40 + i * 43,
        i % 2 === 0 ? 28 + Math.sin(i) * 22 : 208 + Math.cos(i) * 20,
        i * 29,
      ),
    ),
  looca: (pat) => {
    const phone =
      rect(dk, -52, -96, 104, 192, 15) +
      rect(bl, -46, -90, 92, 180, 10) +
      rect(dk, -17, -91, 34, 7, 3) +
      rect(dk, -13, 81, 26, 3, 1.5) +
      circle(mint, 0, -43, 23) +
      stroke(dk, 'M-12 -44L-3 -35L13 -52', 5, 'stroke-linecap="round" stroke-linejoin="round"') +
      rect(white, -28, -7, 56, 5, 2) +
      rect(pale, -16, 4, 32, 3, 1.5)
    const receipt =
      path(white, 'M0 0H92V127L82 119L72 127L62 119L51 127L41 119L31 127L21 119L10 127L0 119Z') +
      rect(dk, 11, 15, 38, 8) +
      many(4, (i) => rect(nav, 11, 35 + i * 10, i === 2 ? 28 : 39, 3) + rect(bl, 62, 35 + i * 10, 18, 3)) +
      stroke(dk, 'M11 78H81', 1.7, 'stroke-dasharray="4 3"') +
      many(16, (i) => rect(dk, 12 + i * 4.2, 87, i % 3 === 0 ? 3 : 1.5, 21))
    const card =
      rect(nav, 0, 5, 139, 80, 9) +
      rect(copper, 0, 0, 139, 80, 9) +
      path(pat, 'M25 80Q84 67 129 0H131Q139 0 139 10V70Q139 80 129 80Z') +
      rect(white, 13, 16, 34, 7, 2) +
      many(4, (i) => rect(dk, 13 + i * 21, 58, 13, 4, 2)) +
      circle(white, 101, 25, 12) +
      circle(dk, 115, 25, 12)
    const reward =
      circle(nav, 0, 4, 24) + circle('#ffd18d', 0, 0, 24) + circle(copper, 0, 0, 18) + stars(0, 0, white, 0.98)
    return (
      rect('#ace4d9', 0, 0, 480, 240) +
      circle('#79c9c3', 139, 33, 144) +
      circle('#e1f0df', 366, 47, 89) +
      path(bl, 'M-2 148Q98 95 233 159T486 117V245H-2Z') +
      path(dk, 'M-2 189Q78 127 241 192T486 158V246H-2Z') +
      path(pat, 'M0 187Q87 127 178 175L0 244Z') +
      place(receipt, 96, 79, -18) +
      place(phone, 232, 119, 10) +
      place(card, 206, 140, -11) +
      place(reward, 368, 96, 14, 0.94) +
      place(reward, 119, 47, -16, 0.65) +
      stars(66, 107, white, 0.82) +
      stars(329, 56, dk, 0.72) +
      stars(402, 144, white, 0.58)
    )
  },
  hoppo: () =>
    rect(nav, 0, 0, 480, 240) +
    circle(bl, 170, 140, 180) +
    circle(lt, 171, 140, 131) +
    circle(mint, 170, 140, 85) +
    path(white, 'M151 96L217 139L151 182Z') +
    path('#075090', 'M-5 173Q60 140 124 199Q207 250 324 128Q396 55 495 97L495 250H-5Z') +
    path(dk, 'M-5 199Q62 151 137 215Q208 258 347 146Q432 71 495 130V250H-5Z') +
    place(
      path(copper, 'M0 0Q45 -34 91 -4Q48 22 1 9L-25 25L-22 -16Z') + circle(dk, 73, -5, 4),
      317,
      162,
      -25,
      0.82,
    ) +
    dotsFish(378, 57) +
    dotsFish(271, 165) +
    stars(68, 74) +
    stars(312, 43, white, 0.6),
  chuluu: (pat) =>
    rect('#8dd2d3', 0, 0, 480, 240) +
    circle(white, 330, 63, 54) +
    path(bl, 'M-8 134L110 76L192 132L278 97L356 125L454 77L500 114V247H-9Z') +
    path(nav, 'M-20 127L112 171L248 143L400 172L500 135V255H-9Z') +
    path(dk, 'M-10 190L112 166L200 184L480 157V249H-2Z') +
    path(pat, 'M0 149L175 198L0 236Z') +
    stroke(white, 'M76 224L375 165', 3) +
    place(
      rect(dk, -6, 74, 12, 31) +
        circle(dk, 0, 0, 88) +
        circle(white, 0, 0, 83) +
        circle(bl, 0, 0, 68) +
        circle(white, 0, 0, 50) +
        circle(copper, 0, 0, 34) +
        circle(white, 0, 0, 13) +
        circle(dk, 0, 0, 6) +
        stroke(dk, 'M3 -4L119 -83', 4) +
        path(copper, 'M87 -64L88 -80L120 -101L119 -83L134 -77L107 -58Z'),
      219,
      114,
      0,
      0.95,
    ) +
    gull(89, 39, 0.7) +
    gull(122, 26, 0.5),
}
function dotsFish(x, y) {
  return place(path(mint, 'M0 0l8 3q10 -6 23 -1Q22 10 9 6L1 10Z'), x, y, -20, 0.8)
}

// Keep the flat inks from the original drawings, including the light keylines
// on dark blue. Each family has its own paper colour, sun, waves and object.
const families = {
  green: ['uzorutum', 'skintime', 'monument', 'cloud', 'status', 'presentation'],
  coral: ['oneself', 'drivee', 'amga', 'smartom', 'platform', 'cerber', 'console', 'formflow'],
  blue: ['core', 'epc', 'volleyball', 'monitoring', 'gitops', 'selfhost', 'bbteam', 'cerberai'],
  navy: ['geekfest', 'proxmox', 'gefest', 'anti-magick', 'nft'],
}
const inks = {
  green: [mint, pale, nav, bl, white],
  coral: [pink, '#ffd5b9', dk, copper, white],
  blue: [lt, mint, nav, bl, white],
  navy: [nav, bl, dk, lt, pale],
}
const lightDetails = new Set([
  'oneself',
  'core',
  'drivee',
  'smartom',
  'status',
  'monitoring',
  'selfhost',
  'cerber',
  'presentation',
  'bbteam',
])

// Print and cutaway views use the same project ID, independent of catalogue order.
function cover(project, mode = false) {
  const key = project.id
  if (mode) {
    return plate(key, true, { background: '<rect width="420" height="210" fill="#065ba9"/>' })
  }

  if (Object.hasOwn(scenes, key)) {
    const id = 'cover-dots-' + key
    const dots = `<pattern id="${id}" width="4.7" height="4.7" patternUnits="userSpaceOnUse" patternTransform="rotate(25)"><circle cx="1.5" cy="1.5" r=".8" fill="${dk}" opacity=".28"/></pattern>`
    const illustration = scenes[key](`url(#${id})`)
    return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 480 240" aria-hidden="true"><defs>${dots}</defs>${illustration}</svg>`
  }

  const family = Object.keys(families).find((name) => families[name].includes(key)) || 'blue'
  const dark = family === 'navy'
  const [paper, sun, deep, blue, top] = inks[family]
  // Light strokes on screens and inked panels keep fine symbols readable on mobile.
  const illuminated = dark || lightDetails.has(key)
  const palette = {
    deep,
    blue,
    top,
    white: illuminated ? white : dk,
    ice: illuminated ? mint : dk,
    dim: illuminated ? lt : nav,
    signal: key === 'smartom' ? dk : copper,
  }
  const background =
    rect(paper, 0, 0, 420, 210) +
    circle(sun, 310, 34, 105) +
    path(dark ? dk : sun, 'M-6 162Q116 100 252 162T426 99L427 221H-9Z') +
    path(family === 'coral' ? copper : dark ? bl : lt, 'M-6 190Q85 138 261 189T428 141V220H-4Z') +
    stars(56, 69, white, 0.65) +
    stars(363, 133, white, 0.85)
  return plate(key, false, { palette, background })
}

export { cover }
