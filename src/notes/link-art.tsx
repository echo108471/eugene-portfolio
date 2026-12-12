import { ArrowUpRightIcon } from '@heroicons/react/20/solid'
import './link-art.css'

const seasons = {
  spring: [0, 72, 144, 216, 288].map(angle => (
    <path key={angle} transform={`rotate(${angle} 8 8)`}
      d="M8 6.7 C4.7 5.3 5 .1 8 1.7 C11 .1 11.3 5.3 8 6.7Z" />
  )),
  summer: (
    <>
      <circle cx="8" cy="8" r="3.3" />
      <path stroke="currentColor" strokeWidth="1.35"
        d="M8 1v1.6 M8 13.4V15 M1 8h1.6 M13.4 8H15 M3 3l1.2 1.2 M11.8 11.8 13 13 M3 13l1.2-1.2 M11.8 4.2 13 3" />
    </>
  ),
  fall: (
    <g transform="rotate(24 8 8)">
      <path d="M8 11 C6 8 2 9 1 5 Q2 2 4 3 Q5 1 7 1.5 L8 6 L9 1.5 Q11 1 12 3 Q14 2 15 5 C14 9 10 8 8 11Z" />
      <path fill="none" stroke="currentColor" strokeWidth="1.2" d="M8 10 Q8.3 12 7 15" />
    </g>
  ),
  winter: (
    <g fill="none" stroke="currentColor" strokeWidth="1.25">
      {[0, 60, 120].map(angle => (
        <path key={angle} transform={`rotate(${angle} 8 8)`}
          d="M8 1v14 M6 2.6 8 4.4l2-1.8 M6 13.4l2-1.8 2 1.8" />
      ))}
    </g>
  ),
}

export type Season = keyof typeof seasons

export function LinkMark({ season }: { season?: Season }) {
  if (!season) return <ArrowUpRightIcon className="arrow" aria-hidden="true" />
  return (
    <span className={'arrow seasonal-arrow ' + season} aria-hidden="true">
      <ArrowUpRightIcon />
      <svg viewBox="0 0 16 16" fill="currentColor" strokeLinecap="round" focusable="false">
        {seasons[season]}
      </svg>
    </span>
  )
}
