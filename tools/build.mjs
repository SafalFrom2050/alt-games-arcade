import { copyFile, mkdir, readFile, writeFile } from 'node:fs/promises'
import { bundle } from './bundle.mjs'
import { games, repository } from './catalog.mjs'

const root = new URL('../', import.meta.url)
const dist = new URL('dist/', root)
const read = name => readFile(new URL(name, root), 'utf8')
const write = (name, body) => writeFile(new URL(name, dist), body)
const escape = value => value.replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('"', '&quot;')

function card({ id, title, genre, alt, tagline }, index) {
  return `<li>
    <a class="game" href="${id}.html" aria-label="Play ${escape(title)}">
      <div class="art">
        <img src="screenshots/${id}.webp" alt="${escape(alt)}" width="720" height="432"${index > 2 ? ' loading="lazy"' : ''}>
        <span class="genre">${escape(genre)}</span>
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
const styles = await read('tools/gallery.css')
const index = (await read('tools/gallery.html'))
  .replace('/* CSS */', () => styles)
  .replaceAll('REPOSITORY_URL', repository)
  .replace('<!-- Games -->', () => games.map(card).join('\n'))
await write('index.html', index)
await write('.nojekyll', '')
