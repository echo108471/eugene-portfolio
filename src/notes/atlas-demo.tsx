import { useState } from 'react'
import { LuArrowLeft, LuArrowRight, LuArrowUpRight } from 'react-icons/lu'
import './atlas-demo.css'

// A selection of monthly checkpoints and the last commit in Evolution Atlas’s
// published Zod snapshot (43f729db). Dates are UTC. Paths are examples changed
// at the linked commit. Counts reflect the whole tree after replay in Git order.
const directories = ['packages', 'src', 'deno', 'logo', 'static']
type RecordRow = [date: string, sha: string, files: number[], total: number, summary: string, path: string]
const records: RecordRow[] = [
  ['2020-03-07', 'd8832a7d', [0, 0, 0, 0, 0], 19, 'First snapshot of Zod', 'schema.ts'],
  ['2020-04-02', 'ccfac0c8', [0, 22, 0, 0, 0], 34, '22 files in src', 'src/parser.ts'],
  ['2020-05-02', '0380528c', [0, 56, 0, 0, 0], 69, '56 files under src', 'src/helpers/partialUtil.ts'],
  ['2020-09-09', '290a8f0f', [0, 75, 0, 0, 0], 99, 'String type changes', 'src/types/string.ts'],
  ['2021-03-09', 'd14f0dc7', [0, 86, 87, 0, 0], 200, '87 files in deno, 86 in src', 'src/__tests__/async-parsing.test.ts'],
  ['2021-04-16', '6cbbaeb6', [0, 53, 54, 0, 0], 136, 'Fewer files in both src and deno', 'README.md'],
  ['2022-06-08', '4e0ecd21', [0, 67, 66, 0, 14], 185, '14 files in static', 'deno/lib/README.md'],
  ['2022-11-14', 'b8baa310', [0, 72, 71, 0, 14], 195, 'Error tests change in src and deno', 'src/__tests__/error.test.ts'],
  ['2023-04-05', 'a263814f', [0, 79, 78, 0, 16], 214, '16 files in static', 'README.md'],
  ['2023-10-03', '2ba00fe2', [0, 80, 78, 0, 16], 222, 'String tests change in src and deno', 'deno/lib/__tests__/string.test.ts'],
  ['2024-06-07', '677422ee', [0, 84, 82, 0, 16], 232, 'Two README files change together', 'deno/lib/README.md'],
  ['2025-01-24', 'd724620c', [0, 86, 84, 0, 16], 240, '170 files across src and deno', 'README.md'],
  ['2025-05-03', 'a21a012d', [1, 86, 84, 0, 16], 242, 'One file in packages', 'package.json'],
  ['2025-06-01', '91267823', [407, 2, 1, 16, 0], 462, '407 files in packages', 'packages/zod/src/v4/classic/schemas.ts'],
  ['2025-07-02', '90fa0cdc', [409, 2, 1, 16, 0], 464, 'Schema files move within packages', 'packages/zod/v4/classic/schemas.ts'],
  ['2025-08-01', 'f2949a81', [456, 2, 1, 16, 0], 516, 'Version 4 documentation changes', 'packages/docs/content/v4/changelog.mdx'],
  ['2025-11-01', '5be72e0e', [477, 2, 1, 16, 0], 542, 'Metadata documentation changes', 'packages/docs/content/metadata.mdx'],
  ['2026-01-02', '21afffdb', [506, 2, 1, 16, 0], 569, 'More than 500 files in packages', 'packages/docs/content/v4/changelog.mdx'],
  ['2026-05-01', '905761a5', [521, 2, 1, 16, 0], 585, 'API documentation changes', 'packages/docs/content/api.mdx'],
  ['2026-06-10', '6f5e99fd', [522, 2, 1, 16, 0], 587, 'README.md becomes home.md', 'packages/docs-v3/home.md'],
  ['2026-08-26', '43f729db', [595, 2, 1, 16, 0], 674, 'Tuple tests change in Zod 4', 'packages/zod/src/v4/classic/tests/tuple.test.ts'],
]

export const initialAtlasSha = '91267823'

const formatDate = new Intl.DateTimeFormat('en-US', { dateStyle: 'medium', timeZone: 'UTC' })
const end = records.length - 1
const start = Date.parse(records[0][0])
const span = Date.parse(records[end][0]) - start
const checkpoints = records.map(([date, sha, files, total, summary, path]) => ({
  date: formatDate.format(Date.parse(date)), sha, files, total, summary, path,
  percent: 100 * (Date.parse(date) - start) / span,
}))
const peak = Math.max(...checkpoints.flatMap(({ files }) => files))

