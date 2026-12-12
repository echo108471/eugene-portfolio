import { useState, type ButtonHTMLAttributes } from 'react'
import './sumi-demo.css'

const parts = ['Honey butter', 'Toast'] as const
const ingredients = ['butter', 'bread', 'honey'] as const
const equipment = ['Skillet', 'Bowl'] as const
type Supply = typeof ingredients[number] | typeof equipment[number]
type Part = typeof parts[number]
type Item = Supply | Part | 'mix' | 'melt' | 'toast'

// Each component owns its own butter. The shopping quantity is their sum.
function recipe(servings: number) {
  const spoonfuls = servings % 2 ? (servings > 1 ? Math.floor(servings / 2) + '½' : '½') : servings / 2
  const portion = spoonfuls + ' tbsp'
  const bread = servings + (servings === 1 ? ' slice' : ' slices')
  const honey = spoonfuls + ' tsp'
  const steps = [
    { id: 'melt', part: 'Toast', uses: ['butter', 'Skillet'],
      text: `Melt ${portion} butter in a skillet over low heat.` },
    { id: 'mix', part: 'Honey butter', uses: ['butter', 'honey', 'Bowl'],
      text: `Mix ${portion} butter with ${honey} honey in a bowl.` },
    { id: 'toast', part: 'Toast', uses: ['bread', 'Skillet'],
      text: `Toast ${bread} of bread on both sides. Spread with honey butter.` },
  ] as const
  return { steps, portion, bread, honey }
}

export function SumiDemo() {
  const [servings, setServings] = useState(2)
  const [grouped, setGrouped] = useState(false)
  const [selected, select] = useState<Item>()
  const [preview, previewItem] = useState<Item>()
  const { steps, portion, bread, honey } = recipe(servings)
  const active = selected ?? preview
  const step = steps.find(s => s.id === active)
  const part = step?.part ?? parts.find(p => p === active)
  const usesSupply = (uses: readonly Supply[]) => uses.some(id => id === active)
  const relatedPart = (p: Part) => part === p || preview === p ||
    (grouped && steps.some(s => s.part === p && (s.id === preview || usesSupply(s.uses))))

  // Pointing at a step previews its whole component. Pinning narrows the rail
  // to the exact references in that step, without moving the instructions.
  const references: readonly Supply[] = selected && step
    ? step.uses
    : steps.filter(s => s.part === part).flatMap(s => s.uses)
  const quantity = {
    butter: references.includes('butter') ? portion : servings + ' tbsp',
    bread,
    honey,
  }

  function clear() {
    select(undefined)
    previewItem(undefined)
  }

  function control(id: Item): ButtonHTMLAttributes<HTMLButtonElement> {
    return {
      type: 'button',
      'aria-pressed': selected === id,
      onPointerEnter: e => { if (e.pointerType !== 'touch') previewItem(id) },
      onPointerLeave: () => previewItem(undefined),
      onFocus: e => { if (e.currentTarget.matches(':focus-visible')) previewItem(id) },
      onBlur: () => previewItem(undefined),
      onClick: () => select(selected === id ? undefined : id),
    }
  }

  function supplies(title: string, items: readonly Supply[]) {
    const count = part ? items.filter(id => references.includes(id)).length : items.length
    return (
      <section aria-label={title}>
        <h4>{title}<span key={count}>{count}</span></h4>
        {items.map(id => {
          const amount = id === 'Skillet' || id === 'Bowl' ? null : quantity[id]
          const lit = references.includes(id) || id === active || id === preview
          return (
            <button key={id} {...control(id)} data-supply={id} data-lit={lit} data-dim={!!part && !lit}>
              <span>
                {amount && <><span key={amount} className="sumi-amount" data-split={id === 'butter' && references.includes(id)}>{amount}</span> </>}
                {id === 'bread' ? 'of bread' : id}
              </span>
            </button>
          )
        })}
      </section>
    )
  }

  function component(p: Part) {
    return <button key={p} {...control(p)} data-component={p} data-lit={relatedPart(p)}>{p}</button>
  }

  function method(list: readonly typeof steps[number][]) {
    return (
      <ol>
        {list.map((s, index) => (
          <li key={s.id} data-lit={grouped ? undefined : active === s.part || usesSupply(s.uses)}>
            <button {...control(s.id)} data-step={s.id} data-preview={preview === s.id}>
              <span>{index + 1}.</span><span>{s.text}</span>
            </button>
          </li>
        ))}
      </ol>
    )
  }

  return (
    <section
      className="sumi-demo"
      aria-label="Sumi sample recipe"
      onClick={e => { if (!(e.target as Element).closest('button')) clear() }}
      onKeyDown={e => {
        if (e.key === 'Escape' && (selected || preview)) {
          e.stopPropagation()
          clear()
        }
      }}
    >
      <h3>Honey butter toast</h3>
      <div className="sumi-controls">
        <div role="group" aria-label="Servings">
          Serves
          <button type="button" aria-label="Fewer servings" disabled={servings === 1} onClick={() => setServings(servings - 1)}>−</button>
          <output aria-label="Servings">{servings}</output>
          <button type="button" aria-label="More servings" disabled={servings === 8} onClick={() => setServings(servings + 1)}>+</button>
        </div>
        <div role="group" aria-label="Method order" className="sumi-order">
          {['Components', 'Steps'].map((label, i) => (
            <button key={label} type="button" aria-pressed={grouped === (i === 0)}
              onClick={() => { clear(); setGrouped(i === 0) }}>{label}</button>
          ))}
        </div>
      </div>
      <div className="sumi-spread">
        <div className="sumi-rail">
          {supplies('Ingredients', ingredients)}
          {supplies('Equipment', equipment)}
        </div>
        <section className="sumi-method" aria-label="Method">
          <h4>Method</h4>
          {grouped ? parts.map(p => (
            <div key={p} className="sumi-part" data-lit={relatedPart(p)}>
              {component(p)}
              {method(steps.filter(s => s.part === p))}
            </div>
          )) : (
            <>
              <div role="group" aria-label="Step components">{parts.map(component)}</div>
              {method(steps)}
            </>
          )}
        </section>
      </div>
    </section>
  )
}
