import { render, screen } from '@testing-library/react'
import { expect, test, vi } from 'vitest'

import { PAGES } from './pages'
import { CONTACT, OPERATOR } from './site'

test.each(PAGES)('$path leads to the imprint and the privacy notice', ({ Page }) => {
  vi.stubGlobal('fetch', () => new Promise(() => {}))
  render(<Page />)
  expect(screen.getByRole('link', { name: 'Imprint' })).toHaveAttribute('href', '/imprint/')
  expect(screen.getByRole('link', { name: 'Privacy' })).toHaveAttribute('href', '/privacy/')
})

test.each(PAGES.filter(({ path }) => ['/imprint/', '/privacy/'].includes(path)))(
  '$path names the operator and the address',
  ({ Page }) => {
    render(<Page />)
    for (const text of [...OPERATOR, CONTACT]) {
      expect(screen.getByText(text)).toBeInTheDocument()
    }
  },
)
