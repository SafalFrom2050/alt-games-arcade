import { build } from 'esbuild'
import { fileURLToPath } from 'node:url'
import { copyFile, mkdir, readFile, writeFile } from 'node:fs/promises'
import { bundle } from './bundle.mjs'
import { games, repository } from './catalog.mjs'

const root = new URL('../', import.meta.url)
const dist = new URL('dist/', root)
const read = name => readFile(new URL(name, root), 'utf8')
const write = (name, body) => writeFile(new URL(name, dist), body)
const escape = value => value.replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('"', '&quot;')

function card({ id, title, genre, alt, tagline, controller }, index) {
  return `<li>
    <a class="game" href="${id}.html" aria-label="Play ${escape(title)}${controller ? ', controller supported' : ''}"${controller ? ' data-controller' : ''}>
      <div class="art">
        <img src="screenshots/${id}.webp" alt="${escape(alt)}" width="720" height="432"${index > 2 ? ' loading="lazy"' : ''}>
        <span class="genre">${escape(genre)}</span>${controller ? '\n        <span class="pad-mark" title="Controller supported" aria-hidden="true">' + padIcon + '</span>' : ''}
      </div>
      <div class="text">
        <h2>${escape(title)}</h2>
        <span class="play" aria-hidden="true"><svg width="22" height="22" viewBox="0 0 24 24"><path d="M6 4a1 1 0 0 1 1.55-.83l13 8a1 1 0 0 1 0 1.66l-13 8A1 1 0 0 1 6 20Z"/></svg></span>
        <p>${escape(tagline)}</p>
      </div>
    </a>
  </li>`
}

await mkdir(new URL('screenshots/', dist), { recursive: true })
for (const { id, title } of games) {
  const html = await bundle(id)
  const shot = 'screenshots/' + id + '.webp'
  await write(id + '.html', html)
  await copyFile(new URL(shot, root), new URL(shot, dist))
  console.log(title, (Buffer.byteLength(html) / 1e6).toFixed(2), 'MB')
}
const padIcon = '<svg viewBox="0 0 32 24" width="25" height="20" fill="none" stroke="currentColor" stroke-width="2.35" stroke-linejoin="round" stroke-linecap="round"><path d="M11 4h10q6 0 7 7l1.4 6q.8 7-5.1 3L20 16h-8l-4.3 4q-5.9 4-5.1-3L4 11q1-7 7-7Z"/><path d="M8 10h5m-2.5-2.5v5m9.5-1h.5m2.5-3h.5"/></svg>'
const script = await build({ entryPoints: [fileURLToPath(new URL('tools/gallery-pad.js',root))],
  bundle: true, format: 'iife', write: false, minify: true, target: 'es2020' })
const styles = await read('tools/gallery.css')
const index = (await read('tools/gallery.html'))
  .replace('/* CSS */', () => styles)
  .replace('<!-- Pad -->', () => padIcon)
  .replace('PAD_COUNT', String(games.filter(g=>g.controller).length))
  .replace('/* JS */', () => script.outputFiles[0].text)
  .replaceAll('REPOSITORY_URL', repository)
  .replace('<!-- Games -->', () => games.map(card).join('\n'))
await write('index.html', index)
await write('.nojekyll', '')
