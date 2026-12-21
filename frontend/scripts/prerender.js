// Runs after `vite build`: writes every page of src/pages.ts into dist/. Static pages become plain HTML
// without the app's JavaScript (ADR-0004), an interactive page keeps the script and an empty root (ADR-0007).
import { mkdir, readFile, writeFile } from 'node:fs/promises'
import { createElement } from 'react'
import { renderToStaticMarkup } from 'react-dom/server'
import { createServer } from 'vite'

const DIST = new URL('../dist/', import.meta.url)
const ROOT = '<div id="root"></div>'
const SCRIPT = /\s*<script type="module"[^>]*src="\/(assets\/[^"]+\.js)"[^>]*><\/script>/
const LANDING_HEAD = /<!-- landing page only[^>]*-->([\s\S]*?)<!-- \/landing page only -->/

// Visitor statistics (ADR-0008): on the static pages only, and only in a build that knows the website id.
const websiteId = process.env.UMAMI_WEBSITE_ID ?? ''
if (websiteId && !/^[0-9a-f]{8}(-[0-9a-f]{4}){3}-[0-9a-f]{12}$/i.test(websiteId)) {
  throw new Error('prerender: UMAMI_WEBSITE_ID is not a website id from Umami')
}
const ANALYTICS =
  '<script defer src="https://cloud.umami.is/script.js"' +
  ` data-website-id="${websiteId}" data-domains="modelfluent.com"` +
  ' data-salt-rotation="daily" data-do-not-track="true"></script>'

const shell = await readFile(new URL('index.html', DIST), 'utf8')
const landingHead = shell.match(LANDING_HEAD)
if (!shell.includes(ROOT) || !SCRIPT.test(shell) || !landingHead) {
  throw new Error('prerender: dist/index.html has no empty root, no script or no landing page block')
}

const head = ({ path, title, description, interactive }) => {
  if (!title) return landingHead[1]
  const tags = [`<title>${title}</title>`]
  // Search engines have no use for a page behind a sign-in.
  if (interactive) tags.push('<meta name="robots" content="noindex" />')
  else tags.push(`<link rel="canonical" href="https://modelfluent.com${path}" />`)
  if (description) {
    tags.push(
      `<meta name="description" content="${description}" />`,
      '<meta property="og:type" content="article" />',
      '<meta property="og:site_name" content="ModelFluent" />',
      `<meta property="og:url" content="https://modelfluent.com${path}" />`,
      `<meta property="og:title" content="${title}" />`,
      `<meta property="og:description" content="${description}" />`,
      '<meta property="og:image" content="https://modelfluent.com/og.png" />',
      '<meta name="twitter:card" content="summary_large_image" />',
    )
  }
  return tags.join('\n    ')
}

const vite = await createServer({ server: { middlewareMode: true, ws: false }, appType: 'custom', logLevel: 'error' })
try {
  const { PAGES } = await vite.ssrLoadModule('/src/pages.ts')
  for (const page of PAGES) {
    let html = shell.replace(LANDING_HEAD, () => head(page).trim())
    if (!page.interactive) {
      const body = renderToStaticMarkup(createElement(page.Page))
      html = html.replace(SCRIPT, '').replace(ROOT, () => `<div id="root">${body}</div>`)
      if (websiteId) html = html.replace('</head>', `  ${ANALYTICS}\n  </head>`)
    }
    const folder = new URL(`.${page.path}`, DIST)
    await mkdir(folder, { recursive: true })
    await writeFile(new URL('index.html', folder), html)
  }
} finally {
  await vite.close()
}
