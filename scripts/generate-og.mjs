// Run npm run og to render the portfolio's light social preview.
import { fileURLToPath } from 'node:url'
import sharp from 'sharp'

const output = fileURLToPath(new URL('../public/og.png', import.meta.url))
const paper = 'rgb(253,253,253)'
const ink = 'rgb(27,28,31)'
const secondary = 'rgb(83,86,94)'

const sky = fileURLToPath(new URL('../src/notes/sky.svg', import.meta.url))
const mark = await sharp(sky, { density: 360 }).png().toBuffer()

const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="630">
  <rect width="1200" height="630" fill="${paper}"/>
  <g font-family="Helvetica Neue, Arial, sans-serif" fill="${secondary}">
    <text x="96" y="270" fill="${ink}" font-size="108" font-weight="500" letter-spacing="-5">Eugene Cho</text>
    <text x="101" y="350" font-size="46" letter-spacing="-1.5">Software engineer</text>
    <text x="102" y="536" font-size="30" letter-spacing="-0.6">eacholabs.com</text>
  </g>
</svg>`

await sharp(Buffer.from(svg))
  .composite([{ input: mark, top: 166, left: 864 }])
  .png()
  .toFile(output)
console.log(`Wrote ${output}`)
