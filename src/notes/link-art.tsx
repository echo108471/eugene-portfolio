import type { ReactNode } from 'react'
import { ArrowUpRightIcon } from '@heroicons/react/20/solid'
import { email, github, linkedin, resume } from '@/profile'
import './link-art.css'

function HandwrittenAt() {
  return (
    <svg className="mail-ink" viewBox="0 0 56 24" aria-hidden="true">
      <path pathLength="1" d="M48 10 C46.8 7 42.5 9.2 43 12.5 C43.5 14.7 46.9 13.7 47.75 10 L48 9.2
        C47 15.3 51.4 14.3 51.8 10.6 C52.5 4.2 43 3.9 40.9 9.2 C38.5 15 44.9 18.4 49.7 15.85
        C42.1 20.8 26.2 17.6 21 20.1 C16 22.6 23 23.4 26 20.9 C30.8 16.8 12 19 1 20.2" />
    </svg>
  )
}

function Branch() {
  return (
    <svg className="star-branch" viewBox="0 0 48 15" aria-hidden="true">
      <g fill="none" stroke="currentColor" strokeLinecap="round">
        <path className="draw" pathLength="1" d="M2 3 C11 3 15 1 20 2 S36 4 46 2.5" />
        <path className="draw fork" pathLength="1" d="M20 2 C27 3 26 10 35 9" />
      </g>
      <circle cx="2" cy="3" r="1.5" />
      <circle cx="20" cy="2" r="1.65" />
      <circle cx="46" cy="2.5" r="1.5" />
      <path className="branch-star" d="M35 4 Q35.6 8.6 39.5 9 Q35.6 9.4 35 14 Q34.4 9.4 30.5 9 Q34.4 8.6 35 4" />
    </svg>
  )
}

function Ripples() {
  return (
    <svg className="twin-ripples" viewBox="0 0 50 16" aria-hidden="true">
      {['translate(18 10)', 'translate(35 7) scale(.7)'].map(position => (
        <g key={position} transform={position}>
          <path className="drop" d="M0 -3 C-.5 -1.6 -1.6 -.2 -1.6 .6 A1.6 1.6 0 0 0 1.6 .6 C1.6 -.2 .5 -1.6 0 -3" />
          <path className="ripple" d="M3 -3.4 A12 3.5 0 1 1 -4 -3.3" />
          <path className="ripple" d="M-1 1.4 A5 1.45 0 1 1 2 1.3" />
        </g>
      ))}
      <path className="water-glint" d="M9 1v5 M6.5 3.5h5" />
    </svg>
  )
}

function Firefly() {
  // The flight begins and ends just above the two accents in Résumé.
  const flight = 'M15 12 C21 5 25.5 9 32 7.5 C41 5.5 36.7 0 32.5 3.3 C26.3 8.1 38 13 51 10'
  return (
    <svg className="firefly" viewBox="0 0 54 14" aria-hidden="true">
      <path className="firefly-trail" pathLength="100" d={flight} />
      <path className="firefly-point" pathLength="100" d={flight} />
    </svg>
  )
}

const contacts = [
  { name: 'Email', href: 'mailto:' + email, Art: HandwrittenAt },
  { name: 'GitHub', href: github, Art: Branch },
  { name: 'LinkedIn', href: linkedin, Art: Ripples },
  { name: 'Résumé', href: resume, Art: Firefly },
]

export function External({ href, children }: { href: string; children: ReactNode }) {
  return (
    <a className="outlink" href={href} target={href.startsWith('mailto:') ? undefined : '_blank'} rel="noopener noreferrer">
      {children}<ArrowUpRightIcon className="arrow" aria-hidden="true" />
    </a>
  )
}

export function Contact() {
  return (
    <footer id="contact">
      {contacts.map(({ name, href, Art }) => (
        <External key={href} href={href}>
          <span className="contact-name">{name}<Art /></span>
        </External>
      ))}
    </footer>
  )
}
