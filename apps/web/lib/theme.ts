import { EMBED } from './env'

export type Theme = 'light' | 'dark'

const listeners = new Set<() => void>()

export function getTheme(): Theme {
  if (typeof document === 'undefined') return 'light'
  return (document.documentElement.dataset.theme as Theme) || 'light'
}

export function setTheme(t: Theme): void {
  if (typeof document === 'undefined') return
  document.documentElement.dataset.theme = t
  if (!EMBED()) {
    try {
      localStorage.setItem('nkl-theme', t)
    } catch {
      /* private mode etc. — the theme just won't persist */
    }
  }
  listeners.forEach((l) => l())
}

export function toggleTheme(): void {
  setTheme(getTheme() === 'dark' ? 'light' : 'dark')
}

export function onThemeChange(listener: () => void): () => void {
  listeners.add(listener)
  return () => {
    listeners.delete(listener)
  }
}
