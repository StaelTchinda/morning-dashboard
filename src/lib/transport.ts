import type { TransportRoute } from '../config'

export type { TransportRoute }

export interface DepartureRoute extends TransportRoute {
  departureTime?: string
  stopId?: string
}

type TransitousMatch = {
  type: string
  name: string
  id: string
  lat: number
  lon: number
}

type TransitousStopTime = {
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

type TransitousStopTimesResponse = {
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

function iconForMode(mode?: string) {
  if (!mode) return '🚍'
  return MODE_ICONS[mode] ?? '🚍'
}

function formatDepartureTime(iso?: string) {
  if (!iso) return '--:--'
  const date = new Date(iso)
  if (Number.isNaN(date.getTime())) return '--:--'
  return date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', hour12: false })
}

function haversineMeters(lat1: number, lon1: number, lat2: number, lon2: number) {
  const toRad = (v: number) => (v * Math.PI) / 180
  const R = 6371000
  const dLat = toRad(lat2 - lat1)
  const dLon = toRad(lon2 - lon1)
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) * Math.sin(dLon / 2) * Math.sin(dLon / 2)
  return 2 * R * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a))
}

function getCurrentPosition(options?: PositionOptions): Promise<GeolocationPosition> {
  return new Promise((resolve, reject) => {
    if (!('geolocation' in navigator)) {
      reject(new Error('Geolocation is not supported by this browser.'))
      return
    }
    navigator.geolocation.getCurrentPosition(resolve, reject, options)
  })
}

async function fetchJson<T>(url: string): Promise<T> {
  const res = await fetch(url, { headers: { Accept: 'application/json' } })
  if (!res.ok) throw new Error(`Transport request failed (${res.status})`)
  return (await res.json()) as T
}

async function fetchStopDepartures(stopId: string, n: number): Promise<DepartureRoute[]> {
  const data = await fetchJson<TransitousStopTimesResponse>(
    `${API_BASE}/v6/stoptimes?stopId=${encodeURIComponent(stopId)}&n=${n}&exactRadius=false`
  )
  return (data.stopTimes ?? []).map((st) => {
    const departureTime = st.place?.departure ?? st.place?.scheduledDeparture
    return {
      line: st.routeShortName || st.displayName || 'Transit',
      destination: st.headsign || st.tripTo?.name || 'Unknown destination',
      station: st.place?.name || stopId,
      time: formatDepartureTime(departureTime),
      icon: iconForMode(st.mode),
      departureTime,
      stopId: st.place?.stopId ?? stopId,
    }
  })
}

export interface FetchDeparturesOptions {
  lat?: number
  lon?: number
  stops?: string[]
  limit?: number
  maxStops?: number
  radiusMeters?: number
}

export interface StopMeta { id: string; name: string }

