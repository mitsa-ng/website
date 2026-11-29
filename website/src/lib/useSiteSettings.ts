'use client'

import { useSyncExternalStore } from 'react'

declare global {
  interface Window { __SETTINGS__?: Record<string, unknown> }
}

const NO_SETTINGS: Record<string, unknown> = {}
const subscribe = () => () => {}

// The root layout inlines fetchSettings() as window.__SETTINGS__; the server
// snapshot is empty so hydration matches the server render.
export function useSiteSettings(): Record<string, unknown> {
  return useSyncExternalStore(subscribe, () => window.__SETTINGS__ ?? NO_SETTINGS, () => NO_SETTINGS)
}
