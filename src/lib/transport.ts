import type { TransportRoute } from '../config'

export interface Departure extends TransportRoute {
  departureTime?: string
  stopId?: string
}

interface TransitousMatch {
  type: string
  name: string
  id: string
  lat: number
  lon: number
}

interface TransitousStopTime {
  place: {
    name: string
    stopId?: string
    departure?: string
    scheduledDeparture?: string
  }
  mode?: string
  headsign?: string
  routeShortName?: string
  displayName?: string
  tripTo?: { name?: string }
}

interface TransitousStopTimesResponse {
  stopTimes: TransitousStopTime[]
}

const API_BASE = 'https://api.transitous.org/api'

const MODE_ICONS: Record<string, string> = {
  WALK: '🚶',
  BIKE: '🚲',
  RENTAL: '🚲',
  CAR: '🚗',
  CAR_PARKING: '🅿️',
  ODM: '🚕',
  FLEX: '🚐',
  TRANSIT: '🚍',
  TRAM: '🚋',
  SUBWAY: '🚇',
  FERRY: '⛴️',
  AIRPLANE: '✈️',
  METRO: '🚇',
  BUS: '🚌',
  COACH: '🚌',
  RAIL: '🚆',
  HIGHSPEED_RAIL: '🚄',
  LONG_DISTANCE: '🚆',
  NIGHT_RAIL: '🚆',
  REGIONAL_FAST_RAIL: '🚆',
  REGIONAL_RAIL: '🚆',
  SUBURBAN: '🚈',
  AERIAL_LIFT: '🚡',
  OTHER: '🚍',
}

function iconForMode(mode?: string): string {
  if (!mode) return '🚍'
  return MODE_ICONS[mode] ?? '🚍'
}

function formatDepartureTime(iso?: string): string {
  if (!iso) return '--:--'
  const date = new Date(iso)
  if (Number.isNaN(date.getTime())) return '--:--'
  return date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', hour12: false })
}

function haversineMeters(lat1: number, lon1: number, lat2: number, lon2: number): number {
  const toRad = (v: number) => (v * Math.PI) / 180
  const R = 6371000
  const dLat = toRad(lat2 - lat1)
  const dLon = toRad(lon2 - lon1)
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) * Math.sin(dLon / 2) * Math.sin(dLon / 2)
  return 2 * R * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a))
}

async function fetchJson<T>(url: string): Promise<T> {
  const res = await fetch(url, { headers: { Accept: 'application/json' } })
  if (!res.ok) throw new Error(`Transport request failed (${res.status})`)
  return (await res.json()) as T
}

async function fetchStopTimes(stopId: string, limit: number): Promise<TransitousStopTime[]> {
  const data = await fetchJson<TransitousStopTimesResponse>(
    `${API_BASE}/v6/stoptimes?stopId=${encodeURIComponent(stopId)}&n=${limit}&exactRadius=false`
  )
  return data.stopTimes ?? []
}

function toDeparture(stopTime: TransitousStopTime, requestedStopId: string): Departure {
  const departureTime = stopTime.place?.departure ?? stopTime.place?.scheduledDeparture
  return {
    line: stopTime.routeShortName || stopTime.displayName || 'Transit',
    destination: stopTime.headsign || stopTime.tripTo?.name || 'Unknown destination',
    station: stopTime.place?.name || requestedStopId,
    time: formatDepartureTime(departureTime),
    icon: iconForMode(stopTime.mode),
    departureTime,
    stopId: stopTime.place?.stopId ?? requestedStopId,
  }
}

export interface FetchDeparturesOptions {
  lat?: number
  lon?: number
  stops?: string[]
  limit?: number
  maxStops?: number
  radiusMeters?: number
}

export interface StopMeta {
  id: string
  name: string
}

export interface FetchNearbyDeparturesResult {
  routes: Departure[]
  stopIds: string[]
  stops: StopMeta[]
}

