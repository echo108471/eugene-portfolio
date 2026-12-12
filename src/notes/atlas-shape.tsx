// Adapted from Evolution Atlas's RepositoryShape for a fixed, precomputed Zod history.
// The source data contains no candidate path transitions. See /atlas-notices.txt.
import { LuChevronDown, LuChevronRight } from 'react-icons/lu'
import { useMemo, useState, type KeyboardEvent, type PointerEvent } from 'react'
import zod from './atlas-zod.json'

type Scope = typeof zod.scopes[number]

const rowHeight = 34
const compactRows = 6
const width = 1000
const { checkpoints } = zod
const monthFormat = new Intl.DateTimeFormat('en-US', {
  month: 'short', year: 'numeric', timeZone: 'UTC',
})
const axisTicks = [0, 50, 100].map(percent => ({
  percent,
  label: monthFormat.format(zod.rangeStart + percent / 100 * (zod.rangeEnd - zod.rangeStart)),
}))

// Tracks are sampled for drawing. Use the exact snapshot for counts, including
// folders that Atlas groups under "Other directories" at quieter checkpoints.
function fileCounts(scope: Scope, selected: number) {
  const snapshot = zod.snapshots[scope.snapshots[selected]]
  const counts = new Map<string, number>()
  for (const id of snapshot.nodes) {
    const node = zod.nodes[id]
    for (const entry of node.groupedPathCount ? node.children : [node]) {
      counts.set(entry.label, entry.fileCount)
    }
  }
  const values = scope.tracks.map(track => counts.get(track.label) ?? 0)
  if (scope.hiddenTrackCount) {
    values[values.length - 1] = snapshot.totalFiles - values.slice(0, -1).reduce((a, b) => a + b, 0)
  }
  // Short-lived folders can fall entirely between the timeline samples.
  const other = snapshot.totalFiles - values.reduce((sum, count) => sum + count, 0)
  return { counts: values, other }
}

// Each continuous run of observed files gets its own band. Skip interior points in
// flat segments so the server-rendered SVG stays small without changing its shape.
function bandPath(samples: number[], centerY: number, peak: number) {
  const paths = []
  let column = 0
  while (column < samples.length) {
    if (!samples[column]) {
      column++
      continue
    }
    const top = []
    const bottom = []
    while (samples[column]) {
      const count = samples[column]
      if (samples[column - 1] !== count || samples[column + 1] !== count) {
        const x = (column / (samples.length - 1) * width).toFixed(2)
        const half = Math.max(1.25, Math.sqrt(count / peak) * 12)
        top.push(x + ',' + (centerY - half).toFixed(2))
        bottom.push(x + ',' + (centerY + half).toFixed(2))
      }
      column++
    }
    paths.push('M' + top.join('L') + 'L' + bottom.reverse().join('L') + 'Z')
  }
  return paths.join(' ')
}

function nearestCheckpoint(percent: number) {
  let nearest = 0
  for (const [index, item] of checkpoints.entries()) {
    if (Math.abs(item.percent - percent) < Math.abs(checkpoints[nearest].percent - percent)) {
      nearest = index
    }
  }
  return nearest
}

