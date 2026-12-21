import type { ComponentType } from 'react'

import { App } from './App'
import { ImprintPage } from './ImprintPage'
import { LearnerApp } from './LearnerApp'
import { PrivacyPage } from './PrivacyPage'

// Every page of the site. The build writes one HTML file for each (scripts/prerender.js). The landing
// page has its title and metadata in index.html. An interactive page runs in the browser, the others are
// finished HTML without the app's JavaScript.
interface SitePage {
  path: string
  title?: string
  interactive?: boolean
  Page: ComponentType
}

export const PAGES: SitePage[] = [
  { path: '/', Page: App },
  { path: '/imprint/', title: 'Imprint | ModelFluent', Page: ImprintPage },
  { path: '/privacy/', title: 'Privacy | ModelFluent', Page: PrivacyPage },
  { path: '/app/', title: 'ModelFluent', interactive: true, Page: LearnerApp },
]
