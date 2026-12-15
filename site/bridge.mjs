// Temporary transition while the certificate on the new archive host is pending.
// No client-side probe, no runtime dependency on the certificate authority.
// Reverse only this commit once the public archive passes the TLS checks.
import { readFile, writeFile, cp, readdir } from 'node:fs/promises'
import { homeOrigin, techOrigin } from './src/domains.js'
export async function publishBridge() {
  for (const lang of ['ru', 'en']) {
    for (const entry of await readdir('dist-tech/' + lang)) {
      if (entry === 'index.html' || entry === 'about') continue
      await cp('dist-tech/' + lang + '/' + entry, 'dist/' + lang + '/' + entry, { recursive: true })
    }
  }
  await cp('dist-tech/assets', 'dist/assets', { recursive: true })
  const archiveMap = await readFile('dist-tech/sitemap.xml', 'utf8')
  const homeMap = await readFile('dist/sitemap.xml', 'utf8')
  await writeFile(
    'dist/sitemap.xml',
    homeMap.replace(
      '</urlset>',
      archiveMap.slice(archiveMap.indexOf('<url>')).replaceAll(techOrigin, homeOrigin),
    ),
  )
  for (const folder of ['dist', 'dist-demos']) {
    for (const f of await readdir(folder, { recursive: true })) {
      if (!/\.(?:html|js)$/.test(f)) continue
      const filename = folder + '/' + f,
        source = await readFile(filename, 'utf8')
      if (source.includes(techOrigin)) await writeFile(filename, source.replaceAll(techOrigin, homeOrigin))
    }
  }
}
