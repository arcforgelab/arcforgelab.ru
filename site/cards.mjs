import { Resvg } from '@resvg/resvg-js'
import woff from 'wawoff2'
import { mkdir, readFile, writeFile } from 'node:fs/promises'
import { cover } from './src/covers.js'
import { printArt, mark } from './src/polar.js'
import { esc, frame, tr } from './src/state.js'

const fonts = await Promise.all(['latin', 'cyrillic'].map(async subset =>
  Buffer.from(await woff.decompress(await readFile(`node_modules/@fontsource/onest/files/onest-${subset}-700-normal.woff2`)))
))
export async function makeCard({ project, label, file }) {
  await mkdir('dist/assets/social', { recursive: true })
  const art = project
    ? cover(project).replace('<svg ', '<svg width="1200" height="460" y="170" preserveAspectRatio="xMidYMid slice" ')
    : printArt('day').replace('<svg ', '<svg width="1200" height="630" ')
  const ink = project ? '#f8f6ed' : '#062441'
  const caption = project ? (frame === 'project' ? tr('Проект', 'Project') : tr('Эксперимент', 'Experiment')) :
    frame === 'home' ? tr('Разработка backend и API', 'Backend & API development') : tr('Илья Христофоров', 'Ilya Khristoforov')
  const size = Math.min(78, Math.floor(1660 / label.length))
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="630" font-family="Onest" font-weight="700">
  <rect width="1200" height="630" fill="${project ? '#062441' : '#f8f6ed'}"/>
  ${art}
  <path transform="translate(50 35) scale(.14)" fill="#ff785d" d="${mark}"/>
  <text x="122" y="62" fill="${ink}" font-size="34">ArcForgeLab</text>
  <text x="${project ? 1148 : 50}" y="${project ? 62 : 357}" text-anchor="${project ? "end" : "start"}" fill="${project ? "#84d3cb" : "#1672ca"}" font-size="30">${esc(caption)}</text>
  <text x="48" y="${project ? 141 : 286}" fill="${ink}" font-size="${project ? size : Math.min(54, Math.floor(860 / label.length))}">${esc(label)}</text></svg>`
  const renderer = new Resvg(svg, { font: { fontBuffers: fonts, loadSystemFonts: false } })
  await writeFile('dist/assets/social/' + file, renderer.render().asPng())
}
