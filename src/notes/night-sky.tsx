import './night-sky.css'

// Each project's stars trace something from the work itself.
const patterns = {
  // A ladle, shaped like the Big Dipper.
  sumi: {
    stars: [[11, 7], [23, 8], [31, 13], [45, 15], [52, 25], [68, 23], [76, 10]],
    lines: [0, 1, 2, 3, 4, 5, 6, 3],
  },
  // A branch splitting from a file's history.
  'evolution-atlas': {
    stars: [[11, 21], [28, 19], [41, 8], [52, 6], [68, 12], [47, 25], [62, 21], [77, 19]],
    lines: [0, 1, 2, 3, 4, null, 1, 5, 6, 7],
  },
  // An open course catalog, with a star at each end of the spine.
  cattlelog: {
    stars: [[19, 5], [32, 6], [44, 11], [56, 6], [69, 5], [69, 21], [56, 22], [44, 27], [32, 22], [19, 21]],
    lines: [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 0, null, 2, 7],
  },
}

export function Constellation({ project }: { project: keyof typeof patterns }) {
  const { stars, lines } = patterns[project]
  const path = 'M' + lines.map(i => i === null ? 'M' : stars[i].join(',')).join(' ')
  return (
    <svg className="constellation" viewBox="0 0 88 32" aria-hidden="true" focusable="false">
      <path d={path} pathLength="1" />
      {stars.map(([cx, cy], i) => (
        <circle key={i} cx={cx} cy={cy} r={i % 3 === 0 ? 1.75 : 1.2} style={{ animationDelay: i * 36 + 'ms' }} />
      ))}
    </svg>
  )
}

const night = (
  <>
    <g className="starlight">
      <circle cx="26" cy="36" r=".9" />
      <circle cx="52" cy="16" r="1.25" />
      <circle cx="68" cy="28" r=".7" />
      <circle cx="109" cy="9" r="1" />
      <circle cx="134" cy="46" r=".8" />
      <circle cx="176" cy="31" r="1.25" />
      <circle cx="195" cy="49" r=".7" />
    </g>
    <g className="falling-star">
      <path d="M0 -1 44 -25 0 1Z" />
      <circle r="1.65" />
    </g>
    <g transform="translate(-12 17) scale(.62)">
      <g className="falling-star second">
        <path d="M0 -1 37 -21 0 1Z" />
        <circle r="1.75" />
      </g>
    </g>
  </>
)

const daylight = (
  <g className="reflection">
    <path d="M99 24h25 M110 32h7" />
    <path d="M78 29h12 M93 29h3 M94 36h9" />
    <path d="M49 25h18 M72 34h8" />
    <path d="M13 32h6 M28 30h11" />
    <path className="glint" d="M94 20v8 M89 24h10" />
    <path className="glint" d="M41 26v6 M37 29h8" />
  </g>
)

export function SkyEvent({ dark, onEnd }: { dark: boolean; onEnd: () => void }) {
  return (
    <div className="sky-space" aria-hidden="true">
      <svg
        className={dark ? 'sky-event' : 'sky-event daylight'}
        viewBox={dark ? '0 0 208 66' : '0 0 128 44'}
        focusable="false"
        onAnimationEnd={event => {
          if (event.target === event.currentTarget) onEnd()
        }}
      >
        {dark ? night : daylight}
      </svg>
    </div>
  )
}
