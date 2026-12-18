import { App } from './App'
import { ImprintPage } from './ImprintPage'
import { PrivacyPage } from './PrivacyPage'

// Every page of the site. The build writes one HTML file for each (scripts/prerender.js). The landing
// page has its title and metadata in index.html.
export const PAGES = [
  { path: '/', Page: App },
  { path: '/imprint/', title: 'Imprint | ModelFluent', Page: ImprintPage },
  { path: '/privacy/', title: 'Privacy | ModelFluent', Page: PrivacyPage },
]
