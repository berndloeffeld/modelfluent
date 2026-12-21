// Runs after `vite build`: writes every page of src/pages.ts into dist/. Static pages become plain HTML
// without JavaScript (ADR-0004), an interactive page keeps the script and an empty root (ADR-0007).
import { mkdir, readFile, writeFile } from 'node:fs/promises'
import { createElement } from 'react'
import { renderToStaticMarkup } from 'react-dom/server'
import { createServer } from 'vite'

const DIST = new URL('../dist/', import.meta.url)
const ROOT = '<div id="root"></div>'
const SCRIPT = /\s*<script type="module"[^>]*src="\/(assets\/[^"]+\.js)"[^>]*><\/script>/
const LANDING_HEAD = /<!-- landing page only[^>]*-->([\s\S]*?)<!-- \/landing page only -->/

const shell = await readFile(new URL('index.html', DIST), 'utf8')
const landingHead = shell.match(LANDING_HEAD)
if (!shell.includes(ROOT) || !SCRIPT.test(shell) || !landingHead) {
  throw new Error('prerender: dist/index.html has no empty root, no script or no landing page block')
}

const head = ({ path, title, interactive }) => {
  if (!title) return landingHead[1]
  // Search engines have no use for a page behind a sign-in.
  const second = interactive
    ? '<meta name="robots" content="noindex" />'
    : `<link rel="canonical" href="https://modelfluent.com${path}" />`
  return `<title>${title}</title>\n    ${second}`
}

const vite = await createServer({ server: { middlewareMode: true, ws: false }, appType: 'custom', logLevel: 'error' })
try {
  const { PAGES } = await vite.ssrLoadModule('/src/pages.ts')
  for (const page of PAGES) {
    let html = shell.replace(LANDING_HEAD, () => head(page).trim())
    if (!page.interactive) {
      const body = renderToStaticMarkup(createElement(page.Page))
      html = html.replace(SCRIPT, '').replace(ROOT, () => `<div id="root">${body}</div>`)
    }
    const folder = new URL(`.${page.path}`, DIST)
    await mkdir(folder, { recursive: true })
    await writeFile(new URL('index.html', folder), html)
  }
} finally {
  await vite.close()
}
