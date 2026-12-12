import { StrictMode } from 'react'
import { createRoot, hydrateRoot } from 'react-dom/client'
import '@fontsource-variable/dm-sans'
import PersonalPortfolio from '@/components/personal-portfolio'
import { pageAt } from '@/seo'
import { loadPage } from '@/notes/project-pages'

const root = document.getElementById('root')!
const page = pageAt(location.pathname) ?? 'home'

loadPage(page).then(initialPage => {
  const app = <StrictMode><PersonalPortfolio initialPage={initialPage} /></StrictMode>
  if (root.hasChildNodes()) hydrateRoot(root, app)
  else createRoot(root).render(app)
})
