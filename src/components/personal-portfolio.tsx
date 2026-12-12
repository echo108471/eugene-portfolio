import { useEffect, useLayoutEffect, useRef, useState, type MouseEvent } from 'react'
import { ArrowLeftIcon, ArrowRightIcon } from '@heroicons/react/20/solid'
import { Analytics } from '@vercel/analytics/react'
import { SpeedInsights } from '@vercel/speed-insights/react'
import { email, experience, github, linkedin, resume } from '@/profile'
import pages from '@/pages.json'
import { pageAt, pathFor, updateHead, type Page } from '@/seo'
import EchoMark from '@/notes/echo-mark'
import { transition } from '@/notes/transition'
import '@/notes/notes.css'
import { AtlasDemo, initialAtlasSha } from '@/notes/atlas-demo'
import { CattlelogDemo, initialCourseCode } from '@/notes/cattlelog-demo'
import { SumiDemo } from '@/notes/sumi-demo'
import { Constellation } from '@/notes/night-sky'
import { LinkMark, type Season } from '@/notes/link-art'

const showInsights = import.meta.env.VITE_VERCEL_ENV === 'production'

const projects = [
  {
    slug: 'sumi',
    topic: 'Writing recipes',
    opening: 'Sumi is a place to write and refine a recipe, from the first draft to the version you know by heart.',
    Demo: SumiDemo,
    url: undefined,
    note: 'Adjust the servings or select an ingredient to see where it’s used.',
  },
  {
    slug: 'evolution-atlas',
    topic: 'Mapping Git history',
    opening: 'I built Evolution Atlas to trace how a codebase changes over time. Here’s what six years of Git history look like for Zod, a TypeScript library.',
    Demo: AtlasDemo,
    note: 'Drag across the timeline. Between May and June 2025, Zod’s packages directory grew from one file to 407.',
    url: (sha = initialAtlasSha) => 'https://atlas.eacholabs.com/?repo=zod&view=repository&at=' + sha,
  },
  {
    slug: 'cattlelog',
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
          I’m a software engineer at <a href="/experience" id="experience-link" aria-label="Sealing Technologies and work history">Sealing Technologies</a>.
          I&nbsp;studied computer science at UC Davis, where I helped build <a href="/cattlelog" id="cattlelog-link">Cattlelog</a>.
        </p>
        <p>
          I’m building <a href="/sumi" id="sumi-link">Sumi</a>. I like how much thought can go into something as simple as a recipe.
        </p>
      </div>
      <nav id="projects" aria-labelledby="project-heading">
        <h2 id="project-heading">Projects</h2>
        {projects.map(({ slug, topic }) => (
          <a className="project-entry" id={slug + '-entry'} href={pathFor(slug)} key={slug}>
            <span>{pages[slug].name}</span>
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
  const { slug, opening, Demo, note, url } = projects[index]
  const next = projects[(index + 1) % projects.length]
  return (
    <>
      <p>{opening}</p>
      <Demo selection={selection} onSelectionChange={setSelection} />
      <p>{note}</p>
      <nav className="note-links" aria-label="Project links">
        {url && <External href={url(selection)}>{'Visit ' + pages[slug].name}</External>}
        <a href={pathFor(next.slug)} className="next-note" aria-label={'Next project, ' + pages[next.slug].name}>
          {pages[next.slug].name}<ArrowRightIcon aria-hidden="true" />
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

// Bookmarks from the original hash-based site still open the same note.
function currentPage(): Page {
  if (location.pathname === '/' && location.hash) {
    const slug = location.hash.slice(1)
    const legacy = slug === 'home' ? 'home' : pageAt('/' + slug)
    if (legacy) {
      history.replaceState(history.state, '', pathFor(legacy) + location.search)
      return legacy
    }
  }
  return pageAt(location.pathname) ?? 'home'
}

function navigate(page: Page, select: (page: Page) => void) {
  history.pushState(null, '', pathFor(page))
  transition(() => select(page))
}

export default function PersonalPortfolio({ initialPage }: { initialPage: Page }) {
  const [page, setPage] = useState(initialPage)
  const home = page === 'home'
  const index = projects.findIndex(project => project.slug === page)
  const heading = useRef<HTMLHeadingElement>(null)
  const previous = useRef(page)
  const source = useRef('')

  function followLink(event: MouseEvent<HTMLDivElement>) {
    if (event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return
    const link = (event.target as Element).closest('a')
    if (!link || link.target || link.hasAttribute('download') || link.origin !== location.origin) return
    const next = pageAt(link.pathname)
    if (!next) return
    event.preventDefault()
    if (home) source.current = link.id
    navigate(next, setPage)
  }

  useEffect(() => {
    if (location.hash) setPage(currentPage())
    const restore = () => {
      const next = currentPage()
      transition(() => setPage(next))
    }
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape' && !event.defaultPrevented && !home) {
        if (event.target instanceof HTMLInputElement && event.target.type === 'search' && event.target.value) return
        navigate('home', setPage)
      }
    }
    window.addEventListener('popstate', restore)
    window.addEventListener('keydown', onKey)
    return () => {
      window.removeEventListener('popstate', restore)
      window.removeEventListener('keydown', onKey)
    }
  }, [home])

  useLayoutEffect(() => {
    if (previous.current === page) {
      if (import.meta.env.DEV) updateHead(page)
      return
    }
    updateHead(page)
    previous.current = page
    window.scrollTo(0, 0)
    const target = home && source.current ? document.getElementById(source.current) : heading.current
    target?.focus({ preventScroll: true })
  }, [home, page])

  return (
    <div className="notes-site" data-view={home ? 'index' : 'note'} onClick={followLink}>
      <header className="signature">
        {home ? <h1 ref={heading} tabIndex={-1}>Eugene Cho</h1> : <a href="/">Eugene Cho</a>}
        <EchoMark />
      </header>
      <main>
        {home ? (
          <Introduction />
        ) : (
          <article className="note" key={page} aria-labelledby="note-name">
            <a className="return-link" href="/"><ArrowLeftIcon aria-hidden="true" />Home</a>
            <h1 id="note-name" ref={heading} tabIndex={-1}>
              {pages[page].name}
              {index >= 0 && <Constellation project={projects[index].slug} />}
            </h1>
            {page === 'experience' ? <WorkHistory /> : <ProjectNote index={index} />}
          </article>
        )}
      </main>
      <footer id="contact">
        <External season="spring" href={'mailto:' + email}>Email</External>
        <External season="summer" href={github}>GitHub</External>
        <External season="fall" href={linkedin}>LinkedIn</External>
        <External season="winter" href={resume}>Résumé</External>
      </footer>
      {showInsights && <Analytics />}
      {showInsights && <SpeedInsights />}
    </div>
  )
}
