// Standalone playback of the published Zod history. See scripts/atlas-demo.mjs.
import { useLayoutEffect, useRef, useState } from 'react'
import { FaGithub } from 'react-icons/fa6'
import {
  LuArrowUpRight, LuChartNoAxesGantt, LuChevronDown, LuChevronLeft, LuChevronRight,
  LuFolder, LuGitBranch, LuGitCommitHorizontal,
} from 'react-icons/lu'
import { AtlasShape } from './atlas-shape'
import zod from './atlas-zod.json'
import { initialAtlasSelection, type AtlasSelection } from './project-defaults'
import './atlas-demo.css'

type Checkpoint = typeof zod.checkpoints[number]
type Snapshot = typeof zod.snapshots[number]
const last = zod.checkpoints.length - 1
const views = { Timeline: LuChartNoAxesGantt, Files: LuFolder, Commit: LuGitCommitHorizontal }
type View = keyof typeof views

function Files({ snapshot }: { snapshot: Snapshot }) {
  if (!snapshot.totalFiles) return <p>No files in this folder at this date.</p>
  return snapshot.nodes.map(id => {
    const node = zod.nodes[id]
    return (
      <details key={id} className="atlas-folder">
        <summary>
          <LuChevronRight aria-hidden />
          <span>{node.label}</span>
          <i aria-hidden style={{ width: node.fileCount / snapshot.totalFiles * 100 + '%' }} />
          <span>{node.fileCount}</span>
        </summary>
        {node.children.map(child => (
          <div key={child.label}><span>{child.label}</span><span>{child.fileCount}</span></div>
        ))}
      </details>
    )
  })
}

function CommitEvidence({ checkpoint }: { checkpoint: Checkpoint }) {
  const groups = [
    { title: 'Candidate features', links: checkpoint.features },
    { title: 'Candidate lifecycle stages', links: checkpoint.lifecycle },
  ]
  return (
    <div className="atlas-commit">
      <a href={'https://github.com/colinhacks/zod/commit/' + checkpoint.sha} target="_blank" rel="noreferrer">
        <FaGithub aria-hidden /> colinhacks/zod <code>{checkpoint.sha.slice(0, 8)}</code><LuArrowUpRight aria-hidden />
      </a>
      {groups.map(({ title, links }) => links.length > 0 && (
        <section key={title}>
          <h3>{title}</h3>
          {links.map(({ id, featureId, label }) => (
            <a key={id} target="_blank" rel="noreferrer"
              href={'https://atlas.eacholabs.com/?' + new URLSearchParams({
                repo: 'zod', view: 'features', evidence: 'all', feature: featureId, sel: id,
              })}>
              {label}<LuArrowUpRight aria-hidden />
            </a>
          ))}
        </section>
      ))}
      <h3>Paths changed in this commit</h3>
      {checkpoint.changes.length ? (
        <ul>
          {checkpoint.changes.map(({ status, path }, index) => (
            <li key={index}><span>{status}</span><code>{zod.paths[path]}</code></li>
          ))}
        </ul>
      ) : <p>No changes relative to the first parent.</p>}
    </div>
  )
}

function Changes({ changes, previous }: { changes: Snapshot['changes'], previous?: string }) {
  const { paths, commitCount } = changes
  const [open, setOpen] = useState(false)
  return (
    <div className="atlas-changes">
      <div className="atlas-stats" aria-label="File changes">
        {(['added', 'moved', 'removed', 'modified'] as const).map(key => (
          <div key={key}><strong>{changes[key]}</strong>{key}</div>
        ))}
      </div>
      <details onToggle={event => setOpen(event.currentTarget.open)}>
        <summary>
          <span>{commitCount} commit{commitCount === 1 ? '' : 's'}{previous && ' since ' + previous}</span>
          <span>{paths.length} path{paths.length === 1 ? '' : 's'} <LuChevronDown aria-hidden /></span>
        </summary>
        {open && (paths.length ? (
          <ul aria-label="Changed paths in this interval">
            {paths.map(id => <li key={id}><code>{zod.paths[id]}</code></li>)}
          </ul>
        ) : <p>No paths changed in this folder.</p>)}
      </details>
    </div>
  )
}

