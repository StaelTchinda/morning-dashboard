import { useCallback, useEffect, useMemo } from 'react'
import {
  buildStopOptions,
  filterDeparturesByDirections,
  formatDepartureDisplay,
  formatStopLabel,
  getAvailableDirections,
  parseDirectionToken,
  pruneDirections,
  type StopOption,
  type Departure,
} from '../lib/transport'
import { ESSEN_FALLBACK, type LocationSource } from '../lib/location'
import type { StopSelectionSource } from '../lib/params'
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
  stopSelectionSource?: StopSelectionSource
  stops?: string[]
  directions?: string[]
  onStopsResolved?: (stopIds: string[]) => void
  onStopsChange?: (stops: string[]) => void
  onDirectionsChange?: (directions: string[]) => void
}

const EMPTY: string[] = []

export interface TransportReferenceInput {
  stopOptions: StopOption[]
  selectedStopIds: string[]
  lat?: number
  lon?: number
  locationSource: LocationSource
  stopSelectionSource: StopSelectionSource
  isStatic: boolean
}

export function formatTransportReference({
  stopOptions,
  selectedStopIds,
  lat,
  lon,
  locationSource,
  stopSelectionSource,
  isStatic,
}: TransportReferenceInput): string | null {
  if (isStatic) return null

  const sourceNames: Record<LocationSource, string> = {
    browser: 'browser location',
    fallback: 'Essen fallback',
    url: 'URL coordinates',
  }
  const latitude = lat ?? (locationSource === 'fallback' ? ESSEN_FALLBACK.latitude : undefined)
  const longitude = lon ?? (locationSource === 'fallback' ? ESSEN_FALLBACK.longitude : undefined)
  const coordinates =
    latitude !== undefined && longitude !== undefined
      ? ` (${latitude.toFixed(5)}, ${longitude.toFixed(5)})`
      : ''

  if (selectedStopIds.length > 0) {
    const selected = new Set(selectedStopIds)
    const names = stopOptions
      .filter((option) => option.stopIds.some((id) => selected.has(id)))
      .map((option) => formatStopLabel(option, stopOptions))
    const stopNames = names.length > 0 ? names.join(', ') : selectedStopIds.join(', ')

    if (stopSelectionSource === 'nearby') {
      return `Stops resolved around ${sourceNames[locationSource]}${coordinates}: ${stopNames}`
    }

    return `Selected stops: ${stopNames}`
  }

  const stopNames = stopOptions.map((option) => formatStopLabel(option, stopOptions))

  return `Nearby search around ${sourceNames[locationSource]}${coordinates}${stopNames.length > 0 ? `. Stops: ${stopNames.join(', ')}` : ''}`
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
  stopSelectionSource,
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
  const activeStopSelectionSource =
    stopSelectionSource ?? (activeStopIds.length > 0 ? 'selected' : 'nearby')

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
      stopOptions,
      selectedStopIds: activeStopIds,
      lat,
      lon,
      locationSource,
      stopSelectionSource: activeStopSelectionSource,
      isStatic: !!routesProp,
    }),
    [stopOptions, activeStopIds, lat, lon, locationSource, activeStopSelectionSource, routesProp]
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
