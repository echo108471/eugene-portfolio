import { flushSync } from 'react-dom'

// Keep the signature continuous when the content or paper changes around it.
export function transition(update: () => void) {
  if (!document.startViewTransition || window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
    update()
    return
  }
  document.startViewTransition(() => flushSync(update))
}
