import { useLayoutEffect, useRef } from 'react'
import type { Units } from './sumi-recipe'

export type MethodOrder = 'Components' | 'Steps'

// Sumi's RollingNumber timing. Sample any in-flight roll before replacing it
// so a quick second change continues from the current position and width.
function RollingNumber({ value }: { value: string }) {
  const frame = useRef<HTMLSpanElement>(null)
  const previous = useRef(value)
  const width = useRef<number>(undefined)
  const animations = useRef<Animation[]>([])

  useLayoutEffect(() => () => {
    animations.current.forEach(animation => animation.cancel())
  }, [])

  useLayoutEffect(() => {
    const box = frame.current!
    const [before, after] = box.children
    const outgoing = previous.current
    const to = after.getBoundingClientRect().width
    const from = box.getAnimations().length ? box.getBoundingClientRect().width : width.current ?? to
    width.current = to
    previous.current = value
    if (outgoing === value) return

    const style = getComputedStyle(after)
    const start = { transform: style.transform, opacity: style.opacity }
    animations.current.forEach(animation => animation.cancel())
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      before.textContent = ''
      return
    }
    before.textContent = outgoing
    const timing = { duration: 480, easing: 'cubic-bezier(.22, 1, .36, 1)' }
    const enter = after.animate([
      { transform: 'translateY(100%)', opacity: 0 },
      { transform: 'translateY(0)', opacity: 1 },
    ], timing)
    animations.current = [
      enter,
      before.animate([start, { transform: 'translateY(-100%)', opacity: 0 }], timing),
      box.animate([{ width: from + 'px' }, { width: to + 'px' }], timing),
    ]
    enter.onfinish = () => {
      if (animations.current[0] === enter) before.textContent = ''
    }
  }, [value])
  return <span className="sumi-roll" ref={frame}><span aria-hidden="true" /><span>{value}</span></span>
}

export function RollingAmount({ value }: { value: string }) {
  const [number, unit] = value.split(' ')
  return <span className="sumi-amount"><RollingNumber value={number} /> <RollingNumber value={unit} /></span>
}

export function RollingCount({ count, noun = 'item' }: { count: number, noun?: string }) {
  return (
    <span className="sumi-count" data-widest={'0 ' + noun + 's'}>
      <span><RollingNumber value={String(count)} /> <RollingNumber value={count === 1 ? noun : noun + 's'} /></span>
    </span>
  )
}

function Options<T extends string>({ name, value, options, change }: {
  name: string, value: T, options: readonly T[], change: (next: T) => void
}) {
  return (
    <div role="group" aria-label={name} className="sumi-order">
      {options.map(option => (
        <button key={option} type="button" aria-pressed={value === option} data-label={option}
          onClick={() => { if (option !== value) change(option) }}>
          <span>{option}</span>
        </button>
      ))}
    </div>
  )
}

export function ReadingControls({ units, order, setUnits, setOrder }: {
  units: Units, order: MethodOrder,
  setUnits: (next: Units) => void, setOrder: (next: MethodOrder) => void
}) {
  return (
    <>
      <header>
        <h2>Honey butter toast</h2>
        <button type="button" className="sumi-cook" aria-label="Cook mode" disabled>
          <svg width="15" height="15" aria-hidden="true" viewBox="0 0 24 24" fill="none"
            stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round">
            <path d="M8 4h12a2 2 0 0 1 2 2v9M2 6v10a1 1 0 0 0 1 1h14M8 21h8M12 17v4M3 3l18 18" />
          </svg>
          <span>Cook mode</span>
        </button>
      </header>
      <div className="sumi-controls">
        <Options name="Units" value={units} options={['Metric', 'US']} change={setUnits} />
        <Options name="Method order" value={order} options={['Components', 'Steps']} change={setOrder} />
      </div>
    </>
  )
}
