// Run with node scripts/atlas-demo.mjs /path/to/evolution-atlas after installing Atlas.
// Only project the published, redacted Zod snapshot. The private analysis tree is never read.
import { readFileSync, writeFileSync } from 'node:fs'
import { createRequire } from 'node:module'
import { resolve } from 'node:path'
import { fileURLToPath } from 'node:url'

const source = resolve(process.argv[2] ?? '../evolution-atlas')
const output = fileURLToPath(new URL('../', import.meta.url))
const read = (path) => readFileSync(resolve(source, path), 'utf8')
const zod = 'publication/assets/zod/'
const dataset = JSON.parse(read(zod + 'zod.json'))
const { source: provenance } = JSON.parse(read(zod + 'zod-PROVENANCE.json'))
if (provenance.commit !== dataset.episodes.at(-1).commitSha ||
    dataset.structuralEpisodes.length || dataset.contributors.length ||
    dataset.episodes.some((episode) => episode.subject !== 'Observed commit ' + episode.shortSha)) {
  throw new Error('Expected the published redacted Zod history without structural candidates.')
}

// Run the actual repository view models, including their per-scope replay and grouping.
// Bundling here keeps the Atlas build toolchain out of the portfolio's dependencies.
const { buildSync } = createRequire(resolve(source, 'package.json'))('esbuild')
const bundle = buildSync({
  stdin: {
    contents: "export * from './directoryLifespans'; export * from './repositorySnapshots'",
    resolveDir: resolve(source, 'src'),
  },
  bundle: true, write: false, format: 'esm', platform: 'node',
})
const { buildRepositoryShape, buildRepositoryTimeMachine, childScopePath } =
  await import('data:text/javascript;base64,' + Buffer.from(bundle.outputFiles[0].contents).toString('base64'))
const story = {
  rangeStart: Date.parse(dataset.timeRange.firstAuthoredAt),
  rangeEnd: Date.parse(dataset.timeRange.lastAuthoredAt),
  structuralEvents: [],
}

// The same paths and directory summaries recur across dates and parent scopes.
function dictionary() {
  const ids = new Map()
  const values = []
  function add(value) {
    const key = JSON.stringify(value)
    if (!ids.has(key)) ids.set(key, values.push(value) - 1)
    return ids.get(key)
  }
  return { add, values }
}
const paths = dictionary()
const nodes = dictionary()
const snapshots = dictionary()
const scopes = []
const root = buildRepositoryTimeMachine(dataset, story)
const dateFormat = new Intl.DateTimeFormat('en-US', {
  day: 'numeric', month: 'short', year: 'numeric', timeZone: 'UTC',
})
const checkpoints = root.checkpoints.map(({ episode, percent }) => {
  const supports = (item) => item.evidence.some((ref) => ref.commitSha === episode.commitSha)
  const lifecycle = dataset.semanticEpisodes.filter(supports)
  const features = dataset.featureCandidates.filter((item) =>
    supports(item) || lifecycle.some((candidate) => candidate.featureId === item.id))
  return {
    label: dateFormat.format(new Date(episode.authoredAt)),
    percent, sha: episode.commitSha, date: episode.authoredAt,
    changes: episode.changes.map(({ status, previousPath, path }) => ({
      status, path: paths.add(previousPath ? previousPath + ' → ' + path : path),
    })),
    features: features.map(({ id, label }) => ({ id, label, featureId: id })),
    lifecycle: lifecycle.map(({ id, label, lifecycleStage, featureId }) => ({ id, featureId, label: lifecycleStage + ' · ' + label })),
  }
})

function visit(scopePath) {
  const shape = buildRepositoryShape(dataset, story, scopePath)
  const replay = scopePath ? buildRepositoryTimeMachine(dataset, story, scopePath) : root
  const tracks = shape.tracks.map((track) => ({
    label: track.label,
    currentFileCount: track.currentFileCount,
    drillPath: childScopePath(scopePath, track),
    samples: track.samples,
  }))
  scopes.push({
    scopePath,
    tracks,
    peakFileCount: shape.peakFileCount,
    hiddenTrackCount: shape.hiddenTrackCount,
    snapshots: replay.checkpoints.map(({ episode, changes, totalFiles, nodes: entries }, i) => {
      if (episode.commitSha !== checkpoints[i]?.sha) throw new Error('Checkpoint alignment changed')
      return snapshots.add({
        totalFiles,
        changes: { ...changes, paths: changes.paths.map(paths.add) },
        nodes: entries.map(({ label, fileCount, groupedPathCount, children }) => nodes.add({
          label, fileCount, groupedPathCount: groupedPathCount ?? 0,
          children: children.map(({ label, fileCount }) => ({ label, fileCount })),
        })),
      })
    }),
  })
  for (const { drillPath } of tracks) if (drillPath) visit(drillPath)
}
visit('')
const data = {
  rangeStart: story.rangeStart, rangeEnd: story.rangeEnd, checkpoints, scopes,
  snapshots: snapshots.values, paths: paths.values, nodes: nodes.values,
}
writeFileSync(resolve(output, 'src/notes/atlas-zod.json'), JSON.stringify(data) + '\n')
writeFileSync(resolve(output, 'public/atlas-notices.txt'), [
  'Evolution Atlas repository preview',
  'Adapted from Evolution Atlas for a standalone portfolio demo with precomputed scopes.',
  'Zod history from ' + provenance.url + ' through ' + provenance.commit + '.',
  'The published snapshot omits original commit messages and contributor identities.',
  'Feature and lifecycle labels are model-generated candidates.',
  read(zod + 'zod-LICENSE.txt'),
  read('LICENSE'),
].join('\n'))
