import { render, screen } from '@testing-library/react'
import { expect, test, vi } from 'vitest'

import { PAGES } from './pages'

test.each(PAGES)('$path leads to the imprint and the privacy notice', ({ Page }) => {
  render(<Page />)
  expect(screen.getByRole('link', { name: 'Imprint' })).toHaveAttribute('href', '/imprint/')
  expect(screen.getByRole('link', { name: 'Privacy' })).toHaveAttribute('href', '/privacy/')
})

test.each(PAGES.filter(({ path }) => path !== '/'))('$path names the operator and the address', ({ Page }) => {
  vi.stubEnv('VITE_OPERATOR_ADDRESS', 'Example Street 1 | 12345 Example City')
  render(<Page />)
  for (const text of ['Bernd Löffeld', 'Example Street 1', '12345 Example City', 'contact@modelfluent.com']) {
    expect(screen.getByText(text)).toBeInTheDocument()
  }
})

test('a missing address is easy to notice', () => {
  vi.stubEnv('VITE_OPERATOR_ADDRESS', '')
  const [, { Page }] = PAGES
  render(<Page />)
  expect(screen.getByText(/Address not set/)).toBeInTheDocument()
})