export async function fetchNearbyDepartures(options: FetchDeparturesOptions = {}): Promise<{
  station: string
  routes: DepartureRoute[]
  stopIds: string[]
  stops: StopMeta[]
}> {
  const limit = options.limit ?? 8
  const maxStops = options.maxStops ?? 3
  const radiusMeters = options.radiusMeters ?? 500

  let stopIds: string[] = options.stops?.filter(Boolean) ?? []
  let stationLabel = ''
  let stopsMeta: StopMeta[] = []

  if (stopIds.length === 0) {
    let lat = options.lat
    let lon = options.lon
    if (lat === undefined || lon === undefined) {
      const position = await getCurrentPosition({
        enableHighAccuracy: false,
        timeout: 10000,
        maximumAge: 5 * 60 * 1000,
      })
      lat = position.coords.latitude
      lon = position.coords.longitude
    }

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
    stationLabel = chosen.length === 1 ? chosen[0].name : `${chosen.length} nearby stops`
  } else {
    stationLabel = stopIds.length === 1 ? 'Selected stop' : `${stopIds.length} selected stops`
    stopsMeta = stopIds.map((id) => ({ id, name: id }))
  }

  const results = await Promise.allSettled(stopIds.map((id) => fetchStopDepartures(id, limit)))
  const routes: DepartureRoute[] = []
  for (const r of results) {
    if (r.status === 'fulfilled') routes.push(...r.value)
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

  // If we used pinned stops, prefer the actual stop name from results.
  if (stopIds.length === 1 && merged[0]?.station) stationLabel = merged[0].station

  // Fill in names from fetched results when available.
  const nameById = new Map<string, string>()
  for (const r of routes) {
    if (r.stopId && r.station) nameById.set(r.stopId, r.station)
  }
  stopsMeta = stopIds.map((id) => ({ id, name: nameById.get(id) ?? stopsMeta.find((s) => s.id === id)?.name ?? id }))

  return { station: stationLabel, routes: merged, stopIds, stops: stopsMeta }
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

export function directionToken(route: Pick<DepartureRoute, 'line' | 'destination'>) {
  return `${route.line}=>${route.destination}`
}

export function parseDirectionToken(token: string) {
  const idx = token.indexOf('=>')
  if (idx === -1) return { line: '', destination: token }
  return { line: token.slice(0, idx), destination: token.slice(idx + 2) }
}

export function getAvailableDirections(routes: DepartureRoute[], activeStopIds?: string[]) {
  const active = activeStopIds && activeStopIds.length > 0 ? new Set(activeStopIds) : null
  const seen = new Set<string>()
  const list: string[] = []
  for (const r of routes) {
    if (active && r.stopId && !active.has(r.stopId)) continue
    if (active && !r.stopId) continue
    const token = directionToken(r)
    if (!seen.has(token)) {
      seen.add(token)
      list.push(token)
    }
  }
  return list
}

export function pruneDirections(selectedDirections: string[], availableDirections: string[]) {
  const available = new Set(availableDirections)
  return selectedDirections.filter((d) => available.has(d))
}

export function filterDeparturesByDirections(routes: DepartureRoute[], selectedDirections: string[]) {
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
}

export function buildStopOptions(input: {
  stopMeta: StopMeta[]
  routes: DepartureRoute[]
  pinnedStopIds: string[]
}): StopOption[] {
  const byId = new Map<string, string>()

  const upsert = (id: string, name?: string) => {
    if (!id) return
    const existing = byId.get(id)
    const cleanName = name && name !== id ? name : undefined
    if (!existing) {
      byId.set(id, cleanName ?? id)
      return
    }
    // Upgrade ID-only label to a real name.
    if (existing === id && cleanName) byId.set(id, cleanName)
  }

  for (const s of input.stopMeta) upsert(s.id, s.name)
  for (const r of input.routes) if (r.stopId) upsert(r.stopId, r.station)
  for (const id of input.pinnedStopIds) upsert(id, byId.get(id))

  // Preserve pinned order first, then discovered.
  const ordered: StopOption[] = []
  const seen = new Set<string>()
  for (const id of input.pinnedStopIds) {
    if (!id || seen.has(id)) continue
    seen.add(id)
    ordered.push({ id, name: byId.get(id) ?? id })
  }
  for (const [id, name] of byId.entries()) {
    if (seen.has(id)) continue
    seen.add(id)
    ordered.push({ id, name })
  }
  return ordered
}

export function formatStopLabel(option: StopOption, all: StopOption[]) {
  const duplicates = all.filter((o) => o.name === option.name)
  if (duplicates.length <= 1) return option.name
  // Disambiguate same-name stops (e.g. different platforms) with a short suffix.
  const suffix = option.id.split(':').slice(-2).join(':')
  return suffix && suffix !== option.id ? `${option.name} (${suffix})` : option.name
}

export function sameStringArray(a: string[], b: string[]) {
  if (a.length !== b.length) return false
  return a.every((v, i) => v === b[i])
}


