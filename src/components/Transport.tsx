import { useEffect, useState } from 'react'
import { TRANSPORT, type TransportRoute } from '../config'
import { fetchNearbyDepartures } from '../lib/transport'

interface TransportProps {
  routes?: TransportRoute[]
  limit?: number
}

export default function Transport({ routes: routesProp, limit = 5 }: TransportProps) {
  const [routes, setRoutes] = useState<TransportRoute[]>(routesProp ?? [])
  const [station, setStation] = useState<string | null>(null)
  const [loading, setLoading] = useState(!routesProp)
  const [error, setError] = useState<string | null>(null)
  const [isLive, setIsLive] = useState(false)

  useEffect(() => {
    if (routesProp) {
      setRoutes(routesProp)
      setStation(null)
      setLoading(false)
      setError(null)
      return
    }

    let cancelled = false
    setLoading(true)
    setError(null)

    fetchNearbyDepartures(limit)
      .then((result) => {
        if (cancelled) return
        setRoutes(result.routes)
        setStation(result.station)
        setIsLive(true)
        setLoading(false)
      })
      .catch((err: unknown) => {
        if (cancelled) return
        const message = err instanceof Error ? err.message : 'Could not load departures.'
        // Fall back to static config so the card still shows useful info.
        setRoutes(TRANSPORT)
        setStation(null)
        setIsLive(false)
        setError(message)
        setLoading(false)
      })

    return () => {
      cancelled = true
    }
  }, [routesProp, limit])

  return (
    <article className="bg-card rounded-lg border border-default p-5">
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
        <ul className="space-y-3">
          {routes.map((route, index) => (
            <li key={`${route.line}-${route.time}-${index}`} className="flex items-center justify-between gap-4">
              <div className="flex items-center gap-4 min-w-0">
                <span className="text-sm text-muted" aria-hidden="true">{route.icon ?? '🚇'}</span>
                <div className="flex flex-col">
                  <span className="text-base font-semibold">{route.time}</span>
                  <span className="text-sm text-muted">from <span>{route.station}</span></span>
                </div>
              </div>
              <div className="text-sm text-right">
                <div className="font-medium">{route.line}</div>
                <div className="text-muted">{route.destination}</div>
              </div>
            </li>
          ))}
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
