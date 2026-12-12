import { expect, test, type Page } from '@playwright/test'

// Wait for hydration before interacting with server-rendered controls.
async function openPage(page: Page, path: string) {
  await page.goto(path)
  await expect(page.getByRole('button', { name: /Switch to (light|dark) mode/ })).toBeVisible()
}

async function delayAtlas(page: Page) {
  let release!: () => void
  const gate = new Promise<void>(resolve => { release = resolve })
  await page.route(/\/atlas-demo-.*\.js$/, async route => {
    await gate
    await route.continue()
  })
  return release
}

test('home preloads each demo once and restores focus after Back', async ({ page }) => {
  const assets: string[] = []
  page.on('requestfinished', request => {
    const match = new URL(request.url()).pathname.match(/\/(sumi|atlas|cattlelog)-demo-[^/]+\.(js|css)$/)
    if (match) assets.push(match[1] + '.' + match[2])
  })
  await openPage(page, '/')
  const expected = ['atlas', 'cattlelog', 'sumi'].flatMap(name => [name + '.css', name + '.js'])
  await expect.poll(() => [...assets].sort()).toEqual(expected)

  for (const slug of ['sumi', 'evolution-atlas', 'cattlelog']) {
    const entry = page.locator('#' + slug + '-entry')
    await entry.click()
    await expect(page).toHaveURL('/' + slug)
    await expect(page.locator('#note-name')).toBeFocused()
    await expect(page.locator('[data-project="' + slug + '"] > section')).toBeVisible()
    await page.goBack()
    await expect(entry).toBeFocused()
  }
  expect(assets.sort()).toEqual(expected)
})

test('a pending demo keeps the home page visible until the note is ready', async ({ page }) => {
  const release = await delayAtlas(page)
  await openPage(page, '/')
  try {
    await page.locator('#evolution-atlas-entry').click()
    await expect(page.locator('#projects')).toBeVisible()
    await expect(page.getByText(/Loading/)).toHaveCount(0)
  } finally {
    release()
  }
  await expect(page.getByRole('slider', { name: 'Repository checkpoint' })).toBeVisible()
})

test('Sumi previews a second component without changing the pinned ingredients', async ({ page }) => {
  await openPage(page, '/sumi')
  const honey = page.getByRole('button', { name: 'Focus Honey butter' })
  const toast = page.getByRole('region', { name: 'Toast method' })
  const bowl = page.getByRole('button', { name: 'Select equipment: Bowl' })
  await honey.click()
  await toast.getByRole('button', { name: /Melt/ }).hover()
  await expect(honey).toHaveAttribute('aria-pressed', 'true')
  await expect(toast).toHaveAttribute('data-lit', 'true')
  await expect(bowl).toHaveAttribute('data-lit', 'true')
  await honey.click()
  await expect(honey).toHaveAttribute('aria-pressed', 'false')
  await expect(bowl).toHaveAttribute('data-lit', 'true')
  await page.getByRole('heading', { name: 'Honey butter toast' }).hover()
  await expect(bowl).toHaveAttribute('data-lit', 'false')
})

test('Cattlelog uses the campus average when cleared and keeps selections across tabs', async ({ page }) => {
  await openPage(page, '/cattlelog')
  const doty = page.getByRole('checkbox', { name: /David Doty/ })
  await doty.uncheck()
  await page.getByRole('checkbox', { name: /Isaac Kim/ }).uncheck()
  const average = page.getByText('UC Davis avg.', { exact: false })
  await expect(average).toBeVisible()
  await doty.check()
  await expect(average).toBeHidden()
  await page.getByRole('tab', { name: 'Distribution' }).press('ArrowRight')
  await expect(page.getByRole('tab', { name: 'GPA Trend' })).toBeFocused()
  const trend = page.getByRole('tabpanel', { name: 'GPA Trend' })
  await expect(trend).toBeVisible()
  await expect(trend.getByRole('columnheader')).toHaveText(['Quarter', 'David Doty'])
})

test('Atlas carries the selected checkpoint into a folder and the Visit link', async ({ page }) => {
  await openPage(page, '/evolution-atlas')
  const visit = page.getByRole('link', { name: 'Visit Evolution Atlas' })
  const initial = await visit.getAttribute('href')
  await page.getByRole('slider', { name: 'Repository checkpoint' }).press('ArrowRight')
  await expect(visit).not.toHaveAttribute('href', initial!)
  const checkpoint = await visit.getAttribute('href')
  await page.getByRole('button', { name: 'Open packages structure', exact: true }).click()
  await expect(page.getByRole('navigation', { name: 'Repository scope' })).toContainText('packages')
  await expect(visit).toHaveAttribute('href', checkpoint + '&scope=packages')
  await page.keyboard.press('Escape')
  await expect(visit).toHaveAttribute('href', checkpoint!)
})

test('Atlas accounts for folders that exist between timeline samples', async ({ page }) => {
  await openPage(page, '/evolution-atlas')
  await page.getByRole('button', { name: 'Next checkpoint' }).click()
  for (const folder of ['packages', 'packages/zod', 'packages/zod/v3']) {
    await page.getByRole('button', { name: 'Open ' + folder + ' structure', exact: true }).click()
  }
  await expect(page.locator('.atlas-demo header')).toContainText('83 files')
  await expect(page.locator('.shape-label small')).toHaveText(['6 files', '77 files'])
})

test('a faster second choice supersedes an unfinished project', async ({ page }) => {
  const release = await delayAtlas(page)
  await openPage(page, '/')
  const loaded = page.waitForEvent('requestfinished', request => /atlas-demo-.*\.js$/.test(request.url()))
  try {
    await page.locator('#evolution-atlas-entry').click()
    await page.locator('#sumi-entry').click()
    await expect(page.locator('.sumi-demo')).toBeVisible()
  } finally {
    release()
  }
  await loaded
  await page.waitForLoadState('networkidle')
  await expect(page).toHaveURL('/sumi')
  await page.goBack()
  await expect(page.locator('#sumi-entry')).toBeFocused()
})
