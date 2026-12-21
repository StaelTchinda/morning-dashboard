export type ThemeMode = 'system' | 'light' | 'dark'

export interface RoutineParam {
  name: string
  seconds: number
}

export interface AppParams {
  lat?: number
  lon?: number
  stops: string[]
  routine?: RoutineParam[]
  theme?: ThemeMode
}

function parseNumber(value: string | null): number | undefined {
  if (!value) return undefined
  const n = Number(value)
  return Number.isFinite(n) ? n : undefined
}

function parseTheme(value: string | null): ThemeMode | undefined {
  if (value === 'light' || value === 'dark' || value === 'system') return value
  return undefined
}

function parseStops(url: URL): string[] {
  const stops: string[] = []
  const combined = url.searchParams.get('stops')
  if (combined) {
    for (const part of combined.split(',')) {
      const trimmed = part.trim()
      if (trimmed) stops.push(trimmed)
    }
  }
  for (const part of url.searchParams.getAll('stop')) {
    const trimmed = part.trim()
    if (trimmed) stops.push(trimmed)
  }
  return Array.from(new Set(stops))
}

function parseRoutine(value: string | null): RoutineParam[] | undefined {
  if (!value) return undefined
  const items: RoutineParam[] = []
  for (const part of value.split(',')) {
    const trimmed = part.trim()
    if (!trimmed) continue
    const sep = trimmed.lastIndexOf(':')
    if (sep <= 0) continue
    const name = trimmed.slice(0, sep).trim().toLowerCase()
    const raw = trimmed.slice(sep + 1).trim()
    const n = Number(raw)
    if (!name || !Number.isFinite(n) || n <= 0) continue
    // Heuristic: values <= 60 are minutes, larger values are seconds.
    const seconds = n <= 60 ? Math.round(n * 60) : Math.round(n)
    items.push({ name, seconds })
  }
  return items.length > 0 ? items : undefined
}

export function readAppParams(locationSearch = window.location.search): AppParams {
  const url = new URL(locationSearch, window.location.origin)
  return {
    lat: parseNumber(url.searchParams.get('lat')),
    lon: parseNumber(url.searchParams.get('lon')),
    stops: parseStops(url),
    routine: parseRoutine(url.searchParams.get('routine')),
    theme: parseTheme(url.searchParams.get('theme')),
  }
}

export function setThemeParam(theme: ThemeMode) {
  const url = new URL(window.location.href)
  if (theme === 'system') {
    url.searchParams.delete('theme')
  } else {
    url.searchParams.set('theme', theme)
  }
  window.history.replaceState({}, '', url)
}
