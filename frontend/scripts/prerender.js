// Runs after `vite build`: writes the landing page into dist/index.html as plain HTML and removes
// the JavaScript, which the static page does not need (ADR-0004).
import { readFile, rm, writeFile } from 'node:fs/promises'
import { createElement } from 'react'
import { renderToStaticMarkup } from 'react-dom/server'
import { createServer } from 'vite'

const DIST = new URL('../dist/', import.meta.url)
const ROOT = '<div id="root"></div>'
const SCRIPT = /\s*<script type="module"[^>]*src="\/(assets\/[^"]+\.js)"[^>]*><\/script>/

const page = new URL('index.html', DIST)
const shell = await readFile(page, 'utf8')
const script = shell.match(SCRIPT)
if (!shell.includes(ROOT) || !script) throw new Error('prerender: dist/index.html has no empty root or no script')

const vite = await createServer({ server: { middlewareMode: true, ws: false }, appType: 'custom', logLevel: 'error' })
try {
  const { App } = await vite.ssrLoadModule('/src/App.tsx')
  const html = renderToStaticMarkup(createElement(App))
  await writeFile(
    page,
    shell.replace(SCRIPT, '').replace(ROOT, () => `<div id="root">${html}</div>`),
  )
  await rm(new URL(script[1], DIST))
} finally {
  await vite.close()
}
