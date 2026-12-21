import type { ThemeMode } from './params'
import { setThemeParam } from './params'

const STORAGE_KEY = 'morning-dashboard-theme'

export function resolveInitialTheme(urlTheme?: ThemeMode): ThemeMode {
  if (urlTheme) return urlTheme
  if (typeof window === 'undefined') return 'system'
  const stored = window.localStorage.getItem(STORAGE_KEY)
  if (stored === 'light' || stored === 'dark' || stored === 'system') return stored
  return 'system'
}

export function applyTheme(theme: ThemeMode) {
  const root = document.documentElement
  if (theme === 'system') {
    delete root.dataset.theme
  } else {
    root.dataset.theme = theme
  }
}

export function persistTheme(theme: ThemeMode) {
  window.localStorage.setItem(STORAGE_KEY, theme)
  setThemeParam(theme)
}
