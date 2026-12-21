import '@testing-library/jest-dom/vitest'
import { cleanup } from '@testing-library/react'
import { afterEach, beforeEach, vi } from 'vitest'

// Vitest runs without global test functions here, so Testing Library can't register its own cleanup.
afterEach(() => {
  cleanup()
})

// jsdom has neither of these. The tests run as on a computer with a mouse, unless they say otherwise.
beforeEach(() => {
  // Newer browsers return a promise, which an effect must not hand on to React as its cleanup.
  Element.prototype.scrollIntoView = () => Promise.resolve() as unknown as void
  vi.stubGlobal('matchMedia', () => ({ matches: true, addEventListener() {}, removeEventListener() {} }))
})
