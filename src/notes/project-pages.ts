import type { Page } from '@/seo'
import { initialAtlasSelection, initialCourseCode } from './project-defaults'

export const projects = {
  sumi: {
    load: async () => (await import('./sumi-demo')).SumiDemo,
    topic: 'Writing recipes',
    opening: 'Sumi is a place to write and refine a recipe, from the first draft to the version you know by heart.',
    url: undefined,
    note: 'I wanted to rethink how you view and interact with a recipe. Select a step to see what you need, or an ingredient to see where it goes.',
  },
  'evolution-atlas': {
    load: async () => (await import('./atlas-demo')).AtlasDemo,
    topic: 'Mapping Git history',
    opening: 'I built Evolution Atlas to see how a codebase takes shape over thousands of commits.',
    note: 'I mapped six years of Git history for Zod, a TypeScript library. Its packages folder grew from one file in May 2025 to 407 in June.',
    url: ({ sha, scope } = initialAtlasSelection) => {
      const query = new URLSearchParams({ repo: 'zod', view: 'repository', at: sha })
      if (scope) query.set('scope', scope)
      return 'https://atlas.eacholabs.com/?' + query
    },
  },
  cattlelog: {
    load: async () => (await import('./cattlelog-demo')).CattlelogDemo,
    topic: 'Comparing courses',
    opening: 'I helped start Cattlelog so UC\u00a0Davis students could find and compare classes. I led the team as the site grew to over 60,000 users.',
    note: 'I designed and built the grade comparison tool. It shows how grades in the same class vary by professor and quarter.',
    url: () => 'https://daviscattlelog.com/grade-distribution?courses=' + initialCourseCode,
  },
} as const

export type Project = keyof typeof projects
export const projectOrder = Object.keys(projects) as Project[]
type Demo = Awaited<ReturnType<(typeof projects)[Project]['load']>>
export type ProjectPage = { page: Project, Demo: Demo }
export type LoadedPage = ProjectPage | { page: 'home' | 'experience', Demo?: never }

// Share each import (including its stylesheet) across background preloads, link hovers and navigation.
const requests = new Map<Project, Promise<ProjectPage>>()

export function loadPage(page: Page): Promise<LoadedPage> {
  if (page === 'home' || page === 'experience') return Promise.resolve({ page })

  const request = requests.get(page)
  if (request) return request
  const loading = projects[page].load().then(Demo => ({ page, Demo }))
  requests.set(page, loading)
  loading.catch(() => requests.delete(page))
  return loading
}
