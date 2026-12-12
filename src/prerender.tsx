import { readFileSync, writeFileSync } from 'node:fs'
import type { Manifest } from 'vite'
import { prerender } from 'react-dom/static'
import PersonalPortfolio from './components/personal-portfolio'
import { loadPage } from './notes/project-pages'
import { pageHead, pageKeys, pathFor, site, type Page } from './seo'

const template = readFileSync('dist/index.html', 'utf8')
const manifest: Manifest = JSON.parse(readFileSync('dist/.vite/manifest.json', 'utf8'))
const headSlot = '<!--page-head-->'
const bodySlot = '<div id="root"></div>'
if (!template.includes(headSlot) || !template.includes(bodySlot)) {
  throw new Error('Missing HTML template slots for prerendering')
}

async function renderPage(page: Page) {
  const initialPage = await loadPage(page)
  const errors: unknown[] = []
  const { prelude } = await prerender(<PersonalPortfolio initialPage={initialPage} />, {
    onError(error) { errors.push(error) },
  })
  if (errors.length) throw errors[0]
  const content = await new Response(prelude).text()
  const demo = manifest['src/notes/' + (page === 'evolution-atlas' ? 'atlas' : page) + '-demo.tsx']
  const assets = demo ? [
    '<link rel="modulepreload" href="/' + demo.file + '">',
    ...(demo.css ?? []).map(file => '<link rel="stylesheet" href="/' + file + '">'),
  ].join('\n') : ''
  const html = template
    .replace(headSlot, () => pageHead(page) + '\n' + assets)
    .replace(bodySlot, () => '<div id="root">' + content + '</div>')
  writeFileSync('dist/' + (page === 'home' ? 'index' : page) + '.html', html)
}

// Allow this module to finish initializing before the demo chunks import their shared defaults.
Promise.all(pageKeys.map(renderPage)).catch(error => {
  console.error(error)
  process.exitCode = 1
})

// Ship the notices for the fonts bundled by Vite alongside the static pages.
const fontLicenses = [
  'node_modules/@fontsource-variable/dm-sans/LICENSE',
  'node_modules/@fontsource-variable/figtree/LICENSE',
  'src/notes/sumi-fonts/INTER-OFL.txt',
  'src/notes/sumi-fonts/LORA-OFL.txt',
]
writeFileSync('dist/font-notices.txt', fontLicenses.map(file => readFileSync(file, 'utf8')).join('\n'))

const urls = pageKeys.map(key => '  <url><loc>' + site + pathFor(key) + '</loc></url>')
writeFileSync('dist/sitemap.xml', [
  '<?xml version="1.0" encoding="UTF-8"?>',
  '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">',
  ...urls,
  '</urlset>',
  '',
].join('\n'))