// Match the Atlas directory view's square-root thickness scale. Each observed
// count holds to the next checkpoint, including when a directory empties.
const bands = directories.map((_, row) => checkpoints.map(({ files, percent }, i) => {
  if (!files[row] || i === end) return ''
  const radius = Math.max(1.25, 11 * Math.sqrt(files[row] / peak))
  return `M${percent},${14 - radius}H${checkpoints[i + 1].percent}v${radius * 2}H${percent}Z`
}).join(''))

function nearest(percent: number) {
  return checkpoints.reduce((best, point, index) =>
    Math.abs(point.percent - percent) < Math.abs(checkpoints[best].percent - percent) ? index : best, 0)
}

export function AtlasDemo({ selection = initialAtlasSha, onSelectionChange }: {
  selection?: string
  onSelectionChange: (sha: string) => void
}) {
  const index = checkpoints.findIndex(({ sha }) => sha === selection)
  const [preview, setPreview] = useState<number | null>(null)
  const selected = checkpoints[index]
  const flag = checkpoints[preview ?? index]

  function select(next: number) {
    setPreview(null)
    const bounded = Math.max(0, Math.min(end, next))
    if (bounded === index) return
    onSelectionChange(checkpoints[bounded].sha)
  }

  return (
    <section className="atlas-demo" aria-label="Evolution Atlas directory lifespans for Zod">
      <header>
        <span>Directory lifespans</span>
        <code>colinhacks/zod</code>
      </header>
      <div className="atlas-chart">
        <div className="atlas-labels">
          {directories.map((name, row) => (
            <div key={name}>
              {name}<span>{selected.files[row]}</span>
            </div>
          ))}
        </div>
        <div className="atlas-plot">
          {bands.map((path, row) => (
            <svg key={directories[row]} viewBox="0 0 100 28" preserveAspectRatio="none" aria-hidden>
              <path d="M0 14H100" className="atlas-ground" vectorEffect="non-scaling-stroke" />
              <path d={path} className={checkpoints[end].files[row] === 0 ? 'atlas-retired' : 'atlas-band'} />
            </svg>
          ))}
          <i className="atlas-position" style={{ left: selected.percent + '%' }} />
          {preview !== null && preview !== index && (
            <i className="atlas-position atlas-preview" style={{ left: flag.percent + '%' }} />
          )}
          <span className="atlas-date" style={{ left: `clamp(42px, ${flag.percent}%, 100% - 42px)` }}>
            {flag.date}
          </span>
          <input
            type="range"
            min={0}
            max={100}
            step="any"
            value={selected.percent}
            aria-label="Explore Zod checkpoints"
            aria-valuetext={`${selected.date}, ${selected.summary}, ${selected.total} files`}
            onPointerMove={(event) => {
              if (event.buttons || event.pointerType !== 'mouse') return
              const rect = event.currentTarget.getBoundingClientRect()
              setPreview(nearest((event.clientX - rect.left) / rect.width * 100))
            }}
            onPointerDown={() => setPreview(null)}
            onPointerLeave={() => setPreview(null)}
            onChange={(event) => select(nearest(event.currentTarget.valueAsNumber))}
            onKeyDown={(event) => {
              const keys: Record<string, number> = {
                ArrowLeft: index - 1, ArrowDown: index - 1, ArrowRight: index + 1,
                ArrowUp: index + 1, Home: 0, End: end, PageDown: index - 3, PageUp: index + 3,
              }
              if (event.key in keys) {
                event.preventDefault()
                select(keys[event.key])
              }
            }}
          />
          <div className="atlas-axis" aria-hidden><span>Mar 2020</span><span>2023</span><span>Aug 2026</span></div>
        </div>
      </div>
      <div className="atlas-pager">
        <button type="button" aria-label="Previous checkpoint" disabled={!index} onClick={() => select(index - 1)}>
          <LuArrowLeft aria-hidden /> Previous
        </button>
        <span>{index + 1} / {checkpoints.length}</span>
        <button type="button" aria-label="Next checkpoint" disabled={index === end} onClick={() => select(index + 1)}>
          Next <LuArrowRight aria-hidden />
        </button>
      </div>
      <div className="atlas-detail" aria-live="polite" aria-atomic="true">
        <div>
          <span>{selected.total} files in repository</span>
          <a href={`https://github.com/colinhacks/zod/commit/${selected.sha}`} target="_blank" rel="noopener noreferrer"
            aria-label={`Open Zod commit ${selected.sha} on GitHub`}>
            {selected.sha}<LuArrowUpRight aria-hidden />
          </a>
        </div>
        <strong>{selected.summary}</strong>
        <code>{selected.path}</code>
      </div>
    </section>
  )
}
