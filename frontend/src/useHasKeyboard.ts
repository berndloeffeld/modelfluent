import { useSyncExternalStore } from 'react'

// A mouse or trackpad: such a device most likely has a real keyboard. Touch keyboards have no
// Shift+Enter, so there Enter has to stay a line break.
const FINE_POINTER = '(hover: hover) and (pointer: fine)'

function subscribe(onChange: () => void) {
  const query = window.matchMedia(FINE_POINTER)
  query.addEventListener('change', onChange)
  return () => query.removeEventListener('change', onChange)
}

/** Whether to offer keyboard shortcuts. */
export function useHasKeyboard() {
  return useSyncExternalStore(subscribe, () => window.matchMedia(FINE_POINTER).matches)
}
