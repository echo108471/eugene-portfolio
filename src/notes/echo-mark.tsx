import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import { transition } from './transition'
import sky from './sky.svg?no-inline'
import { SkyEvent } from './night-sky'

// Warm the paper in the late afternoon. The light/dark preference stays independent.
function updateLight() {
  const root = document.documentElement
  const now = new Date()
  const hour = now.getHours() + now.getMinutes() / 60
  const warmth = (1 + Math.cos((hour - 16) * Math.PI / 12)) / 2
  root.style.setProperty('--warmth', (100 * warmth).toFixed(1) + '%')
  const color = getComputedStyle(root).backgroundColor
  document.querySelector('meta[name="theme-color"]')?.setAttribute('content', color)
}

function ThemeSymbol({ dark }: { dark: boolean }) {
  return (
    <svg viewBox="0 0 48 28" aria-hidden="true" focusable="false">
      {dark ? (
        <>
          <use href={sky + '#moon'} fill="currentColor" />
          <use href={sky + '#stars'} />
          <use href={sky + '#meteor'} className="meteor" />
        </>
      ) : (
        <g className="sunrise">
          <svg width="48" height="16" overflow="hidden">
            <circle cx="24" cy="15" r="8" />
          </svg>
          <path className="rays" d="M24 1.5v2 M13 5l1.6 1.6 M35 5l-1.6 1.6 M8 11l2.2.5 M40 11l-2.2.5" />
          <path d="M6 16h36" />
          <path className="water" d="M15 20h8m4 0h7" />
          <path className="echo" d="M20 24h7" />
        </g>
      )}
    </svg>
  )
}

export default function EchoMark() {
  const [dark, setDark] = useState<boolean | null>(null)
  const [showSky, setShowSky] = useState(false)
  const override = useRef(false)

  useEffect(() => {
    const systemTheme = window.matchMedia('(prefers-color-scheme: dark)')
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)')
    try {
      override.current = Boolean(localStorage.getItem('theme'))
    } catch {
      // Follow the device until a choice is made in this tab.
    }
    const followSystem = () => {
      if (!override.current) setDark(systemTheme.matches)
    }
    const stopMotion = () => setShowSky(false)
    const timer = window.setInterval(updateLight, 5 * 60 * 1000)
    systemTheme.addEventListener('change', followSystem)
    reduced.addEventListener('change', stopMotion)
    document.addEventListener('visibilitychange', updateLight)
    return () => {
      window.clearInterval(timer)
      systemTheme.removeEventListener('change', followSystem)
      reduced.removeEventListener('change', stopMotion)
      document.removeEventListener('visibilitychange', updateLight)
    }
  }, [])

  useLayoutEffect(() => {
    const root = document.documentElement
    if (dark === null) {
      setDark(root.classList.contains('dark'))
      return
    }
    root.classList.toggle('dark', dark)
    updateLight()
  }, [dark])

  function toggle() {
    override.current = true
    transition(() => {
      setDark(!dark)
      setShowSky(!window.matchMedia('(prefers-reduced-motion: reduce)').matches)
    })
    try {
      localStorage.setItem('theme', dark ? 'light' : 'dark')
    } catch {
      // The switch still works with browser storage disabled.
    }
  }

  // Reserve the button's space until the saved or system theme is known.
  if (dark === null) return <span className="echo-mark" aria-hidden="true" />

  return (
    <>
      {showSky && <SkyEvent key={dark ? 'night' : 'day'} dark={dark} onEnd={() => setShowSky(false)} />}
      <button
        className="echo-mark sky-mark"
        type="button"
        onClick={toggle}
        aria-label={dark ? 'Switch to light mode' : 'Switch to dark mode'}
      >
        <ThemeSymbol dark={dark} />
      </button>
    </>
  )
}
