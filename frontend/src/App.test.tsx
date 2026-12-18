import { render, screen } from '@testing-library/react'
import { expect, test } from 'vitest'

import { App } from './App'

test('shows the product name and what it is for', () => {
  render(<App />)
  expect(screen.getByRole('banner')).toHaveTextContent('modelfluent')
  expect(screen.getByRole('heading', { level: 1, name: /lead the team that builds with them/ })).toBeInTheDocument()
})
