import { useEffect, useState } from 'react'
import { TRANSPORT } from '../config'
import { fetchNearbyDepartures, formatDepartureDisplay, type DepartureRoute } from '../lib/transport'

interface TransportProps {
  routes?: DepartureRoute[]
  limit?: number
  lat?: number
  lon?: number
  stops?: string[]
  onStopsResolved?: (stopIds: string[]) => void
}

export default function Transport({ routes: routesProp, limit = 8, lat, lon, stops, onStopsResolved }: TransportProps) {
  const [routes, setRoutes] = useState<DepartureRoute[]>(routesProp ?? [])
  const [station, setStation] = useState<string | null>(null)
  const [loading, setLoading] = useState(!routesProp)
  const [error, setError] = useState<string | null>(null)
  const [isLive, setIsLive] = useState(false)
  const [now, setNow] = useState(Date.now())
  const onStopsResolvedRef = useState(() => ({ current: onStopsResolved }))[0]
  onStopsResolvedRef.current = onStopsResolved

  useEffect(() => {
    const id = window.setInterval(() => setNow(Date.now()), 30_000)
    return () => window.clearInterval(id)
  }, [])

  useEffect(() => {
    if (routesProp) {
      setRoutes(routesProp)
      setStation(null)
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
        const result = await fetchNearbyDepartures({ lat, lon, stops, limit, maxStops: 3, radiusMeters: 500 })
        if (cancelled) return
        setRoutes(result.routes)
        setStation(result.station)
        setIsLive(true)
        setLoading(false)
        if ((!stops || stops.length === 0) && result.stopIds?.length) {
          onStopsResolvedRef.current?.(result.stopIds)
        }
      } catch (err: unknown) {
        if (cancelled) return
        const message = err instanceof Error ? err.message : 'Could not load departures.'
        setRoutes((prev) => (prev.length > 0 ? prev : (TRANSPORT as DepartureRoute[])))
        setStation(null)
        setIsLive(false)
        setError(message)
        setLoading(false)
      }
    }

    void load(true)
    const id = window.setInterval(() => void load(false), 30_000)

    return () => {
      cancelled = true
      window.clearInterval(id)
    }
  }, [routesProp, limit, lat, lon, JSON.stringify(stops ?? [])])

  return (
    <article className="bg-card rounded-lg border border-default p-6">
      <div className="flex items-start justify-between gap-4 mb-4">
        <h3 className="text-sm text-muted font-medium uppercase tracking-widest flex items-center gap-2">
          <span aria-hidden="true">🚌</span> Next Departures
        </h3>
        {station && <p className="text-xs text-muted text-right">{station}</p>}
      </div>

      {loading && <p className="text-sm text-muted">Finding nearby departures…</p>}

      {!loading && error && routes.length === 0 && (
        <div className="text-sm text-muted space-y-1">
          <p>Could not load live departures.</p>
          <p className="text-xs">{error}</p>
        </div>
      )}

      {!loading && error && routes.length > 0 && (
        <p className="text-xs text-muted mb-4">Live location unavailable ({error}). Showing default routes.</p>
      )}

      {!loading && !error && routes.length === 0 && (
        <p className="text-sm text-muted">No upcoming departures found nearby.</p>
      )}

      {!loading && routes.length > 0 && (
        <ul className="space-y-4">
          {routes.map((route, index) => {
            const time = route.departureTime ? formatDepartureDisplay(route.departureTime, now) : route.time
            return (
              <li key={`${route.line}-${route.station}-${route.departureTime ?? route.time}-${index}`} className="flex items-center justify-between gap-4">
                <div className="flex items-center gap-4 min-w-0">
                  <span className="text-sm text-muted" aria-hidden="true">{route.icon ?? '🚇'}</span>
                  <div className="flex flex-col">
                    <span className="text-md font-semibold">{route.line} ➜ {route.destination}</span>
                    <span className="text-sm text-muted">from <span>{route.station}</span></span>
                  </div>
                </div>
                <div className="text-xl text-right">
                  <div>{time}</div>
                </div>
              </li>
            )
          })}
        </ul>
      )}

      <p className="mt-4 text-xs text-muted">
        {routesProp || (!isLive && !loading) ? (
          routesProp ? 'Static schedule' : 'Default schedule'
        ) : (
          <>
            Live data via{' '}
            <a
              href="https://transitous.org/sources/"
              target="_blank"
              rel="noreferrer"
              className="underline underline-offset-2 hover:text-[hsl(var(--foreground))]"
            >
              Transitous
            </a>
          </>
        )}
      </p>
    </article>
  )
}
