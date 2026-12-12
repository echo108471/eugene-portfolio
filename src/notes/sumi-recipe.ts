export const parts = ['Honey butter', 'Toast'] as const
export const ingredients = ['butter', 'bread', 'honey'] as const
export const equipment = ['Skillet', 'Bowl'] as const
export type Supply = typeof ingredients[number] | typeof equipment[number]
export type Part = typeof parts[number]
export type Units = 'Metric' | 'US'

// The sample recipe has two 15 ml portions of butter and 5 ml of honey.
// Keep amounts and step references shared between the two reading orders.
export function recipe(units: Units) {
  const portion = units === 'Metric' ? '15 ml' : '1 tbsp'
  const butter = units === 'Metric' ? '30 ml' : '2 tbsp'
  const honey = units === 'Metric' ? '5 ml' : '1 tsp'
  const bread = '2 slices'
  const steps = [
    { id: 'mix', part: 'Honey butter', uses: ['butter', 'honey', 'Bowl'],
      text: ['Mix ', { amount: portion }, ' butter with ', { amount: honey }, ' honey in a bowl.'] },
    { id: 'melt', part: 'Toast', uses: ['butter', 'Skillet'],
      text: ['Melt ', { amount: portion }, ' butter in a skillet over low heat.'] },
    { id: 'toast', part: 'Toast', uses: ['bread', 'Skillet'],
      text: [`Toast ${bread} of bread on both sides. Spread with honey butter.`] },
  ] as const
  return { steps, portion, butter, bread, honey }
}

export type Step = ReturnType<typeof recipe>['steps'][number]
export type Target = Supply | Part | Step['id']

function owner(steps: readonly Step[], id?: Target) {
  return steps.find(s => s.id === id)?.part ?? parts.find(part => part === id)
}

function uses(step: Step, id?: Target) {
  return step.uses.some(supply => supply === id)
}

// Sumi's authoring rail follows the click. Components unions the selected
// and hovered sections. Steps keeps the hovered row marker independent.
export function readerFocus(steps: readonly Step[], selected?: Target, preview?: Target) {
  const active = selected ?? preview
  const selectedStep = steps.find(s => s.id === selected)
  const part = owner(steps, active)
  const previewPart = owner(steps, preview)
  const related = (p: Part, id?: Target) => steps.some(s => s.part === p && uses(s, id))
  const activeParts = parts.filter(p => p === part || related(p, active))
  const references: readonly Supply[] = selectedStep
    ? selectedStep.uses
    : steps.filter(s => s.part === part).flatMap(s => s.uses)

  return {
    part,
    references,
    selectedPart: owner(steps, selected),
    previewPart,
    componentCount: activeParts.length || parts.length,
    componentLit: (p: Part) => activeParts.includes(p) || previewPart === p || related(p, preview),
    stepLit: (s: Step) => part === s.part || uses(s, active),
    supplyLit: (id: Supply) => references.includes(id) || id === selected || id === preview,
  }
}
