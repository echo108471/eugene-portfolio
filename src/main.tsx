import { StrictMode } from 'react'
import { createRoot, hydrateRoot } from 'react-dom/client'
import '@fontsource-variable/dm-sans'
import PersonalPortfolio from '@/components/personal-portfolio'
import { pageAt } from '@/seo'

const root = document.getElementById('root')!
const page = pageAt(location.pathname) ?? 'home'
const app = <StrictMode><PersonalPortfolio initialPage={page} /></StrictMode>

if (root.hasChildNodes()) hydrateRoot(root, app)
else createRoot(root).render(app)
