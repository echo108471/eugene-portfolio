import { useCallback, useEffect, useRef, useState, type ButtonHTMLAttributes } from 'react'
import { ReadingControls, RollingAmount, RollingCount, type MethodOrder } from './sumi-controls'
import { equipment, ingredients, parts, readerFocus, recipe, type Step, type Supply, type Target, type Units } from './sumi-recipe'
import './sumi-demo.css'

export function SumiDemo() {
  const [units, setUnits] = useState<Units>('US')
  const [order, setOrder] = useState<MethodOrder>('Components')
  const [componentSelection, selectComponent] = useState<Target>()
  const [stepsSelection, selectSteps] = useState<Target>()
  const [pointed, point] = useState<Target>()
  const [focused, focus] = useState<Target>()
  const leaveTimer = useRef<number>(undefined)
  const grouped = order === 'Components'
  const selected = grouped ? componentSelection : stepsSelection
  const select = grouped ? selectComponent : selectSteps
  const preview = pointed ?? focused
  const { steps, portion, bread, honey, butter } = recipe(units)
  const view = readerFocus(steps, selected, preview)
  const quantity = { butter: view.references.includes('butter') ? portion : butter, bread, honey }

  useEffect(() => () => window.clearTimeout(leaveTimer.current), [])

  function hover(id?: Target) {
    window.clearTimeout(leaveTimer.current)
    point(id)
  }

  function leavePart() {
    // Bridge the gap between sections without briefly rolling back to totals.
    window.clearTimeout(leaveTimer.current)
    leaveTimer.current = window.setTimeout(() => point(undefined), 120)
  }

  function toggle(id: Target) {
    select(current => current === id ? undefined : id)
  }

  const dismiss = useCallback((keepPointer = false) => {
    select(undefined)
    focus(undefined)
    if (!keepPointer) point(undefined)
  }, [select])

  // A click in the space around a step can leave focus on the document.
  // Handle Escape before the portfolio's window-level Back shortcut.
  useEffect(() => {
    if (!selected && !focused) return
    function onEscape(e: KeyboardEvent) {
      if (e.key !== 'Escape' || e.defaultPrevented) return
      if (e.target !== document.body && !(e.target instanceof Element && e.target.closest('.sumi-demo'))) return
      e.preventDefault()
      const overSupply = [...ingredients, ...equipment].some(id => id === pointed)
      dismiss(!grouped && !overSupply)
    }
    document.addEventListener('keydown', onEscape)
    return () => document.removeEventListener('keydown', onEscape)
  }, [selected, focused, grouped, pointed, dismiss])

  function changeOrder(next: MethodOrder) {
    hover()
    focus(undefined)
    // Sumi opens Steps as a temporary reading view of the saved recipe.
    selectSteps(undefined)
    setOrder(next)
  }

  function control(id: Target, trackPointer = true): ButtonHTMLAttributes<HTMLButtonElement> {
    return {
      type: 'button',
      'aria-pressed': selected === id,
      onPointerEnter: trackPointer ? e => { if (e.pointerType !== 'touch') hover(id) } : undefined,
      onFocus: e => { if (e.currentTarget.matches(':focus-visible')) focus(id) },
      onBlur: () => focus(undefined),
      onClick: () => toggle(id),
    }
  }

  function supplies(title: string, items: readonly Supply[]) {
    const count = view.part ? items.filter(id => view.references.includes(id)).length : items.length
    return (
      <section aria-label={title}>
        <h3>{title}<RollingCount count={count} /></h3>
        {items.map(id => {
          const amount = id === 'Skillet' || id === 'Bowl' ? null : quantity[id]
          const name = id === 'bread' ? 'of bread' : id
          const related = view.references.includes(id)
          const lit = view.supplyLit(id)
          return (
            <button key={id} {...control(id)} onPointerLeave={() => hover()} data-supply={id}
              data-lit={lit} data-related={related} data-dim={!!view.part && !lit}
              aria-label={amount ? `Select ingredient: ${amount} ${name}` : `Select equipment: ${name}`}>
              <span>
                {amount && <><span data-split={id === 'butter' && related}><RollingAmount value={amount} /></span> </>}
                {name}
              </span>
            </button>
          )
        })}
      </section>
    )
  }

  function method(list: readonly Step[], label: string) {
    return (
      <ol aria-label={label} onPointerLeave={grouped ? undefined : () => hover()}>
        {list.map((s, index) => (
          <li key={s.id} data-lit={!grouped && view.stepLit(s)}>
            <button {...control(s.id, !grouped)} data-step={s.id} data-preview={!grouped && preview === s.id}>
              <span>{index + 1}.</span>
              <span>{s.text.map((piece, i) => typeof piece === 'string'
                ? piece
                : <RollingAmount key={i} value={piece.amount} />)}</span>
            </button>
          </li>
        ))}
      </ol>
    )
  }

  return (
    <section className="sumi-demo" aria-label="Sumi sample recipe"
      onPointerDownCapture={e => { if (e.pointerType === 'touch') hover() }}
      onClick={e => {
        if (!(e.target as Element).closest('button, .sumi-part')) dismiss()
      }}
    >
      <ReadingControls units={units} order={order} setUnits={setUnits} setOrder={changeOrder} />
      <div className="sumi-spread">
        <aside className="sumi-rail" aria-label="Ingredients and equipment">
          {supplies('Equipment', equipment)}
          {supplies('Ingredients', ingredients)}
        </aside>
        <section className="sumi-method" aria-label="Method">
          <h3>Method{grouped && <RollingCount count={view.componentCount} noun="component" />}</h3>
          {grouped ? parts.map(p => (
            <section key={p} className="sumi-part" aria-label={p + ' method'} data-lit={view.componentLit(p)}
              onPointerEnter={e => { if (e.pointerType !== 'touch') hover(p) }}
              onPointerLeave={leavePart}
              onClick={e => { if (!(e.target as Element).closest('button')) toggle(p) }}>
              <h4>
                <button type="button" aria-label={'Focus ' + p} aria-pressed={view.selectedPart === p}
                  data-component={p} data-preview={view.previewPart === p} onClick={() => toggle(p)}>
                  {p}<span aria-hidden="true">{view.selectedPart === p ? 'Focused' : 'Focus'}</span>
                </button>
              </h4>
              {method(steps.filter(s => s.part === p), p + ' steps')}
            </section>
          )) : (
            <>
              <div role="group" aria-label="Step components" className="sumi-parts" onPointerLeave={() => hover()}>
                {parts.map(p => (
                  <button key={p} {...control(p)} data-component={p} data-lit={view.part === p}>{p}</button>
                ))}
              </div>
              {method(steps, 'Steps')}
            </>
          )}
        </section>
      </div>
    </section>
  )
}
