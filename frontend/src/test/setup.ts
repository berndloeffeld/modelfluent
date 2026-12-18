import '@testing-library/jest-dom/vitest'
import { cleanup } from '@testing-library/react'
import { afterEach } from 'vitest'

// Vitest runs without global test functions here, so Testing Library can't register its own cleanup.
afterEach(() => {
  cleanup()
})
