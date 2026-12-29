export type ThemeMode = 'system' | 'light' | 'dark'
export type StopSelectionSource = 'nearby' | 'selected'
export type DashboardMode = 'morning' | 'evening'

export interface AppParamUpdates {
  lat?: number
  lon?: number
  stops?: string[]
  stopSource?: StopSelectionSource | null
  directions?: string[]
  routine?: RoutineParam[]
  theme?: ThemeMode
  mode?: DashboardMode
  bedtime?: string
  winddown?: string
}

export interface RoutineParam {
  name: string
  seconds: number
}

export interface AppParams {
  lat?: number
  lon?: number
  stops: string[]
  stopSource?: StopSelectionSource
  directions: string[]
  routine?: RoutineParam[]
  theme?: ThemeMode
  mode: DashboardMode
  bedtime: string
  winddown: string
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

function parseStopSource(value: string | null): StopSelectionSource | undefined {
  if (value === 'nearby' || value === 'selected') return value
  return undefined
}

function parseMode(value: string | null): DashboardMode | undefined {
  if (value === 'morning' || value === 'evening') return value
  return undefined
}

function parseTimeHHMM(value: string | null): string | undefined {
  if (!value) return undefined
  const m = value.trim().match(/^(\d{1,2}):(\d{2})$/)
  if (!m) return undefined
  const h = Number(m[1])
  const min = Number(m[2])
  if (h < 0 || h > 23 || min < 0 || min > 59) return undefined
  return `${String(h).padStart(2, '0')}:${String(min).padStart(2, '0')}`
}

function parseList(value: string | null): string[] {
  if (!value) return []
  return value
    .split(',')
    .map((p) => p.trim())
    .filter(Boolean)
}

function parseStops(url: URL): string[] {
  const stops: string[] = [...parseList(url.searchParams.get('stops'))]
  for (const part of url.searchParams.getAll('stop')) {
    const trimmed = part.trim()
    if (trimmed) stops.push(trimmed)
  }
  return Array.from(new Set(stops))
}

function parseDirections(url: URL): string[] {
  const raw = [...parseList(url.searchParams.get('directions')), ...url.searchParams.getAll('dir')]
  const values = raw.map((v) => {
    try { return decodeURIComponent(v).trim() } catch { return v.trim() }
  })
  return Array.from(new Set(values.filter(Boolean)))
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
    stopSource: parseStopSource(url.searchParams.get('stopSource')),
    directions: parseDirections(url),
    routine: parseRoutine(url.searchParams.get('routine')),
    theme: parseTheme(url.searchParams.get('theme')),
    mode: parseMode(url.searchParams.get('mode')) ?? 'evening',
    bedtime: parseTimeHHMM(url.searchParams.get('bedtime')) ?? '22:30',
    winddown: parseTimeHHMM(url.searchParams.get('winddown')) ?? '22:00',
  }
}

export function updateAppParams(patch: AppParamUpdates): void {
  const url = new URL(window.location.href)

  if (patch.theme !== undefined) {
    if (patch.theme === 'system') url.searchParams.delete('theme')
    else url.searchParams.set('theme', patch.theme)
  }
  if (patch.lat !== undefined) url.searchParams.set('lat', String(patch.lat))
  if (patch.lon !== undefined) url.searchParams.set('lon', String(patch.lon))
  if (patch.stops !== undefined) {
    url.searchParams.delete('stop')
    if (patch.stops.length > 0) url.searchParams.set('stops', patch.stops.join(','))
    else url.searchParams.delete('stops')
  }
  if (patch.stopSource !== undefined) {
    if (patch.stopSource) url.searchParams.set('stopSource', patch.stopSource)
    else url.searchParams.delete('stopSource')
  }
  if (patch.directions !== undefined) {
    url.searchParams.delete('dir')
    if (patch.directions.length > 0) url.searchParams.set('directions', patch.directions.map((d) => encodeURIComponent(d)).join(','))
    else url.searchParams.delete('directions')
  }
  if (patch.routine !== undefined) {
    if (patch.routine.length > 0) {
      url.searchParams.set(
        'routine',
        patch.routine.map((r) => `${r.name}:${Math.round(r.seconds / 60)}`).join(',')
      )
    } else {
      url.searchParams.delete('routine')
    }
  }
  if (patch.mode !== undefined) {
    if (patch.mode === 'evening') url.searchParams.delete('mode')
    else url.searchParams.set('mode', patch.mode)
  }
  if (patch.bedtime !== undefined) {
    if (patch.bedtime === '22:30') url.searchParams.delete('bedtime')
    else url.searchParams.set('bedtime', patch.bedtime)
  }
  if (patch.winddown !== undefined) {
    if (patch.winddown === '22:00') url.searchParams.delete('winddown')
    else url.searchParams.set('winddown', patch.winddown)
  }

  window.history.replaceState({}, '', url)
}

export function setThemeParam(theme: ThemeMode) {
  updateAppParams({ theme })
}
