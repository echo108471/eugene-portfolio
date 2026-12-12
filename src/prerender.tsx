import { readFileSync, writeFileSync } from 'node:fs'
import { renderToString } from 'react-dom/server'
import PersonalPortfolio from './components/personal-portfolio'
import { pageHead, pageKeys, pathFor, site } from './seo'

const template = readFileSync('dist/index.html', 'utf8')
const headSlot = '<!--page-head-->'
const bodySlot = '<div id="root"></div>'
if (!template.includes(headSlot) || !template.includes(bodySlot)) {
  throw new Error('Missing HTML template slots for prerendering')
}

for (const page of pageKeys) {
  const content = renderToString(<PersonalPortfolio initialPage={page} />)
  const html = template
    .replace(headSlot, () => pageHead(page))
    .replace(bodySlot, () => '<div id="root">' + content + '</div>')
  writeFileSync('dist/' + (page === 'home' ? 'index' : page) + '.html', html)
}

const urls = pageKeys.map(key => '  <url><loc>' + site + pathFor(key) + '</loc></url>')
writeFileSync('dist/sitemap.xml', [
  '<?xml version="1.0" encoding="UTF-8"?>',
  '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">',
  ...urls,
  '</urlset>',
  '',
].join('\n'))
