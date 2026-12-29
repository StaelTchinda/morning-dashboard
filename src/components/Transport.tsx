import { useCallback, useEffect, useMemo } from 'react'
import {
  buildStopOptions,
  filterDeparturesByDirections,
  formatDepartureDisplay,
  formatStopLabel,
  getAvailableDirections,
  parseDirectionToken,
  pruneDirections,
  type Departure,
} from '../lib/transport'
import { ESSEN_FALLBACK, type LocationSource } from '../lib/location'
import { useTransportDepartures } from './useTransportDepartures'
import TransportCard, {
  type TransportCardDeparture,
  type TransportCardDirection,
  type TransportCardStop,
  type TransportSelection,
} from './TransportCard'

interface TransportProps {
  routes?: Departure[]
  limit?: number
  lat?: number
  lon?: number
  locationSource?: LocationSource
  stops?: string[]
  directions?: string[]
  onStopsResolved?: (stopIds: string[]) => void
  onStopsChange?: (stops: string[]) => void
  onDirectionsChange?: (directions: string[]) => void
}

const EMPTY: string[] = []

export interface TransportReferenceInput {
  lat?: number
  lon?: number
  locationSource: LocationSource
  isStatic: boolean
}

export function formatTransportReference({
  lat,
  lon,
  locationSource,
  isStatic,
}: TransportReferenceInput): string | null {
  if (isStatic) return null

  const sourceNames: Record<LocationSource, string> = {
    browser: 'Browser location',
    fallback: 'Essen fallback',
    url: 'URL coordinates',
  }
  const latitude = lat ?? (locationSource === 'fallback' ? ESSEN_FALLBACK.latitude : undefined)
  const longitude = lon ?? (locationSource === 'fallback' ? ESSEN_FALLBACK.longitude : undefined)
  const coordinates =
    latitude !== undefined && longitude !== undefined
      ? ` (${latitude.toFixed(5)}, ${longitude.toFixed(5)})`
      : ''

  return `${sourceNames[locationSource]}${coordinates}`
}

function toCardDepartures(routes: Departure[], now: number): TransportCardDeparture[] {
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

export default function Transport({
  routes: routesProp,
  limit = 8,
  lat,
  lon,
  locationSource = 'fallback',
  stops = EMPTY,
  directions = EMPTY,
  onStopsResolved,
  onStopsChange,
  onDirectionsChange,
}: TransportProps) {
  // Data fetching / refresh (separate hook).
  const { routes, stopMeta, loading, error, isLive, now, allowAutoResolve } = useTransportDepartures({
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
    () => stopOptions.map((option) => ({
      id: option.id,
      label: formatStopLabel(option, stopOptions),
      stopIds: option.stopIds,
    })),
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
  const referenceLabel = useMemo(
    () => formatTransportReference({
      lat,
      lon,
      locationSource,
      isStatic: !!routesProp,
    }),
    [lat, lon, locationSource, routesProp]
  )

  const handleApply = ({ stopIds, directions: nextDirections }: TransportSelection) => {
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
      referenceLabel={referenceLabel}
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
