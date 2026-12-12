import { useState, type CSSProperties } from 'react'
import { initialCourseCode } from './project-defaults'
import { professors } from './cattlelog-data'
import { GradeCharts } from './cattlelog-chart'
import '@fontsource-variable/figtree'
import './cattlelog-demo.css'

function Sparkline({ counts }: { counts: number[] }) {
  const width = 100 / counts.length
  const scale = 22 / Math.max(...counts)
  return (
    <svg className="cd-spark" viewBox="0 0 100 24" aria-hidden="true">
      {counts.map((count, i) => (
        <rect key={i} x={(i + .5) * width - 2.6} y={24 - count * scale} width="5.2" height={count * scale} rx="1.5" />
      ))}
    </svg>
  )
}

export function CattlelogDemo() {
  const [checked, setChecked] = useState(['david-doty', 'isaac-kim'])
  const selected = professors.filter(prof => checked.includes(prof.id))

  function toggle(id: string) {
    setChecked(current => current.includes(id) ? current.filter(key => key !== id) : [...current, id])
  }

  return (
    <section className="cattlelog-demo" aria-label="Cattlelog grade comparison">
      <h2>{initialCourseCode} – Theory of Computation</h2>
      <div className="cd-roster" role="group" aria-label="Compare professors">
        {professors.map(prof => (
          <label key={prof.id} style={{ '--cd-series': prof.color } as CSSProperties}>
            <input type="checkbox" checked={checked.includes(prof.id)} onChange={() => toggle(prof.id)} />
            <span>{prof.name}</span>
            <Sparkline counts={prof.counts} />
            <span>GPA {prof.gpa.toFixed(2)}</span>
          </label>
        ))}
      </div>
      <GradeCharts selected={selected} />
    </section>
  )
}