export function AtlasShape({ scope, selected, onSelect, onScope }: {
  scope: Scope
  selected: number
  onSelect: (index: number) => void
  onScope: (scope: string) => void
}) {
  const [hovered, setHovered] = useState<number>()
  const [preview, setPreview] = useState<number>()
  const [expanded, setExpanded] = useState(false)
  const paths = useMemo(() => scope.tracks.map((track, i) =>
    bandPath(track.samples, (i + .5) * rowHeight, scope.peakFileCount)), [scope])
  const tracks = expanded ? scope.tracks : scope.tracks.slice(0, compactRows)
  const { counts, other } = useMemo(() => fileCounts(scope, selected), [scope, selected])
  const chartHeight = tracks.length * rowHeight
  const checkpoint = checkpoints[selected]
  const flag = preview !== undefined && preview !== selected ? checkpoints[preview] : null

  function point(event: PointerEvent<HTMLDivElement>, select: boolean) {
    const bounds = event.currentTarget.getBoundingClientRect()
    const index = nearestCheckpoint(100 * (event.clientX - bounds.left) / bounds.width)
    setHovered(Math.floor((event.clientY - bounds.top) / rowHeight))
    setPreview(index)
    if (select && index !== selected) onSelect(index)
  }

  function clearHover() {
    setHovered(undefined)
    setPreview(undefined)
  }

  function step(event: KeyboardEvent) {
    const targets: Record<string, number> = {
      Home: 0, End: checkpoints.length - 1,
      ArrowLeft: selected - 1, ArrowRight: selected + 1,
      ArrowDown: selected - 1, ArrowUp: selected + 1,
      PageDown: selected - 12, PageUp: selected + 12,
    }
    const next = targets[event.key]
    if (next === undefined) return
    event.preventDefault()
    clearHover()
    onSelect(Math.max(0, Math.min(checkpoints.length - 1, next)))
  }

  return (
    <div className="shape-chart">
      <div className="shape-chart__labels">
        {tracks.map(({ drillPath, label }, index) => (
          <div key={label} className={'shape-label' + (hovered === index ? ' is-hovered' : '')}
            style={{ height: rowHeight }} title={label}
            onMouseEnter={() => setHovered(index)} onMouseLeave={clearHover}>
            {drillPath ? (
              <button type="button" aria-label={'Open ' + drillPath + ' structure'}
                onFocus={event => { if (event.currentTarget.matches(':focus-visible')) setHovered(index) }}
                onBlur={clearHover} onClick={() => onScope(drillPath)}>
                <span>{label}</span><LuChevronRight aria-hidden />
              </button>
            ) : <span>{scope.hiddenTrackCount && index === scope.tracks.length - 1 ? 'Other' : label}</span>}
            <small>{counts[index]}<span className="sr-only">{counts[index] === 1 ? ' file' : ' files'}</span></small>
          </div>
        ))}
        {other > 0 && (
          <div className="shape-label" style={{ height: rowHeight }} title="Folders between timeline samples. See Files for the breakdown.">
            <span>Other</span><small>{other}<span className="sr-only">{other === 1 ? ' file' : ' files'}</span></small>
          </div>
        )}
        {scope.tracks.length > compactRows && (
          <button type="button" className="atlas-expand" aria-expanded={expanded} onClick={() => setExpanded(!expanded)}>
            {expanded ? 'Show less' : 'Show all ' + scope.tracks.length}<LuChevronDown aria-hidden />
          </button>
        )}
      </div>
      <div className="shape-chart__canvas">
        <div
          role="slider"
          tabIndex={0}
          aria-label="Repository checkpoint"
          aria-valuemin={1}
          aria-valuemax={checkpoints.length}
          aria-valuenow={selected + 1}
          aria-valuetext={checkpoint.label}
          className="shape-chart__hit"
          onKeyDown={step}
          onPointerDown={(event) => {
            if (event.isPrimary && event.button === 0) {
              event.currentTarget.setPointerCapture(event.pointerId)
            }
          }}
          onPointerMove={(event) => {
            if (event.isPrimary) point(event, event.currentTarget.hasPointerCapture(event.pointerId))
          }}
          onPointerUp={(event) => {
            if (event.isPrimary && event.button === 0) point(event, true)
            if (event.pointerType !== 'mouse') clearHover()
          }}
          onPointerLeave={clearHover}
          onPointerCancel={clearHover}
        >
          <svg width="100%" height={chartHeight} viewBox={'0 0 ' + width + ' ' + chartHeight}
            preserveAspectRatio="none" aria-hidden="true">
            {tracks.map((track, index) => {
              const y = (index + 0.5) * rowHeight
              return (
                <g key={track.label} className={'shape-row' + (hovered === index ? ' is-hovered' : '')}>
                  <line className="shape-row__ground" x1={0} x2={width} y1={y} y2={y} />
                  <path
                    className={'shape-band' + (track.currentFileCount ? '' : ' shape-band--retired')}
                    d={paths[index]}
                  />
                </g>
              )
            })}
            {flag && <line className="shape-playhead shape-playhead--preview"
              x1={flag.percent + '%'} x2={flag.percent + '%'} y1={0} y2={chartHeight} />}
            <line className="shape-playhead"
              x1={checkpoint.percent + '%'} x2={checkpoint.percent + '%'} y1={0} y2={chartHeight} />
          </svg>
        </div>
        <svg width="100%" height={34} className="shape-axis" aria-hidden="true">
          {axisTicks.map(({ percent, label }) => (
            <text key={percent} x={percent + '%'} y={21}
              textAnchor={percent === 0 ? 'start' : percent === 100 ? 'end' : 'middle'}>
              {label}
            </text>
          ))}
        </svg>
        {flag && (
          <span className="shape-playhead__flag"
            style={{ left: 'clamp(45px, ' + flag.percent + '%, 100% - 45px)' }} aria-hidden="true">
            {flag.label}
          </span>
        )}
      </div>
    </div>
  )
}
