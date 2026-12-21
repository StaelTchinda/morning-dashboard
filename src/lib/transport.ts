import type { TransportRoute } from '../config'

export type { TransportRoute }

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
  const res = await fetch(url, {
    headers: {
      Accept: 'application/json',
    },
  })
  if (!res.ok) {
    throw new Error(`Transport request failed (${res.status})`)
  }
  return (await res.json()) as T
}

export async function fetchNearbyDepartures(limit = 5): Promise<{ station: string; routes: TransportRoute[] }> {
  const position = await getCurrentPosition({
    enableHighAccuracy: false,
    timeout: 10000,
    maximumAge: 5 * 60 * 1000,
  })

  const lat = position.coords.latitude
  const lon = position.coords.longitude

  const matches = await fetchJson<TransitousMatch[]>(
    `${API_BASE}/v1/reverse-geocode?place=${encodeURIComponent(`${lat},${lon}`)}&type=STOP&numResults=5`
  )

  const stop = matches.find((m) => m.type === 'STOP' && m.id)
  if (!stop) {
    throw new Error('No nearby transit stop found.')
  }

  const data = await fetchJson<TransitousStopTimesResponse>(
    `${API_BASE}/v6/stoptimes?stopId=${encodeURIComponent(stop.id)}&n=${limit}&exactRadius=false`
  )

  const routes: TransportRoute[] = (data.stopTimes ?? []).slice(0, limit).map((st) => {
    const destination = st.headsign || st.tripTo?.name || 'Unknown destination'
    const line = st.routeShortName || st.displayName || 'Transit'
    return {
      line,
      destination,
      station: st.place?.name || stop.name,
      time: formatDepartureTime(st.place?.departure ?? st.place?.scheduledDeparture),
      icon: iconForMode(st.mode),
    }
  })

  return { station: stop.name, routes }
}
