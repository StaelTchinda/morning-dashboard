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

export async function fetchNearbyDepartures(options: FetchDeparturesOptions = {}): Promise<{
  station: string
  routes: DepartureRoute[]
  stopIds: string[]
}> {
  const limit = options.limit ?? 8
  const maxStops = options.maxStops ?? 3
  const radiusMeters = options.radiusMeters ?? 500

  let stopIds: string[] = options.stops?.filter(Boolean) ?? []
  let stationLabel = ''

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
    stationLabel = chosen.length === 1 ? chosen[0].name : `${chosen.length} nearby stops`
  } else {
    stationLabel = stopIds.length === 1 ? 'Selected stop' : `${stopIds.length} selected stops`
  }

  const results = await Promise.allSettled(stopIds.map((id) => fetchStopDepartures(id, limit)))
  const routes: DepartureRoute[] = []
  for (const r of results) {
    if (r.status === 'fulfilled') routes.push(...r.value)
  }

  const now = Date.now()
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
    .slice(0, limit)

  // If we used pinned stops, prefer the actual stop name from results.
  if (stopIds.length === 1 && merged[0]?.station) stationLabel = merged[0].station

  return { station: stationLabel, routes: merged, stopIds }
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
