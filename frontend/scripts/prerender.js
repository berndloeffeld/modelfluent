// Runs after `vite build`: writes every page of src/pages.ts into dist/ as plain HTML and removes the
// JavaScript, which the static pages do not need (ADR-0004).
import { mkdir, readFile, rm, writeFile } from 'node:fs/promises'
import { createElement } from 'react'
import { renderToStaticMarkup } from 'react-dom/server'
import { createServer } from 'vite'

const DIST = new URL('../dist/', import.meta.url)
const ROOT = '<div id="root"></div>'
const SCRIPT = /\s*<script type="module"[^>]*src="\/(assets\/[^"]+\.js)"[^>]*><\/script>/
const LANDING_HEAD = /<!-- landing page only[^>]*-->([\s\S]*?)<!-- \/landing page only -->/

const shell = await readFile(new URL('index.html', DIST), 'utf8')
const script = shell.match(SCRIPT)
const landingHead = shell.match(LANDING_HEAD)
if (!shell.includes(ROOT) || !script || !landingHead) {
  throw new Error('prerender: dist/index.html has no empty root, no script or no landing page block')
}

const head = ({ path, title }) =>
  title ? `<title>${title}</title>\n    <link rel="canonical" href="https://modelfluent.com${path}" />` : landingHead[1]

const vite = await createServer({ server: { middlewareMode: true, ws: false }, appType: 'custom', logLevel: 'error' })
try {
  const { PAGES } = await vite.ssrLoadModule('/src/pages.ts')
  for (const page of PAGES) {
    const body = renderToStaticMarkup(createElement(page.Page))
    const html = shell
      .replace(SCRIPT, '')
      .replace(LANDING_HEAD, () => head(page).trim())
      .replace(ROOT, () => `<div id="root">${body}</div>`)
    const folder = new URL(`.${page.path}`, DIST)
    await mkdir(folder, { recursive: true })
    await writeFile(new URL('index.html', folder), html)
  }
  await rm(new URL(script[1], DIST))
} finally {
  await vite.close()
}
