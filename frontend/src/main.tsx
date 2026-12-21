import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'

import '@fontsource-variable/inter'
import '@fontsource-variable/newsreader/opsz.css'

import './index.css'
import { PAGES } from './pages'

// In production only the interactive pages run this; the others are finished HTML.
const { Page } = PAGES.find(({ path }) => path === location.pathname) ?? PAGES[0]

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <Page />
  </StrictMode>,
)
