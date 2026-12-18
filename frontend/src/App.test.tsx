import { render, screen, within } from '@testing-library/react'
import { expect, test } from 'vitest'

import curriculum from '../../docs/curriculum.md?raw'
import { App } from './App'

test('shows the product name and what it is for', () => {
  render(<App />)
  expect(screen.getByRole('banner')).toHaveTextContent('modelfluent')
  expect(screen.getByRole('heading', { level: 1, name: /lead the team that builds with them/ })).toBeInTheDocument()
})

test('leads to the contact address', () => {
  render(<App />)
  expect(screen.getByRole('link', { name: 'Ask for a beta invite' })).toHaveAttribute(
    'href',
    'mailto:contact@modelfluent.com?subject=ModelFluent%20beta',
  )
})

test('lists the modules of the curriculum', () => {
  render(<App />)
  const section = screen.getByRole('region', { name: 'What you will learn' })
  const shown = within(section)
    .getAllByRole('heading', { level: 3 })
    .map((heading) => heading.textContent)
  expect(shown).toEqual([...curriculum.matchAll(/^## Module \d+: (.+)$/gm)].map(([, title]) => title))
})