export function AtlasDemo({ selection = initialAtlasSelection, onSelectionChange }: {
  selection?: AtlasSelection
  onSelectionChange: (selection: AtlasSelection) => void
}) {
  const [view, setView] = useState<View>('Timeline')
  const scope = zod.scopes.find(({ scopePath }) => scopePath === selection.scope) ?? zod.scopes[0]
  const parts = scope.scopePath.split('/').filter(Boolean)
  const crumbs = [
    { label: parts.length ? 'zod' : 'colinhacks/zod', path: '' },
    ...parts.map((label, index) => ({ label, path: parts.slice(0, index + 1).join('/') })),
  ]
  const index = zod.checkpoints.findIndex(({ sha }) => sha.slice(0, 8) === selection.sha)
  const selected = index >= 0 ? index : last
  const checkpoint = zod.checkpoints[selected]
  const snapshot = zod.snapshots[scope.snapshots[selected]]
  const snapshotKey = checkpoint.sha + ':' + scope.scopePath
  const breadcrumb = useRef<HTMLElement>(null)
  const timeline = useRef<HTMLButtonElement>(null)
  const previousScope = useRef(scope)
  useLayoutEffect(() => {
    if (previousScope.current !== scope) breadcrumb.current?.focus()
    previousScope.current = scope
  }, [scope])

  function select(next: number, path = scope.scopePath) {
    // All scopes share the same checkpoints. Carry the exact date into the folder and Visit link.
    onSelectionChange({ sha: zod.checkpoints[next].sha.slice(0, 8), scope: path })
  }

  return (
    <section className="atlas-demo" aria-label="Evolution Atlas directory lifespans for Zod"
      onKeyDown={event => {
        if (event.key !== 'Escape' || event.defaultPrevented) return
        const open = (event.target as Element).closest('details[open]') ??
          event.currentTarget.querySelector('details[open]')
        if (open instanceof HTMLDetailsElement) {
          open.open = false
          open.querySelector('summary')?.focus()
        } else if (view !== 'Timeline') {
          setView('Timeline')
          timeline.current?.focus()
        } else if (parts.length) {
          select(selected, crumbs[crumbs.length - 2].path)
        } else return
        event.preventDefault()
      }}
    >
      <header>
        <nav aria-label="Repository scope" tabIndex={-1} ref={breadcrumb}>
          <LuGitBranch aria-hidden />
          {crumbs.map(({ label, path }, i) => (
            <span key={path}>
              {i > 0 && <span aria-hidden>/</span>}
              {path === scope.scopePath
                ? <strong aria-current="location">{label}</strong>
                : <button type="button" onClick={() => select(selected, path)}>{label}</button>}
            </span>
          ))}
        </nav>
        <span aria-live="polite" aria-atomic="true">
          <span className="sr-only">{checkpoint.label}, </span>
          {snapshot.totalFiles} file{snapshot.totalFiles === 1 ? '' : 's'}
        </span>
      </header>

      <div className="atlas-controls">
        <div role="group" aria-label="Repository view">
          {(Object.keys(views) as View[]).map(name => {
            const Icon = views[name]
            return (
              <button type="button" key={name} ref={name === 'Timeline' ? timeline : undefined}
                aria-pressed={view === name} onClick={() => setView(name)}>
                <Icon aria-hidden />{name}
              </button>
            )
          })}
        </div>
        <div role="group" aria-label="Checkpoint navigation">
          <button type="button" disabled={selected === 0} aria-label="Previous checkpoint" onClick={() => select(selected - 1)}>
            <LuChevronLeft aria-hidden />
          </button>
          <time dateTime={checkpoint.date}>{checkpoint.label}</time>
          <button type="button" disabled={selected === last} aria-label="Next checkpoint" onClick={() => select(selected + 1)}>
            <LuChevronRight aria-hidden />
          </button>
        </div>
      </div>

      <div hidden={view !== 'Timeline'}>
        <AtlasShape key={scope.scopePath} scope={scope} selected={selected} onSelect={select}
          onScope={path => select(selected, path)} />
      </div>
      {view !== 'Timeline' && (
        <div className="atlas-list" key={view + snapshotKey} tabIndex={0} role="region" aria-label={view}>
          {view === 'Files' ? <Files snapshot={snapshot} /> : <CommitEvidence checkpoint={checkpoint} />}
        </div>
      )}
      <Changes key={snapshotKey} changes={snapshot.changes} previous={zod.checkpoints[selected - 1]?.label} />
    </section>
  )
}
