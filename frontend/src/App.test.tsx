import { render, screen, within } from '@testing-library/react'
import { expect, test } from 'vitest'

import curriculum from '../../docs/curriculum.md?raw'
import sitemap from '../public/sitemap.xml?raw'
import { App } from './App'
import { PAGES } from './pages'

test('shows the product name and what it is for', () => {
  render(<App />)
  expect(screen.getByRole('banner')).toHaveTextContent('modelfluent')
  expect(screen.getByRole('heading', { level: 1, name: /fluent in large language models/ })).toBeInTheDocument()
})

test('leads to the contact address', () => {
  render(<App />)
  expect(screen.getByRole('link', { name: 'Contact' })).toHaveAttribute('href', 'mailto:contact@modelfluent.com')
})

test('lists the modules of the curriculum', () => {
  render(<App />)
  const section = screen.getByRole('region', { name: 'What you will learn' })
  const shown = within(section)
    .getAllByRole('heading', { level: 3 })
    .map((heading) => heading.textContent)
  expect(shown).toEqual([...curriculum.matchAll(/^## Module \d+: (.+)$/gm)].map(([, title]) => title))
})

test('leads to the page about the learning method', () => {
  render(<App />)
  expect(screen.getByRole('link', { name: /count as learned/ })).toHaveAttribute('href', '/learning-method/')
})

test('the sitemap lists the landing page and every page with a description', () => {
  const listed = [...sitemap.matchAll(/<loc>https:\/\/modelfluent\.com(.+)<\/loc>/g)].map(([, path]) => path)
  expect(listed).toEqual(PAGES.filter(({ path, description }) => path === '/' || description).map(({ path }) => path))
})
