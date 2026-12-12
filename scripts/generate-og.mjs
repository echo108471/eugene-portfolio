// Run npm run og after changing the page titles, descriptions, or constellations.
import { mkdir } from 'node:fs/promises'
import { fileURLToPath } from 'node:url'
import sharp from 'sharp'
import pages from '../src/pages.json' with { type: 'json' }
import patterns from '../src/notes/patterns.json' with { type: 'json' }

const output = fileURLToPath(new URL('../public/', import.meta.url))
const sky = fileURLToPath(new URL('../src/notes/sky.svg', import.meta.url))
const moon = await sharp(sky, { density: 360 }).png().toBuffer()
const ink = 'rgb(27,28,31)'
const secondary = 'rgb(83,86,94)'
const escape = value => value.replaceAll('&', '&amp;').replaceAll('<', '&lt;')

function constellation({ stars, lines }) {
  const path = 'M' + lines.map(i => i === null ? 'M' : stars[i].join(',')).join(' ')
  return `<g transform="translate(789 172) scale(3.8)" fill="${ink}">
    <path d="${path}" stroke="${secondary}" stroke-width=".7" fill="none" opacity=".65"/>
    ${stars.map(([x, y], i) => `<circle cx="${x}" cy="${y}" r="${i % 3 ? 1.3 : 1.8}"/>`).join('')}
  </g>`
}

await mkdir(output + 'og', { recursive: true })
for (const [key, page] of Object.entries(pages)) {
  const home = key === 'home'
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="630">
    <rect width="1200" height="630" fill="rgb(253,253,253)"/>
    <g font-family="Helvetica Neue, Arial, sans-serif" fill="${secondary}">
      <text x="96" y="270" fill="${ink}" font-size="${home ? 108 : 94}" font-weight="500" letter-spacing="-5">${escape(page.name)}</text>
      <text x="101" y="350" font-size="${home ? 46 : 40}" letter-spacing="-1.5">${escape(page.subtitle)}</text>
      <text x="102" y="536" font-size="30" letter-spacing="-0.6">${home ? '' : 'Eugene Cho · '}eacholabs.com</text>
    </g>
    ${patterns[key] ? constellation(patterns[key]) : ''}
  </svg>`
  const image = sharp(Buffer.from(svg))
  if (!patterns[key]) image.composite([{ input: moon, top: 166, left: 864 }])
  await image.png().toFile(output + (home ? 'og.png' : 'og/' + key + '.png'))
}
