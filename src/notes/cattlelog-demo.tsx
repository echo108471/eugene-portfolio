import { useId, useRef, useState } from 'react'
import { LuChartColumn, LuChartLine, LuChevronDown, LuSearch } from 'react-icons/lu'
import './cattlelog-demo.css'

export const initialCourseCode = 'ECS120'

// Catalog titles are real. The two instructors and all grades are illustrative.
const courses = [
  {
    code: initialCourseCode, title: 'Theory of Computation',
    grades: [[9, 21, 18, 13, 16, 8, 4, 3, 3, 1, 1, 1, 2], [2, 18, 19, 19, 21, 12, 4, 2, 1, 0, 1, 0, 1]],
    gpa: [[3.12, 3.38, 3.21, 3.09, 3.3, 3.22], [3.07, 3.25, 3.41, 3.36, 3.11, 3.24]],
  },
  {
    code: 'MAT021A', title: 'Calculus',
    grades: [[6, 20, 16, 11, 15, 7, 8, 5, 3, 2, 2, 1, 4], [8, 16, 11, 18, 16, 7, 5, 7, 4, 2, 1, 2, 3]],
    gpa: [[2.81, 3.15, 2.94, 3.18, 3.02, 3.02], [3.05, 3.16, 2.9, 2.82, 3.07, 3.0]],
  },
  {
    code: 'ECS036A', title: 'Programming & Problem Solving',
    grades: [[14, 23, 20, 10, 10, 10, 2, 4, 3, 0, 1, 0, 3], [10, 27, 14, 9, 14, 11, 5, 4, 2, 1, 1, 0, 2]],
    gpa: [[3.46, 3.15, 3.07, 3.54, 3.33, 3.31], [3.41, 3.25, 3.4, 3.22, 3.02, 3.26]],
  },
  {
    code: 'ECS122A', title: 'Algorithm Design & Analysis',
    grades: [[5, 17, 11, 16, 13, 8, 9, 5, 4, 2, 2, 2, 6], [7, 20, 14, 14, 11, 11, 6, 5, 4, 2, 2, 1, 3]],
    gpa: [[2.95, 2.9, 2.65, 3.01, 2.79, 2.86], [2.86, 2.93, 3.1, 3.24, 3.12, 3.05]],
  },
]

type Course = typeof courses[number]
const professors = ['Prof. A', 'Prof. B']

function normalize(text: string) {
  return text.toLowerCase().replace(/[^a-z0-9]/g, '').replace(/(^|[a-z])0+(?=\d)/g, '$1')
}

function CourseSearch({ onPick }: { onPick: (course: Course) => void }) {
  const id = useId()
  const [query, setQuery] = useState('')
  const [open, setOpen] = useState(false)
  const [active, setActive] = useState(0)
  const terms = query.trim().split(/\s+/).map(normalize)
  const matches = courses.filter(({ code, title }) =>
    terms.every((word) => normalize(code + title).includes(word))
  )

  function close() {
    setQuery('')
    setActive(0)
    setOpen(false)
  }

  function pick(course: Course) {
    onPick(course)
    close()
  }

  return (
    <div className="cd-search">
      <LuSearch aria-hidden />
      <input
        type="text" role="combobox" autoComplete="off" spellCheck={false}
        aria-label="Search courses" placeholder="Search courses…"
        aria-autocomplete="list" aria-controls={id} aria-expanded={open}
        aria-activedescendant={open && matches.length ? `${id}-${active}` : undefined}
        value={query}
        onFocus={() => setOpen(true)}
        onClick={() => setOpen(true)}
        onBlur={close}
        onChange={(event) => {
          setOpen(true)
          setActive(0)
          setQuery(event.target.value)
        }}
        onKeyDown={(event) => {
          if (event.key === 'Escape' && open) {
            event.preventDefault()
            event.stopPropagation()
            close()
          } else if (event.key === 'Enter' && open && matches[active]) {
            event.preventDefault()
            pick(matches[active])
          } else if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
            event.preventDefault()
            const step = event.key === 'ArrowDown' ? 1 : -1
            if (open && matches.length) setActive((active + step + matches.length) % matches.length)
            setOpen(true)
          }
        }}
      />
      <LuChevronDown aria-hidden />
      <ul role="listbox" aria-label="Sample courses" id={id} hidden={!open}>
        {matches.map((course, i) => (
          <li
            key={course.code} id={`${id}-${i}`} role="option" aria-selected={i === active}
            onMouseDown={(event) => event.preventDefault()}
            onMouseEnter={() => setActive(i)}
            onClick={() => pick(course)}
          >
            <strong>{course.code}</strong> {course.title}
          </li>
        ))}
        {!matches.length && <li role="option" aria-disabled="true" aria-selected="false">No matches. Try “ECS” or “Calculus”.</li>}
      </ul>
    </div>
  )
}

const grades = ['A+', 'A', 'A−', 'B+', 'B', 'B−', 'C+', 'C', 'C−', 'D+', 'D', 'D−', 'F']
const quarters = ['F24', 'W25', 'S25', 'F25', 'W26', 'S26']

