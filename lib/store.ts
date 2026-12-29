'use client'

import { useSyncExternalStore } from 'react'
import type { OnboardingState } from './types'

/**
 * A minimal external store. The original onboarding script kept one mutable
 * state object (`S`) and re-read the DOM after every change; here the same
 * object is kept in a store that React subscribes to via
 * `useSyncExternalStore`. Logic functions mutate a draft in `update()`,
 * which produces a fresh top-level object and notifies every subscriber.
 */
export class Store<T extends object> {
  private state: T
  private listeners = new Set<() => void>()

  constructor(private initial: T) {
    this.state = initial
  }

  get = (): T => this.state

  update = (mutate: (draft: T) => void): void => {
    const draft = { ...this.state }
    mutate(draft)
    this.state = draft
    this.listeners.forEach((l) => l())
  }

  /** Back to how it was when the page loaded. */
  reset = (): void => {
    this.state = this.initial
    this.listeners.forEach((l) => l())
  }

  subscribe = (l: () => void): (() => void) => {
    this.listeners.add(l)
    return () => {
      this.listeners.delete(l)
    }
  }
}

export function useStore<T extends object>(store: Store<T>): T {
  return useSyncExternalStore(store.subscribe, store.get, store.get)
}

export const store = new Store<OnboardingState>({
  step: -1,
  max: -1,
  leaving: null,
  name: '',
  field: null,
  fieldOther: '',
  role: null,
  roleOther: '',
  goalText: '',
  chips: [],
  chipsNonce: 0,
  hours: 5,
  weeks: 12,
  rhythmDone: false,
  rhythmKey: 0,
  styles: {},
  idx: 0,
  deckDone: false,
  tutoring: false,
  tutSeen: false,
  returnTo: null,
  snap: {},
  drawerOpen: false,
  greeting: 'Welcome',
  enrolled: {},
  activeCourse: null,
  catalog: { q: '', topic: 'all', level: 'all', cert: false, fit: '', previewId: null },
})
