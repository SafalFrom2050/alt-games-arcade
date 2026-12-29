import { build } from 'esbuild'
import { readFile, readdir } from 'node:fs/promises'
import { fileURLToPath } from 'node:url'
import { gzipSync } from 'node:zlib'

const root = new URL('../', import.meta.url)
const text = file => readFile(file, 'utf8')
const base64 = async file => (await readFile(file)).toString('base64')
const packed = async file => gzipSync(await readFile(file), { level: 9 }).toString('base64')

// Replace just the template token, without interpreting $ sequences in the game.
function insert(html, token, value) {
  if (!html.includes(token)) throw new Error('Missing HTML placeholder ' + token)
  return html.replace(token, () => value)
}

async function script(entry, options = {}) {
  const result = await build({
    entryPoints: [fileURLToPath(entry)],
    platform: 'browser', target: 'es2020', format: 'iife', bundle: true,
    minify: true, write: false, legalComments: 'inline', ...options
  })
  return result.outputFiles[0].text.replace(/<\/script/gi, '<\\/script')
}

// Six games share the Skyloop interface. Stormback uses the same HTML shell
// and refers to its music and skies by relative URL in the game modules.
async function classic(base, stormback) {
  const media = []
  if (stormback) {
    for (const name of await readdir(base)) {
      const type = name.endsWith('.mp3') ? 'audio/mpeg' : name.endsWith('.webp') ? 'image/webp' : null
      if (type) media.push(['./' + name, 'data:' + type + ';base64,' + await base64(new URL(name, base))])
    }
  }
  const inlineMedia = {
    name: 'inline-media',
    setup(builder) {
      builder.onLoad({ filter: /\.js$/ }, async ({ path }) => {
        let contents = await text(path)
        for (const [url, data] of media) contents = contents.replaceAll(url, () => data)
        return { contents, loader: 'js' }
      })
    }
  }
  const js = await script(new URL('main.js', base), { target: 'es2022', plugins: stormback ? [inlineMedia] : [] })
  const css = await text(new URL('game.css', base))
  const index = await text(new URL('index.html', base))
  const styled = insert(index, '<link rel="stylesheet" href="./game.css">', '<style>' + css + '</style>')
  return insert(styled, '<script type="module" src="./main.js"></script>', '<script>' + js + '</script>')
}

// Each edition keeps its original mesh encoding, asset names and runtime API.
async function custom(id, base) {
  const path = name => new URL(name, base)
  const raw = name => text(path(name))
  const audio = name => base64(path(name + '.mp3'))
  let html = await raw('index.html')
  if (id === 'voltbreak') {
    const js = await script(path('play.js'), { loader: { '.svg': 'text', '.jpg': 'dataurl', '.mp3': 'dataurl' } })
    return insert(insert(html, '/*CSS*/', await raw('ui.css')), '/*JS*/', js)
  }
  if (id === 'abysslight') {
    const js = await script(path('main.js'), { loader: { '.bin': 'base64', '.mp3': 'base64', '.svg': 'text' } })
    return insert(insert(html, '/*STYLE*/', await raw('skin.css')), '/*CODE*/', js)
  }
  const assets = {}
  const css = await raw('style.css')
  if (id === 'orbit-blitz') {
    assets.league = await packed(path('orbit.bin'))
    assets.logo = (await raw('../art/logo.svg')).replace('<svg ', '<svg class="logo" role="img" aria-label="Orbit Blitz" ')
    for (const name of ['comets', 'rally', 'perigee', 'lift', 'stands']) assets[name] = await audio(name)
    const js = await script(path('main.js'), { target: 'es2021' })
    return insert(insert(html, '/*styles*/', css), '/*bundle*/', 'window.disc=' + JSON.stringify(assets) + ';' + js)
  }
  if (id === 'ironbloom') {
    for (const name of (await readdir(base)).sort()) {
      if (name.endsWith('.ib')) assets[name] = await packed(path(name))
      if (name.endsWith('.mp3')) assets[name] = await base64(path(name))
    }
  } else if (id === 'emberwild') {
    assets.logo = await raw('../art/emberwild.svg')
    for (const name of ['garden.bin', 'seed.mp3', 'ice.mp3', 'gale.mp3', 'wings.mp3']) {
      assets[name] = await base64(path('../art/' + name))
    }
  } else {
    throw new Error('Unknown template ' + id)
  }
  html = insert(insert(html, '/*STYLE*/', css), '/*DATA*/', JSON.stringify(assets))
  return insert(html, '/*BUNDLE*/', await script(path('main.js'), { loader: { '.svg': 'text' } }))
}

export async function bundle(id) {
  const folder = ['abysslight', 'emberwild'].includes(id) ? 'src' : 'game'
  const base = new URL('games/' + id + '/' + folder + '/', root)
  const shared = (await readdir(base)).includes('skyloop-results-a2ui-v1.js')
  const classicGame = shared || id === 'stormback'
  const html = classicGame ? await classic(base, !shared) : await custom(id, base)
  const credits = [await text(new URL('LICENSE', root))]
  if (classicGame) credits.unshift(await text(new URL('credits.txt', base)))
  if (shared) credits.push(await text(new URL('licenses/ui-components.txt', root)))
  return html.trimEnd() + '\n<!--\n' + credits.join('\n').replaceAll('-->', '--&gt;') + '\n-->\n'
}
