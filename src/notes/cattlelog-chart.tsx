import { useId, useState } from 'react'
import { LuChartColumn, LuChartLine } from 'react-icons/lu'
import {
  Bar, BarChart, CartesianGrid, Line, LineChart, matchByDataKey, ResponsiveContainer,
  Tooltip, XAxis, YAxis, type TooltipContentProps,
} from 'recharts'
import { campus, gradeLabels, type Professor } from './cattlelog-data'

// Keep each point on its own quarter as other professors add or remove terms.
const matchQuarter = matchByDataKey('name')
const axis = { stroke: 'var(--cd-stroke)', tick: { fill: 'var(--cd-muted)' } }
const seasons = ['W', 'S', 'SU', 'F']
function quarterIndex(key: string) {
  return Number(key.slice(-4)) * 4 + seasons.indexOf(key.slice(0, -4))
}

function chartData(rows: Professor[], trend: boolean) {
  const labels = trend
    ? [...new Set(rows.flatMap(r => Object.keys(r.trend)))].sort((a, b) => quarterIndex(a) - quarterIndex(b))
    : gradeLabels.slice(0, Math.max(...rows.map(r => r.counts.length)))
  const totals = rows.map(r => r.counts.reduce((sum, count) => sum + count, 0))
  return labels.map((name, i) => ({
    name,
    values: Object.fromEntries(rows.map((r, j) => [
      r.id, trend ? r.trend[name] ?? null : (r.counts[i] ?? 0) / totals[j],
    ])),
  }))
}

function percentage(n: number) {
  return Math.round(n * 100) + '%'
}

function ChartTip({ active, payload, label, trend }: Pick<TooltipContentProps<number, string>, 'active' | 'payload' | 'label'> & { trend: boolean }) {
  if (!active || !payload.length) return null
  return (
    <div className="cd-tip" role="status">
      <strong>{label}</strong>
      {payload.map(({ name, color, value, dataKey }) => (
        <p key={String(dataKey)}>
          <i style={{ background: color }} />
          {name}<b>{trend ? Number(value).toFixed(2) + ' GPA' : percentage(Number(value))}</b>
        </p>
      ))}
    </div>
  )
}

const views = [
  { title: 'Distribution', Icon: LuChartColumn, trend: false },
  { title: 'GPA Trend', Icon: LuChartLine, trend: true },
]

export function GradeCharts({ selected }: { selected: Professor[] }) {
  const rows = selected.length ? selected : [campus]
  const id = useId()
  const [active, setActive] = useState(0)

  return (
    <div className="cd-charts" onKeyDown={event => {
      // Recharts dismisses the tooltip on document. Only cancel the site's Escape shortcut.
      if (event.key !== 'Escape') return
      const tip = event.currentTarget.querySelector('.cd-tip')
      if (tip && getComputedStyle(tip).visibility === 'visible') event.preventDefault()
    }}>
      <div className="cd-tabs" role="tablist" aria-label="Chart view">
        {views.map(({ title, Icon }, index) => (
          <button type="button" role="tab" key={title} id={`${id}-tab-${index}`}
            aria-controls={`${id}-panel-${index}`} aria-selected={active === index}
            tabIndex={active === index ? 0 : -1}
            onClick={() => setActive(index)}
            onKeyDown={event => {
              let next
              switch (event.key) {
                case 'ArrowRight': next = (index + 1) % views.length; break
                case 'ArrowLeft': next = (index + views.length - 1) % views.length; break
                case 'Home': next = 0; break
                case 'End': next = views.length - 1; break
                default: return
              }
              event.preventDefault()
              setActive(next)
              document.getElementById(`${id}-tab-${next}`)?.focus()
            }}>
            <Icon aria-hidden />{title}
          </button>
        ))}
      </div>
      <div role="status">
        {!selected.length && (
          <span className="cd-campus">UC Davis avg. <span>{campus.gpa.toFixed(2)} GPA</span></span>
        )}
      </div>
      {views.map(({ title, trend }, index) => (
        <section key={title} className="cd-plot" role="tabpanel" id={`${id}-panel-${index}`}
          aria-labelledby={`${id}-tab-${index}`} data-active={active === index}>
          <GradeChart rows={rows} title={title} trend={trend} active={active === index} />
        </section>
      ))}
    </div>
  )
}

function GradeChart({ rows, title, trend, active }: {
  rows: Professor[], title: string, trend: boolean, active: boolean,
}) {
  const data = chartData(rows, trend)
  const tooltip = <Tooltip isAnimationActive={false} content={props => <ChartTip {...props} trend={trend} />} />
  const margin = { top: 12, right: 6, bottom: 0, left: 0 }

  return (
    <>
      {active && (
        <ResponsiveContainer width="100%" height={210}>
          {trend ? (
            <LineChart data={data} margin={margin} title="Grade point average by quarter">
              <CartesianGrid vertical={false} strokeDasharray="3 3" />
              <XAxis {...axis} dataKey="name" padding={{ left: 16, right: 16 }} height={24}
                tickFormatter={v => v.replace(/20(\d\d)$/, '$1')} />
              <YAxis {...axis} width={32} domain={[2.5, 4]} ticks={[2.5, 3, 3.5, 4]} />
              {tooltip}
              {rows.map(r => (
                <Line key={r.id} dataKey={'values.' + r.id} name={r.name} type="monotone"
                  stroke={r.color} strokeWidth={2} connectNulls
                  animationMatchBy={matchQuarter} animationDuration={760}
                  dot={{ r: 3.5, fill: Object.keys(r.trend).length === 1 ? r.color : 'var(--paper-raised)', strokeWidth: 2 }}
                  activeDot={{ r: 5, fill: r.color, stroke: r.color }} />
              ))}
            </LineChart>
          ) : (
            <BarChart data={data} margin={margin} title="Percentage of students by letter grade"
              barGap={rows.length > 3 ? 0 : 1} barCategoryGap="12%">
              <XAxis {...axis} dataKey="name" height={24} interval={0} />
              <YAxis {...axis} width={34} domain={[0, 'auto']} tickFormatter={percentage} />
              {tooltip}
              {rows.map(r => (
                <Bar key={r.id} dataKey={'values.' + r.id} name={r.name} fill={r.color}
                  radius={[2, 2, 0, 0]} />
              ))}
            </BarChart>
          )}
        </ResponsiveContainer>
      )}
      {/* An equivalent table for screen readers and visits without JavaScript. */}
      <div className="cd-data">
        <table>
          <caption>{title}</caption>
          <thead>
            <tr><th>{trend ? 'Quarter' : 'Grade'}</th>{rows.map(r => <th key={r.id}>{r.name}</th>)}</tr>
          </thead>
          <tbody>
            {data.map(({ name, values }) => (
              <tr key={name}>
                <th scope="row">{name}</th>
                {rows.map(({ id }) => (
                  <td key={id}>{values[id] == null ? '—' : trend ? values[id].toFixed(2) : percentage(values[id])}</td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </>
  )
}