export async function fetchNearbyDepartures(
  options: FetchDeparturesOptions = {}
): Promise<FetchNearbyDeparturesResult> {
  const limit = options.limit ?? 8
  const maxStops = options.maxStops ?? 3
  const radiusMeters = options.radiusMeters ?? 500

  let stopIds: string[] = options.stops?.filter(Boolean) ?? []
  let stopsMeta: StopMeta[] = []

  if (stopIds.length === 0) {
    // Prefer explicit coordinates; otherwise fall back to Essen so the card
    // never hangs on a slow/blocked browser geolocation prompt.
    const lat = options.lat ?? 51.4556
    const lon = options.lon ?? 7.0116

    const matches = await fetchJson<TransitousMatch[]>(
      `${API_BASE}/v1/reverse-geocode?place=${encodeURIComponent(`${lat},${lon}`)}&type=STOP&numResults=10`
    )

    const nearby = matches
      .filter((m) => m.type === 'STOP' && m.id)
      .filter((m) => haversineMeters(lat!, lon!, m.lat, m.lon) <= radiusMeters)
      .slice(0, maxStops)

    const chosen = nearby.length > 0 ? nearby : matches.filter((m) => m.type === 'STOP' && m.id).slice(0, 1)
    if (chosen.length === 0) throw new Error('No nearby transit stop found.')

    stopIds = chosen.map((m) => m.id)
    stopsMeta = chosen.map((m) => ({ id: m.id, name: m.name }))
  } else {
    stopsMeta = stopIds.map((id) => ({ id, name: id }))
  }

  const results = await Promise.allSettled(
    stopIds.map(async (stopId) => ({
      stopId,
      stopTimes: await fetchStopTimes(stopId, limit),
    }))
  )
  const routes: Departure[] = []
  for (const result of results) {
    if (result.status === 'fulfilled') {
      routes.push(...result.value.stopTimes.map((stopTime) => toDeparture(stopTime, result.value.stopId)))
    }
  }

  const now = Date.now()
  const seen = new Set<string>()
  const merged = routes
    .filter((r) => {
      if (!r.departureTime) return true
      const t = new Date(r.departureTime).getTime()
      return Number.isNaN(t) || t >= now - 60_000
    })
    .sort((a, b) => {
      const ta = a.departureTime ? new Date(a.departureTime).getTime() : Number.MAX_SAFE_INTEGER
      const tb = b.departureTime ? new Date(b.departureTime).getTime() : Number.MAX_SAFE_INTEGER
      return ta - tb
    })
    .filter((r) => {
      const key = `${r.stopId ?? ''}|${r.line}|${r.destination}|${r.departureTime ?? r.time}`
      if (seen.has(key)) return false
      seen.add(key)
      return true
    })
    .slice(0, limit)

  // Fill in names from fetched results when available.
  const nameById = new Map<string, string>()
  for (const r of routes) {
    if (r.stopId && r.station) nameById.set(stationGroupId(r.stopId), r.station)
  }
  stopsMeta = stopIds.map((id) => ({
    id,
    name: nameById.get(stationGroupId(id)) ?? stopsMeta.find((stop) => stop.id === id)?.name ?? id,
  }))

  return { routes: merged, stopIds, stops: stopsMeta }
}

export function formatDepartureDisplay(departureTime: string | undefined, nowMs = Date.now()): string {
  if (!departureTime) return '--:--'
  const t = new Date(departureTime).getTime()
  if (Number.isNaN(t)) return '--:--'
  const diffMin = Math.round((t - nowMs) / 60000)
  if (diffMin <= 0) return 'now'
  if (diffMin <= 10) return `${diffMin} min`
  return formatDepartureTime(departureTime)
}

export function directionToken(route: Pick<Departure, 'line' | 'destination'>): string {
  return `${route.line}=>${route.destination}`
}

export function parseDirectionToken(token: string): { line: string; destination: string } {
  const idx = token.indexOf('=>')
  if (idx === -1) return { line: '', destination: token }
  return { line: token.slice(0, idx), destination: token.slice(idx + 2) }
}

