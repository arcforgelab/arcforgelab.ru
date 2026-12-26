import { Resvg } from '@resvg/resvg-js'
import { create } from 'fontkit'
import { readFileSync } from 'node:fs'
import { mkdir, writeFile } from 'node:fs/promises'
import { cover } from './src/covers.js'
import { brand, mark } from './src/polar.js'
import { frame, tr } from './src/state.js'

const font = create(readFileSync(new URL('./assets/Cloick.woff', import.meta.url)))
// Cloick includes a colour table. Ask fontkit for the monochrome outlines,
// otherwise it returns colour-layer containers with empty paths for letters.
delete font.directory.tables.COLR
const scene = readFileSync(new URL('./assets/ice.svg', import.meta.url), 'utf8').replace(
  /viewBox="[^"]+"/,
  'viewBox="0 0 1440 680" width="1200" height="630" preserveAspectRatio="xMidYMax meet"',
)

// Outline the bundled typeface so preview generation needs no system fonts.
function lettering(text, x, y, size, maxWidth, color, right = false) {
  const { glyphs, positions, advanceWidth } = font.layout(text)
  let width = 0
  const paths = glyphs.map((glyph, i) => {
    const d = glyph.path.toSVG()
    if (!glyph.id || (!d && !/^\s+$/.test(String.fromCodePoint(...glyph.codePoints))))
      throw Error('Missing card glyph in ' + text)
    const { xOffset, yOffset, xAdvance } = positions[i]
    const offset = width + xOffset
    width += xAdvance
    return `<path transform="translate(${offset} ${yOffset})" d="${d}"/>`
  })
  const scale = Math.min(size / font.unitsPerEm, maxWidth / advanceWidth)
  return `<g fill="${color}" transform="translate(${right ? x - width * scale : x} ${y}) scale(${scale} ${-scale})">${paths.join('')}</g>`
}

function titleBlock(label) {
  const words = label.split(' ')
  if (words.length < 2 || (font.layout(label).advanceWidth * 72) / font.unitsPerEm <= 510)
    return lettering(label, 50, 326, 72, 510, '#04152f')
  const middle = Math.floor(words.length / 2)
  return (
    lettering(words.slice(0, middle).join(' '), 50, 248, 72, 510, '#04152f') +
    lettering(words.slice(middle).join(' '), 50, 326, 72, 510, '#1084e9')
  )
}

export async function makeCard({ project, label, file }, dir) {
  await mkdir(dir + '/assets/social', { recursive: true })
  const caption = project
    ? frame === 'article'
      ? tr('Статья', 'Article')
      : frame === 'project'
        ? tr('Проект', 'Project')
        : tr('Эксперимент', 'Experiment')
    : frame === 'home'
      ? tr('Старший разработчик в SmartOm', 'Senior Software Developer at SmartOm')
      : tr('Илья Христофоров', 'Ilya Khristoforov')
  const art = project
    ? cover(project).replace(
        '<svg ',
        '<svg width="1200" height="460" y="170" preserveAspectRatio="xMidYMid slice" ',
      )
    : scene
  const logo = project
    ? `<path transform="translate(50 35) scale(.14)" fill="#fff" fill-rule="evenodd" d="${mark}"/>`
    : brand.replace('<svg ', '<svg x="50" y="35" width="57" height="33" color="#04152f" ')
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="630">
  <rect width="1200" height="630" fill="${project ? '#04152f' : '#fbfcff'}"/>
  ${art}
  ${logo}
  ${lettering('ArcForgeLab', 122, 62, 34, 400, project ? '#fff' : '#04152f')}
  ${
    project
      ? lettering(caption, 1148, 62, 30, 500, '#78d9d8', true) + lettering(label, 48, 141, 78, 1100, '#fff')
      : titleBlock(label) + lettering(caption, 50, 398, 30, 485, '#0865b8')
  }</svg>`
  const renderer = new Resvg(svg, { font: { loadSystemFonts: false } })
  await writeFile(dir + '/assets/social/' + file, renderer.render().asPng())
}
