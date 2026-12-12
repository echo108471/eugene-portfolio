import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import { ArrowLeftIcon, ArrowRightIcon } from '@heroicons/react/20/solid'
import { Analytics } from '@vercel/analytics/react'
import { SpeedInsights } from '@vercel/speed-insights/react'
import { email, experience, resume } from '@/profile'
import EchoMark from '@/notes/echo-mark'
import { transition } from '@/notes/transition'
import '@/notes/notes.css'
import { AtlasDemo, initialAtlasSha } from '@/notes/atlas-demo'
import { CattlelogDemo, initialCourseCode } from '@/notes/cattlelog-demo'
import { SumiDemo } from '@/notes/sumi-demo'
import { Constellation } from '@/notes/night-sky'
import { LinkMark, type Season } from '@/notes/link-art'

const showInsights = import.meta.env.PROD && !['localhost', '127.0.0.1', '[::1]'].includes(location.hostname)

const projects = [
  {
    slug: 'sumi',
    name: 'Sumi',
    topic: 'Writing recipes',
    opening: 'Sumi is a place to write and refine a recipe, from the first draft to the version you know by heart.',
    Demo: SumiDemo,
    url: undefined,
    note: 'Adjust the servings or select an ingredient to see where it’s used.',
  },
  {
    slug: 'evolution-atlas',
    name: 'Evolution Atlas',
    topic: 'Mapping Git history',
    opening: 'I built Evolution Atlas to trace how a codebase changes over time. Here’s what six years of Git history look like for Zod, a TypeScript library.',
    Demo: AtlasDemo,
    note: 'Drag across the timeline. Between May and June 2025, Zod’s packages directory grew from one file to 407.',
    url: (sha = initialAtlasSha) => 'https://atlas.eacholabs.com/?repo=zod&view=repository&at=' + sha,
  },
  {
    slug: 'cattlelog',
    name: 'Cattlelog',
    topic: 'Comparing courses',
    opening: 'I helped start Cattlelog at UC Davis. I built the grade distribution page so students could compare the same course across professors and quarters.',
    Demo: CattlelogDemo,
    note: 'Try searching for MAT 21A, then switch to GPA Trend. The professors and grades in this demo are fictional.',
    url: (code = initialCourseCode) => 'https://daviscattlelog.com/grade-distribution?courses=' + code,
  },
] as const

function External({ href, children, season }: { href: string; children: string; season?: Season }) {
  return (
    <a className="outlink" href={href} target={href.startsWith('mailto:') ? undefined : '_blank'} rel="noopener noreferrer">
      {children}<LinkMark season={season} />
    </a>
  )
}

function Introduction() {
  return (
    <>
      <div className="letter">
        <p>
          I’m a software engineer at <a href="#experience" aria-label="Sealing Technologies and work history">Sealing Technologies</a>.
          I&nbsp;studied computer science at UC Davis, where I helped build <a href="#cattlelog">Cattlelog</a>.
        </p>
        <p>
          I’m building <a href="#sumi">Sumi</a>. I like how much thought can go into something as simple as a recipe.
        </p>
      </div>
      <nav id="projects" aria-labelledby="project-heading">
        <h2 id="project-heading">Projects</h2>
        {projects.map(({ slug, name, topic }) => (
          <a className="project-entry" href={'#' + slug} key={slug}>
            <span>{name}</span>
            <span className="leader"><Constellation project={slug} /></span>
            <span className="entry-topic">{topic}</span>
            <ArrowRightIcon className="entry-arrow" aria-hidden="true" />
          </a>
        ))}
      </nav>
    </>
  )
}

function ProjectNote({ index }: { index: number }) {
  const [selection, setSelection] = useState<string>()
  const { name, opening, Demo, note, url } = projects[index]
  const next = projects[(index + 1) % projects.length]
  return (
    <>
      <p>{opening}</p>
      <Demo selection={selection} onSelectionChange={setSelection} />
      <p>{note}</p>
      <nav className="note-links" aria-label="Project links">
        {url && <External href={url(selection)}>{'Visit ' + name}</External>}
        <a href={'#' + next.slug} className="next-note" aria-label={'Next project, ' + next.name}>
          {next.name}<ArrowRightIcon aria-hidden="true" />
        </a>
      </nav>
    </>
  )
}

function WorkHistory() {
  return (
    <div className="jobs">
      {experience.map(({ name, role, dates, story }) => (
        <details key={name} name="positions">
          <summary>
            <span>{name}</span>
            <span>{dates}</span>
            <span>{role}</span>
          </summary>
          <p>{story}</p>
        </details>
      ))}
    </div>
  )
}

function currentPage() {
  const slug = window.location.hash.slice(1)
  return slug === 'experience' || projects.some(project => project.slug === slug) ? slug : 'home'
}

export default function PersonalPortfolio() {
  const [page, setPage] = useState(currentPage)
  const home = page === 'home'
  const index = projects.findIndex(project => project.slug === page)
  const title = page === 'experience' ? 'Experience' : projects[index]?.name
  const heading = useRef<HTMLHeadingElement>(null)
  const previous = useRef(page)
  const source = useRef<HTMLAnchorElement | null>(null)

  useEffect(() => {
    const navigate = () => transition(() => setPage(currentPage()))
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape' && !event.defaultPrevented && !home) {
        if (event.target instanceof HTMLInputElement && event.target.type === 'search' && event.target.value) return
        window.location.hash = 'home'
      }
    }
    window.addEventListener('hashchange', navigate)
    window.addEventListener('keydown', onKey)
    return () => {
      window.removeEventListener('hashchange', navigate)
      window.removeEventListener('keydown', onKey)
    }
  }, [home])

  useLayoutEffect(() => {
    document.title = home ? 'Eugene Cho — Software Engineer' : title + ' — Eugene Cho'
    if (previous.current === page) return
    previous.current = page
    window.scrollTo(0, 0)
    const target = home ? source.current : heading.current
    target?.focus({ preventScroll: true })
  }, [home, page, title])

  return (
    <div className="notes-site" data-view={home ? 'index' : 'note'}>
      <header className="signature">
        <h1>{home ? 'Eugene Cho' : <a href="#home">Eugene Cho</a>}</h1>
        <EchoMark />
      </header>
      <main>
        <div
          className="introduction"
          hidden={!home}
          onClick={event => { source.current = (event.target as Element).closest('a') }}
        >
          <Introduction />
        </div>
        {!home && (
          <article className="note" key={page} aria-labelledby="note-name">
            <a className="return-link" href="#home"><ArrowLeftIcon aria-hidden="true" />Home</a>
            <h2 id="note-name" ref={heading} tabIndex={-1}>
              {title}
              {index >= 0 && <Constellation project={projects[index].slug} />}
            </h2>
            {page === 'experience' ? <WorkHistory /> : <ProjectNote index={index} />}
          </article>
        )}
      </main>
      <footer id="contact">
        <External season="spring" href={'mailto:' + email}>Email</External>
        <External season="summer" href="https://github.com/echo108471">GitHub</External>
        <External season="fall" href="https://www.linkedin.com/in/eachoo/">LinkedIn</External>
        <External season="winter" href={resume}>Résumé</External>
      </footer>
      {showInsights && <Analytics />}
      {showInsights && <SpeedInsights />}
    </div>
  )
}