function average(values: number[]) {
  return values.reduce((sum, value) => sum + value, 0) / values.length
}

function GradeChart({ course, trend, visible }: { course: Course, trend: boolean, visible: boolean[] }) {
  const [active, setActive] = useState(trend ? 5 : 1)
  const columns = useRef<HTMLDivElement>(null)
  const labels = trend ? quarters : grades
  const series = trend ? course.gpa : course.grades
  const ticks = trend ? [4, 3.5, 3, 2.5] : [30, 20, 10, 0]
  const height = (n: number) => (n - ticks[3]) / (ticks[0] - ticks[3]) * 100
  const format = (n: number) => trend ? n.toFixed(2) : n + '%'

  if (!visible.some(Boolean)) return <p className="cd-empty">Select a professor to see their grades.</p>

  return (
    <figure aria-label={`${course.code} sample ${trend ? 'GPA trend' : 'grade distribution'}`}>
      <div className="cd-plot">
        {ticks.map((tick, i) => (
          <span key={tick} className="cd-tick" style={{ top: `${i / 3 * 100}%` }}>{format(tick)}</span>
        ))}
        {trend && (
          <svg viewBox="0 0 6 100" preserveAspectRatio="none" aria-hidden>
            {series.map((row, i) => visible[i] && (
              <g key={i} data-prof={i}>
                <path d={`M0 ${100 - height(average(row))}h6`} vectorEffect="non-scaling-stroke" />
                <polyline vectorEffect="non-scaling-stroke"
                  points={row.map((n, j) => `${j + 0.5},${100 - height(n)}`).join(' ')} />
              </g>
            ))}
          </svg>
        )}
        <div className="cd-columns" ref={columns}>
          {labels.map((label, i) => (
            <button
              key={label} type="button" tabIndex={i === active ? 0 : -1}
              aria-label={[label, ...series.flatMap((row, j) => visible[j] ? [professors[j] + ' ' + format(row[i])] : [])].join(', ')}
              aria-pressed={i === active}
              onMouseEnter={() => setActive(i)}
              onFocus={() => setActive(i)}
              onClick={() => setActive(i)}
              onKeyDown={(event) => {
                if (event.key !== 'ArrowRight' && event.key !== 'ArrowLeft') return
                event.preventDefault()
                const step = event.key === 'ArrowRight' ? 1 : -1
                const next = (i + step + labels.length) % labels.length
                columns.current?.querySelectorAll('button')[next].focus()
              }}
            >
              {series.map((row, j) => visible[j] && (
                <span key={j} data-prof={j} className={trend ? 'cd-point' : 'cd-bar'}
                  style={{ [trend ? 'bottom' : 'height']: height(row[i]) + '%' }} />
              ))}
              <span className="cd-label">{label}</span>
            </button>
          ))}
        </div>
      </div>
      <figcaption>
        <strong>{labels[active]}</strong>
        {series.map((row, i) => visible[i] && (
          <span key={i} data-prof={i}>{professors[i]} <b>{format(row[active])}</b></span>
        ))}
      </figcaption>
    </figure>
  )
}

export function CattlelogDemo({ selection, onSelectionChange }: {
  selection?: string
  onSelectionChange: (code: string) => void
}) {
  const course = courses.find(item => item.code === selection) ?? courses[0]
  const [trend, setTrend] = useState(false)
  const [visible, setVisible] = useState([true, true])

  function choose(next: Course) {
    setVisible([true, true])
    onSelectionChange(next.code)
  }

  return (
    <div className="cattlelog-demo">
      <div className="cd-top">
        <strong>davis <span>cattlelog</span></strong>
        <span>Sample data</span>
      </div>
      <CourseSearch onPick={choose} />
      <div className="cd-course" role="group" aria-label="Compare professors">
        <div aria-live="polite"><strong>{course.code}</strong> {course.title}</div>
        {course.grades.map((row, i) => (
          <label key={i} data-prof={i}>
            <input type="checkbox" checked={visible[i]}
              onChange={() => setVisible(current => current.map((value, j) => i === j ? !value : value))} />
            {professors[i]}
            <span className="cd-spark" aria-hidden="true">
              {row.map((n, j) => <i key={j} style={{ height: n / 30 * 100 + '%' }} />)}
            </span>
            <span>GPA {average(course.gpa[i]).toFixed(2)}</span>
          </label>
        ))}
      </div>
      <div className="cd-modes" role="group" aria-label="Grade chart">
        <button type="button" aria-pressed={!trend} onClick={() => setTrend(false)}>
          <LuChartColumn aria-hidden /> Distribution
        </button>
        <button type="button" aria-pressed={trend} onClick={() => setTrend(true)}>
          <LuChartLine aria-hidden /> GPA Trend
        </button>
      </div>
      <GradeChart key={String(trend)} course={course} trend={trend} visible={visible} />
    </div>
  )
}
