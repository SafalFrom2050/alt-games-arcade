import { test } from 'node:test'
import assert from 'node:assert/strict'
import { access, readFile } from 'node:fs/promises'
import { once } from 'node:events'
import { games } from './catalog.mjs'
import { arcadeServer } from './serve.mjs'

const root = new URL('../', import.meta.url)
const text = name => readFile(new URL(name, root), 'utf8')
const readme = await text('README.md')
const gallery = await text('dist/index.html')

test('the gallery lists each game exactly once', () => {
  assert.equal(new Set(games.map(game => game.id)).size, games.length)
  const links = [...gallery.matchAll(/class="game" href="([^"]+)"/g)].map(m => m[1])
  assert.deepEqual(links, games.map(({ id }) => id + '.html'))
  assert.equal((gallery.match(/<img /g) || []).length, games.length)
})

test('controller labels lead to all supported games and their button guide', () => {
  const supported = games.filter(g => g.controller)
  const labeled = [...gallery.matchAll(/class="game" href="([^"]+).html" aria-label="[^"]+" data-controller/g)]
  assert.deepEqual(labeled.map(m => m[1]), supported.map(g => g.id))
  assert.equal(supported.length, 7)
  assert.ok(gallery.includes('Controller games <span>7</span>'))
  assert.ok(gallery.includes('CONTROLLERS.md'))
})

for (const { id, title } of games) {
  test(title + ' has a clickable screenshot, a matching launch link and a complete HTML build', async () => {
    const shot = 'screenshots/' + id + '.webp'
    const path = 'dist/' + id + '.html'
    const link = [...readme.matchAll(/\[▶ Play ([^\]]+)\]\((https:\/\/[^)]+)\)/gu)].find(match => match[1] === title)
    assert.ok(link)
    assert.ok(new URL(link[2]).pathname.endsWith('/' + id + '.html'))
    assert.ok(readme.includes('](' + shot + ')](' + link[2] + ')'))
    assert.ok(readme.includes('[Source](games/' + id + '/)'))
    assert.ok(gallery.includes('src="' + shot + '"'))
    const image = await readFile(new URL('dist/' + shot, root))
    assert.equal(image.toString('ascii', 8, 12), 'WEBP')
    assert.deepEqual(image, await readFile(new URL(shot, root)))
    const html = await text(path)
    const pageTitle = html.match(/<title>([^<]+)<\/title>/i)?.[1]
    assert.ok(pageTitle?.toLowerCase().includes(title.toLowerCase()), pageTitle)
    assert.ok(html.includes('<canvas') && html.includes('<script>'))
    assert.ok(html.includes('localStorage'))
    assert.ok(html.includes('MIT License'))
    // A game can construct image tags in JS with a local data URI at runtime.
    // Check the HTML shell separately from strings in the inline script.
    const shell = html.replace(/(<script\b[^>]*>)[\s\S]*?<\/script>/gi, '$1</script>')
    assert.ok(!/<(?:script|link|video|audio|img)\b[^>]*\b(?:src|href)=["'](?!data:|blob:|#)/i.test(shell))
    assert.ok(!/url\(\s*["']?(?:https?:)?\/\//i.test(shell))
    assert.ok(!/\/\*(?:CSS|styles?|JS|CODE|DATA|BUNDLE)\*\//i.test(html))
  })
}

test('relative links and screenshots in all guides point to existing files', async () => {
  const guides = ['README.md', 'AGENTS.md', 'LEARNINGS.md', 'CONTROLLERS.md', 'CREDITS.md', 'CONTRIBUTING.md', ...games.map(({ id }) => 'games/' + id + '/README.md')]
  for (const guide of guides) {
    const file = new URL(guide, root)
    for (const [, href] of (await text(guide)).matchAll(/\]\(([^)]+)\)/g)) {
      const url = new URL(href, file)
      if (url.protocol !== 'file:') continue
      assert.ok(url.href.startsWith(root.href), guide + ' links outside this project')
      await access(url)
    }
  }
})

test('the local server only serves the gallery, games and screenshots', async t => {
  const server = arcadeServer()
  server.listen(0, '127.0.0.1')
  await once(server, 'listening')
  t.after(() => server.close())
  const base = 'http://127.0.0.1:' + server.address().port
  const get = (path, method = 'HEAD') => fetch(base + path, { method })
  const response = await get('/', 'GET')
  assert.equal(await response.text(), gallery)
  for (const { id } of games) {
    assert.equal((await get('/' + id + '.html')).status, 200)
    assert.equal((await get('/screenshots/' + id + '.webp')).headers.get('content-type'), 'image/webp')
  }
  for (const path of ['/package.json', '/.git/config', '/LICENSE', '/screenshots/', '/%2e%2e%2fREADME.md']) {
    assert.equal((await get(path)).status, 404)
  }
  assert.equal((await get('/', 'POST')).status, 405)
})
