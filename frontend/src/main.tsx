import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'

import '@fontsource-variable/inter'
import '@fontsource-variable/newsreader/opsz.css'

import './index.css'
import { PAGES } from './pages'

// In development only: production serves each page as finished HTML.
const { Page } = PAGES.find(({ path }) => path === location.pathname) ?? PAGES[0]

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <Page />
  </StrictMode>,
)
