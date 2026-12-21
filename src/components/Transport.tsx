import { useCallback, useEffect, useMemo } from 'react'
import {
  buildStopOptions,
  filterDeparturesByDirections,
  formatDepartureDisplay,
  formatStopLabel,
  getAvailableDirections,
  parseDirectionToken,
  pruneDirections,
  type DepartureRoute,
} from '../lib/transport'
import { useTransportDepartures } from './useTransportDepartures'
import TransportCard, { type TransportCardDeparture, type TransportCardDirection, type TransportCardStop } from './TransportCard'

interface TransportProps {
  routes?: DepartureRoute[]
  limit?: number
  lat?: number
  lon?: number
  stops?: string[]
  directions?: string[]
  onStopsResolved?: (stopIds: string[]) => void
  onStopsChange?: (stops: string[]) => void
  onDirectionsChange?: (directions: string[]) => void
}

const EMPTY: string[] = []

function toCardDepartures(routes: DepartureRoute[], now: number): TransportCardDeparture[] {
  return routes.map((route, index) => ({
    key: `${route.line}-${route.station}-${route.departureTime ?? route.time}-${index}`,
    line: route.line,
    destination: route.destination,
    station: route.station,
    icon: route.icon ?? '🚇',
    displayTime: route.departureTime ? formatDepartureDisplay(route.departureTime, now) : route.time,
  }))
}

function toDirectionOptions(tokens: string[]): TransportCardDirection[] {
  return tokens.map((token) => {
    const { line, destination } = parseDirectionToken(token)
    return { token, label: `${line} ➜ ${destination}` }
  })
}

function stationLabelText(station: string | null, activeStopIds: string[], stopCount: number) {
  if (!station) return null
  const n = activeStopIds.length > 0 ? activeStopIds.length : stopCount
  if (/selected stops$/.test(station)) return `${n} selected stop${n === 1 ? '' : 's'}`
  if (/nearby stops$/.test(station)) return `${n} nearby stop${n === 1 ? '' : 's'}`
  return station
}

export default function Transport({
  routes: routesProp,
  limit = 8,
  lat,
  lon,
  stops = EMPTY,
  directions = EMPTY,
  onStopsResolved,
  onStopsChange,
  onDirectionsChange,
}: TransportProps) {
  // Data fetching / refresh (separate hook).
  const { routes, station, stopMeta, loading, error, isLive, now, allowAutoResolve } = useTransportDepartures({
    routesProp,
    limit,
    lat,
    lon,
    stops,
    onStopsResolved,
  })

  // Stops are primary.
  const activeStopIds = stops

  const stopOptions = useMemo(
    () => buildStopOptions({ stopMeta, routes, pinnedStopIds: activeStopIds }),
    [stopMeta, routes, activeStopIds]
  )

  // Directions are secondary: only valid for active stops.
  const availableDirectionTokens = useMemo(
    () => getAvailableDirections(routes, activeStopIds.length > 0 ? activeStopIds : undefined),
    [routes, activeStopIds]
  )

  const selectedDirections = useMemo(
    () => pruneDirections(directions, availableDirectionTokens),
    [directions, availableDirectionTokens]
  )

  // Keep URL/state clean if directions became invalid after stop changes.
  useEffect(() => {
    if (selectedDirections.length !== directions.length) onDirectionsChange?.(selectedDirections)
  }, [selectedDirections, directions, onDirectionsChange])

  const visibleRoutes = useMemo(
    () => filterDeparturesByDirections(routes, selectedDirections),
    [routes, selectedDirections]
  )

  const cardStops: TransportCardStop[] = useMemo(
    () => stopOptions.map((s) => ({ id: s.id, label: formatStopLabel(s, stopOptions) })),
    [stopOptions]
  )

  const getDirectionsForStopIds = useCallback(
    (stopIds: string[]): TransportCardDirection[] => {
      const tokens = getAvailableDirections(routes, stopIds.length > 0 ? stopIds : undefined)
      return toDirectionOptions(tokens)
    },
    [routes]
  )

  const departures = useMemo(() => toCardDepartures(visibleRoutes, now), [visibleRoutes, now])
  const stationLabel = useMemo(
    () => stationLabelText(station, activeStopIds, stopOptions.length),
    [station, activeStopIds, stopOptions.length]
  )

  const handleApply = ({ stopIds, directions: nextDirections }: { stopIds: string[]; directions: string[] }) => {
    const nextStops = Array.from(new Set(stopIds))
    const nextAvailable = getAvailableDirections(routes, nextStops.length > 0 ? nextStops : undefined)
    const nextPrunedDirections = pruneDirections(Array.from(new Set(nextDirections)), nextAvailable)
    onStopsChange?.(nextStops)
    onDirectionsChange?.(nextPrunedDirections)
  }

  const handleReset = () => {
    allowAutoResolve()
    onStopsChange?.([])
    onDirectionsChange?.([])
  }

  return (
    <TransportCard
      stationLabel={stationLabel}
      departures={departures}
      loading={loading}
      error={error}
      isLive={isLive}
      isStatic={!!routesProp}
      stops={cardStops}
      selectedStopIds={activeStopIds}
      selectedDirections={selectedDirections}
      getDirectionsForStopIds={getDirectionsForStopIds}
      onApply={handleApply}
      onReset={handleReset}
    />
  )
}
