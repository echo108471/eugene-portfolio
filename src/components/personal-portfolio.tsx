import { useCallback, useEffect, useLayoutEffect, useRef, useState, type MouseEvent } from 'react'
import { ArrowLeftIcon, ArrowRightIcon } from '@heroicons/react/20/solid'
import { Analytics } from '@vercel/analytics/react'
import { SpeedInsights } from '@vercel/speed-insights/react'
import { experience } from '@/profile'
import pages from '@/pages.json'
import { pageAt, pathFor, updateHead, type Page } from '@/seo'
import EchoMark from '@/notes/echo-mark'
import { transition } from '@/notes/transition'
import { loadPage, projectOrder, projects, type LoadedPage, type Project, type ProjectPage } from '@/notes/project-pages'
import '@/notes/notes.css'
import type { AtlasSelection } from '@/notes/project-defaults'
import { Constellation } from '@/notes/night-sky'
import { Contact, External } from '@/notes/link-art'

const showInsights = import.meta.env.VITE_VERCEL_ENV === 'production'

function projectLink(page: Project) {
  const prepare = () => { void loadPage(page) }
  return { href: pathFor(page), onPointerEnter: prepare, onFocus: prepare }
}

function Introduction() {
  useEffect(() => {
    function preloadProjects() {
      for (const slug of projectOrder) void loadPage(slug)
    }

    if (document.readyState === 'complete') {
      preloadProjects()
      return
    }
    window.addEventListener('load', preloadProjects, { once: true })
    return () => window.removeEventListener('load', preloadProjects)
  }, [])

  return (
    <>
      <div className="letter">
        <p>
          I’m a software engineer at <a href="/experience" id="experience-link" aria-label="Sealing Technologies and work history">Sealing Technologies</a>.
          I&nbsp;studied computer science at UC Davis, where I helped build <a {...projectLink('cattlelog')} id="cattlelog-link">Cattlelog</a>.
        </p>
        <p>
          I’m building <a {...projectLink('sumi')} id="sumi-link">Sumi</a>, rethinking how we write and interact with recipes.
        </p>
      </div>
      <nav id="projects" aria-labelledby="project-heading">
        <h2 id="project-heading">Projects</h2>
        {projectOrder.map(slug => (
          <a className="project-entry" id={slug + '-entry'} {...projectLink(slug)} key={slug}>
            <span>{pages[slug].name}</span>
            <span className="leader"><Constellation project={slug} /></span>
            <span className="entry-topic">{projects[slug].topic}</span>
            <ArrowRightIcon className="entry-arrow" aria-hidden="true" />
          </a>
        ))}
      </nav>
    </>
  )
}

function ProjectNote({ page, Demo }: ProjectPage) {
  const [selection, setSelection] = useState<AtlasSelection>()
  const { opening, note, url } = projects[page]
  const next = projectOrder[(projectOrder.indexOf(page) + 1) % projectOrder.length]
  return (
    <>
      <p>{opening}</p>
      <div className="project-demo" data-project={page}>
        <Demo selection={selection} onSelectionChange={setSelection} />
      </div>
      <p>{note}</p>
      <nav className="note-links" aria-label="Project links">
        {url && <External href={url(selection)}>{'Visit ' + pages[page].name}</External>}
        <a {...projectLink(next)} className="next-note" aria-label={'Next project, ' + pages[next].name}>
          {pages[next].name}<ArrowRightIcon aria-hidden="true" />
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

export default function PersonalPortfolio({ initialPage }: { initialPage: LoadedPage }) {
  const [{ page, Demo }, setPage] = useState(initialPage)
  const home = page === 'home'
  const heading = useRef<HTMLHeadingElement>(null)
  const previous = useRef(page)
  const source = useRef('')
  const navigation = useRef(0)

  const navigate = useCallback(async (next: Page, push = true) => {
    const id = ++navigation.current
    let destination: LoadedPage
    try {
      destination = await loadPage(next)
    } catch {
      // A deploy can invalidate a chunk URL. The prerendered page still works.
      if (id === navigation.current) location.assign(pathFor(next))
      return
    }

    // Capture the new view only when the whole note is ready. A later click
    // or history traversal supersedes any slower import.
    if (id !== navigation.current) return
    transition(() => {
      if (id !== navigation.current) return
      if (push) history.pushState(null, '', pathFor(next))
      setPage(destination)
    })
  }, [])

  function followLink(event: MouseEvent<HTMLDivElement>) {
    if (event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return
    const link = (event.target as Element).closest('a')
    if (!link || link.target || link.hasAttribute('download') || link.origin !== location.origin) return
    const next = pageAt(link.pathname)
    if (!next) return
    event.preventDefault()
    if (home) source.current = link.id
    void navigate(next)
  }

  useEffect(() => {
    const restore = () => { void navigate(currentPage(), false) }
    if (location.hash) restore()
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape' && !event.defaultPrevented && !home) {
        void navigate('home')
      }
    }
    window.addEventListener('popstate', restore)
    window.addEventListener('keydown', onKey)
    return () => {
      window.removeEventListener('popstate', restore)
      window.removeEventListener('keydown', onKey)
    }
  }, [home, navigate])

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
              {Demo && <Constellation project={page} />}
            </h1>
            {Demo ? <ProjectNote page={page} Demo={Demo} /> : <WorkHistory />}
          </article>
        )}
      </main>
      <Contact />
      {showInsights && <Analytics />}
      {showInsights && <SpeedInsights />}
    </div>
  )
}
