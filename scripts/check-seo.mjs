import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import sharp from 'sharp'
import pages from '../src/pages.json' with { type: 'json' }

const read = file => readFileSync('dist/' + file, 'utf8')
const origin = 'https://eacholabs.com'
const home = read('index.html')
const sitemap = read('sitemap.xml')
const keys = Object.keys(pages)
const urls = [...sitemap.matchAll(/<loc>(.*?)<\/loc>/g)].map(match => match[1])
assert.equal(urls.length, keys.length)
assert.ok(read('robots.txt').includes('Sitemap: ' + origin + '/sitemap.xml'))
assert.match(read('404.html'), /content="noindex"/)

const titles = new Set()
const descriptions = new Set()
for (const key of keys) {
  const path = key === 'home' ? '/' : '/' + key
  const url = origin + path
  const html = read((key === 'home' ? 'index' : key) + '.html')
  const [head, body] = html.split('</head>')
  function one(pattern) {
    const matches = [...head.matchAll(pattern)]
    assert.equal(matches.length, 1, 'Expected one ' + pattern + ' for ' + url)
    return matches[0][1]
  }

  assert.ok(urls.includes(url), 'Missing from sitemap: ' + url)
  if (key !== 'home') {
    assert.ok(home.includes('href="' + path + '"'), 'Missing link to ' + path)
    assert.ok(body.includes('href="/"'), 'Missing return link on ' + path)
  }
  assert.equal(body.match(/<h1[ >]/g)?.length, 1)
  assert.ok(body.includes('>' + pages[key].name + '<'), 'Missing initial HTML for ' + path)
  if (['sumi', 'evolution-atlas', 'cattlelog'].includes(key)) {
    assert.ok(body.includes('data-project="' + key + '"><section'), 'Missing demo for ' + path)
    assert.match(head, /rel="stylesheet" href="\/assets\/[^"]+-demo-[^"]+\.css"/)
  }
  const title = one(/<title[^>]*>(.*?)<\/title>/g)
  const description = one(/name="description" content="([^"]+)"/g)
  assert.ok(title && description)
  titles.add(title)
  descriptions.add(description)
  assert.equal(one(/rel="canonical" href="([^"]+)"/g), url)
  assert.equal(one(/property="og:url" content="([^"]+)"/g), url)
  assert.equal(one(/property="og:title" content="([^"]+)"/g), title)
  const schema = JSON.parse(one(/type="application\/ld\+json">([\s\S]*?)<\/script>/g))
  assert.ok(schema['@graph'].some(entity => entity.url === url && entity.mainEntity))
  const image = new URL(one(/property="og:image" content="([^"]+)"/g))
  assert.equal(image.origin, origin)
  assert.equal(one(/name="twitter:image" content="([^"]+)"/g), image.href)
  const { width, height } = await sharp('dist' + image.pathname).metadata()
  assert.equal(width, 1200)
  assert.equal(height, 630)
}
assert.equal(titles.size, keys.length, 'Duplicate titles')
assert.equal(descriptions.size, keys.length, 'Duplicate descriptions')
console.log('Checked HTML, metadata, social previews, and sitemap for ' + keys.length + ' pages.')
