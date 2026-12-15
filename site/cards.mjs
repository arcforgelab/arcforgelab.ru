import { Resvg } from '@resvg/resvg-js'
import { openSync } from 'fontkit'
import { mkdir, writeFile } from 'node:fs/promises'
import { cover } from './src/covers.js'
import { printArt, mark } from './src/polar.js'
import { frame, tr } from './src/state.js'

const fonts = ['latin', 'cyrillic', 'latin-ext'].map((subset) =>
  openSync(`node_modules/@fontsource/onest/files/onest-${subset}-700-normal.woff2`),
)

// Convert the bundled glyphs to paths so CI needs no system fonts.
function lettering(text, x, y, size, maxWidth, color, right = false) {
  let width = 0
  const paths = Array.from(text, (char) => {
    const code = char.codePointAt(0)
    const font = fonts.find((f) => f.hasGlyphForCodePoint(code))
    if (!font) throw Error('Missing card glyph: ' + char)
    const glyph = font.glyphForCodePoint(code)
    const offset = width
    width += glyph.advanceWidth
    return `<path transform="translate(${offset} 0)" d="${glyph.path.toSVG()}"/>`
  })
  const scale = Math.min(size / fonts[0].unitsPerEm, maxWidth / width)
  return `<g fill="${color}" transform="translate(${right ? x - width * scale : x} ${y}) scale(${scale} ${-scale})">${paths.join('')}</g>`
}

export async function makeCard({ project, label, file }, dir) {
  await mkdir(dir + '/assets/social', { recursive: true })
  const art = project
    ? cover(project).replace(
        '<svg ',
        '<svg width="1200" height="460" y="170" preserveAspectRatio="xMidYMid slice" ',
      )
    : printArt('day').replace('<svg ', '<svg width="1200" height="630" ')
  const ink = project ? '#f8f6ed' : '#062441'
  const caption = project
    ? frame === 'article'
      ? tr('Статья', 'Article')
      : frame === 'project'
        ? tr('Проект', 'Project')
        : tr('Эксперимент', 'Experiment')
    : frame === 'home'
      ? tr('Разработка backend и API', 'Backend & API development')
      : tr('Илья Христофоров', 'Ilya Khristoforov')
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="630" font-family="Onest" font-weight="700">
  <rect width="1200" height="630" fill="${project ? '#062441' : '#f8f6ed'}"/>
  ${art}
  <path transform="translate(50 35) scale(.14)" fill="#ff785d" d="${mark}"/>
  ${lettering('ArcForgeLab', 122, 62, 34, 400, ink)}
  ${
    project
      ? lettering(caption, 1148, 62, 30, 500, '#84d3cb', true)
      : lettering(caption, 50, 357, 30, 480, '#1672ca')
  }
  ${project ? lettering(label, 48, 141, 78, 1100, ink) : lettering(label, 48, 286, 54, 520, ink)}</svg>`
  const renderer = new Resvg(svg, { font: { loadSystemFonts: false } })
  await writeFile(dir + '/assets/social/' + file, renderer.render().asPng())
}
