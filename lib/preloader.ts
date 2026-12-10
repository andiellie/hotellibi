'use client'

import { useSyncExternalStore } from 'react'

// Shared "preloader finished" flag, so intro animations (hero title) wait until the overlay is gone.
let done = false
const listeners = new Set<() => void>()

export function markPreloaderDone() {
  if (done) return
  done = true
  listeners.forEach((l) => l())
}

function subscribe(listener: () => void) {
  listeners.add(listener)
  return () => listeners.delete(listener)
}

export function usePreloaderDone() {
  return useSyncExternalStore(subscribe, () => done, () => false)
}