export function getAvailableDirections(routes: Departure[], activeStopIds?: string[]): string[] {
  const active =
    activeStopIds && activeStopIds.length > 0
      ? new Set(activeStopIds.map(stationGroupId))
      : null
  const seen = new Set<string>()
  const list: string[] = []
  for (const r of routes) {
    if (active && r.stopId && !active.has(stationGroupId(r.stopId))) continue
    if (active && !r.stopId) continue
    const token = directionToken(r)
    if (!seen.has(token)) {
      seen.add(token)
      list.push(token)
    }
  }
  return list
}

export function pruneDirections(selectedDirections: string[], availableDirections: string[]): string[] {
  const available = new Set(availableDirections)
  return selectedDirections.filter((d) => available.has(d))
}

export function filterDeparturesByDirections(routes: Departure[], selectedDirections: string[]): Departure[] {
  if (selectedDirections.length === 0) return routes
  return routes.filter((route) => {
    return selectedDirections.some((token) => {
      const { line, destination } = parseDirectionToken(token)
      const lineOk = !line || route.line.toLowerCase() === line.toLowerCase()
      const destOk = !destination || route.destination.toLowerCase() === destination.toLowerCase()
      return lineOk && destOk
    })
  })
}

export interface StopOption {
  id: string
  name: string
  stopIds: string[]
}

export interface BuildStopOptionsInput {
  stopMeta: StopMeta[]
  routes: Departure[]
  pinnedStopIds: string[]
}

export function buildStopOptions(input: BuildStopOptionsInput): StopOption[] {
  const byStationId = new Map<string, StopOption>()

  const upsert = (stopId: string, name?: string) => {
    if (!stopId) return
    const stationId = stationGroupId(stopId)
    const existing = byStationId.get(stationId)
    const cleanName = name && name !== stopId ? name : undefined
    if (!existing) {
      byStationId.set(stationId, {
        id: stationId,
        name: cleanName ?? stopId,
        stopIds: [stopId],
      })
      return
    }

    if (!existing.stopIds.includes(stopId)) existing.stopIds.push(stopId)
    if ((existing.name === existing.id || existing.stopIds.includes(existing.name)) && cleanName) {
      existing.name = cleanName
    }
  }

  for (const stop of input.stopMeta) upsert(stop.id, stop.name)
  for (const route of input.routes) if (route.stopId) upsert(route.stopId, route.station)
  for (const stopId of input.pinnedStopIds) upsert(stopId, byStationId.get(stationGroupId(stopId))?.name)

  // Preserve pinned order first, then discovered.
  const ordered: StopOption[] = []
  const seen = new Set<string>()
  for (const stopId of input.pinnedStopIds) {
    const stationId = stationGroupId(stopId)
    const option = byStationId.get(stationId)
    if (!option || seen.has(stationId)) continue
    seen.add(stationId)
    ordered.push(option)
  }
  for (const [stationId, option] of byStationId.entries()) {
    if (seen.has(stationId)) continue
    seen.add(stationId)
    ordered.push(option)
  }
  return ordered
}

export function stationGroupId(stopId: string): string {
  const parts = stopId.split(':')
  // Platform-specific Transitous IDs share their first three colon-separated parts.
  return parts.length > 3 ? parts.slice(0, 3).join(':') : stopId
}

export function formatStopLabel(option: StopOption, all: StopOption[]): string {
  const duplicates = all.filter((o) => o.name === option.name)
  if (duplicates.length <= 1) return option.name
  // Disambiguate distinct stations that share a name.
  const suffix = option.id.split(':').slice(-2).join(':')
  return suffix && suffix !== option.id ? `${option.name} (${suffix})` : option.name
}

export function sameStringArray(a: string[], b: string[]): boolean {
  if (a.length !== b.length) return false
  return a.every((v, i) => v === b[i])
}


