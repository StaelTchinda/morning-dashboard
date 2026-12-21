import { useEffect, useRef, useState } from 'react'
import { TRANSPORT } from '../config'
import { fetchNearbyDepartures, type DepartureRoute } from '../lib/transport'

export interface UseTransportDeparturesOptions {
  routesProp?: DepartureRoute[]
  limit?: number
  lat?: number
  lon?: number
  stops?: string[]
  onStopsResolved?: (stopIds: string[]) => void
}

// Easy to tweak manually.
const MAX_STOPS = 10
const RADIUS_METERS = 1500
const REFRESH_MS = 30_000

export function useTransportDepartures({
  routesProp,
  limit = 8,
  lat,
  lon,
  stops,
  onStopsResolved,
}: UseTransportDeparturesOptions) {
  const [routes, setRoutes] = useState<DepartureRoute[]>(routesProp ?? [])
  const [station, setStation] = useState<string | null>(null)
  const [stopMeta, setStopMeta] = useState<{ id: string; name: string }[]>([])
  const [loading, setLoading] = useState(!routesProp)
  const [error, setError] = useState<string | null>(null)
  const [isLive, setIsLive] = useState(false)
  const [now, setNow] = useState(Date.now())

  const onStopsResolvedRef = useRef(onStopsResolved)
  onStopsResolvedRef.current = onStopsResolved
  const didAutoResolveStops = useRef(false)

  const allowAutoResolve = () => {
    didAutoResolveStops.current = false
  }

  useEffect(() => {
    const id = window.setInterval(() => setNow(Date.now()), REFRESH_MS)
    return () => window.clearInterval(id)
  }, [])

  useEffect(() => {
    if (routesProp) {
      setRoutes(routesProp)
      setStation(null)
      setStopMeta([])
      setLoading(false)
      setError(null)
      setIsLive(false)
      return
    }

    let cancelled = false

    // Wait for coordinates from App when no pinned stops are provided.
    if ((!stops || stops.length === 0) && (lat === undefined || lon === undefined)) {
      setLoading(true)
      return
    }

    const load = async (showLoading: boolean) => {
      if (showLoading) setLoading(true)
      setError(null)
      try {
        const result = await fetchNearbyDepartures({
          lat,
          lon,
          stops,
          limit,
          maxStops: MAX_STOPS,
          radiusMeters: RADIUS_METERS,
        })
        if (cancelled) return

        setRoutes(result.routes)
        setStation(result.station)
        setStopMeta((prev) =>
          (result.stops ?? []).map((s) => {
            const prevMatch = prev.find((p) => p.id === s.id)
            const keepPrevName = prevMatch?.name && prevMatch.name !== prevMatch.id ? prevMatch.name : undefined
            const name = s.name && s.name !== s.id ? s.name : (keepPrevName ?? s.name)
            return { ...s, name }
          })
        )
        setIsLive(true)
        setLoading(false)

        if ((!stops || stops.length === 0) && result.stopIds?.length && !didAutoResolveStops.current) {
          didAutoResolveStops.current = true
          onStopsResolvedRef.current?.(result.stopIds)
        }
      } catch (err: unknown) {
        if (cancelled) return
        setRoutes((prev) => (prev.length > 0 ? prev : (TRANSPORT as DepartureRoute[])))
        setStation(null)
        setIsLive(false)
        setError(err instanceof Error ? err.message : 'Could not load departures.')
        setLoading(false)
      }
    }

    void load(true)
    const id = window.setInterval(() => void load(false), REFRESH_MS)
    return () => {
      cancelled = true
      window.clearInterval(id)
    }
  }, [routesProp, limit, lat, lon, JSON.stringify(stops ?? [])])

  return { routes, station, stopMeta, loading, error, isLive, now, allowAutoResolve }
}
