import { render, screen } from '@testing-library/react'
import { expect, test } from 'vitest'

import { PAGES } from './pages'
import { CONTACT, OPERATOR } from './site'

test.each(PAGES)('$path leads to the imprint and the privacy notice', ({ Page }) => {
  render(<Page />)
  expect(screen.getByRole('link', { name: 'Imprint' })).toHaveAttribute('href', '/imprint/')
  expect(screen.getByRole('link', { name: 'Privacy' })).toHaveAttribute('href', '/privacy/')
})

test.each(PAGES.filter(({ path }) => path !== '/'))('$path names the operator and the address', ({ Page }) => {
  render(<Page />)
  for (const text of [...OPERATOR, CONTACT]) {
    expect(screen.getByText(text)).toBeInTheDocument()
  }
})
