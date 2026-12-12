import { ArrowUpRightIcon } from '@heroicons/react/20/solid'
import './link-art.css'

const seasons = {
  spring: [0, 72, 144, 216, 288].map(angle => (
    <path key={angle} transform={`rotate(${angle} 8 8)`}
      d="M8 6.7 C4.7 5.3 5 .1 8 1.7 C11 .1 11.3 5.3 8 6.7Z" />
  )),
  summer: (
    <g transform="rotate(9 8 8)">
      <path d="M7.6 8.7 Q7 4.5 3 2.7 Q0 1.6 2.2 7.7 Q2.8 9.1 4.6 9 Q.8 11.6 3.8 13.3 Q6.7 14.1 7.6 8.7Z
        M8.4 8.7 Q9 4.5 13 2.7 Q16 1.6 13.8 7.7 Q13.2 9.1 11.4 9 Q15.2 11.6 12.2 13.3 Q9.3 14.1 8.4 8.7Z" />
    </g>
  ),
  fall: (
    <g transform="rotate(24 8 8)">
      <path d="M8 11 C6 8 2 9 1 5 Q2 2 4 3 Q5 1 7 1.5 L8 6 L9 1.5 Q11 1 12 3 Q14 2 15 5 C14 9 10 8 8 11Z" />
      <path fill="none" stroke="currentColor" strokeWidth="1.2" d="M8 10 Q8.3 12 7 15" />
    </g>
  ),
  winter: (
    <path d="M8 .5 Q9 3 12 6 L10 5.7 Q11 7.5 13.2 9 L10.7 8.6 Q12 10.6 14.3 12
      Q11.6 12.5 8.8 12 L8.9 15 H7.1 L7.2 12 Q4 12.7 1.7 12 Q4.3 10.5 5.4 8.5
      L3 9 Q5.5 6.9 6 5.6 L4 6 Q7 3.5 8 .5Z" />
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
