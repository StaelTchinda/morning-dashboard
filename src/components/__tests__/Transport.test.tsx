import { describe, it, expect, vi } from 'vitest'
import { fireEvent, render, screen } from '@testing-library/react'
import Transport, { formatTransportReference } from '../Transport'
import TransportCard from '../TransportCard'
import type { StopOption } from '../../lib/transport'

describe('Transport component', () => {
  const routes = [
    { line: 'Line 46', destination: 'Downtown', station: 'Home Station', time: '08:25', icon: '🚇' },
    { line: 'Bus 12', destination: 'Office Hub', station: 'Park Stop', time: '08:30', icon: '🚌' },
  ]

  it('renders transport header', () => {
    render(<Transport routes={routes} />)
    expect(screen.getByText(/Departures/i)).toBeDefined()
  })

  it('renders route details', () => {
    render(<Transport routes={routes} />)
    expect(screen.getByText('Line 46')).toBeDefined()
    expect(screen.getByText(/Downtown/)).toBeDefined()
    expect(screen.getByText('Home Station')).toBeDefined()
    expect(screen.getByText('08:25')).toBeDefined()
  })

  it('renders multiple routes', () => {
    render(<Transport routes={routes} />)
    expect(screen.getByText('Bus 12')).toBeDefined()
    expect(screen.getByText('08:30')).toBeDefined()
  })

  it('shows one selectable station and applies all of its platform stop IDs', () => {
    const stationId = 'de-DELFI_de:05113:9240'
    const stopIds = [`${stationId}:1:3`, `${stationId}:2:1`, `${stationId}:2:2`]
    const onStopsChange = vi.fn()
    const platformRoutes = stopIds.map((stopId) => ({
      line: '196',
      destination: 'Essen Hbf',
      station: 'Friedrich-Lange-Str.',
      time: '08:25',
      stopId,
    }))

    render(<Transport routes={platformRoutes} onStopsChange={onStopsChange} />)
    fireEvent.click(screen.getByRole('button', { name: 'Configure departures' }))

    const stationCheckbox = screen.getByRole('checkbox', {
      name: 'Friedrich-Lange-Str., 3 stop IDs',
    })
    expect(screen.getAllByRole('checkbox', { name: /Friedrich-Lange-Str/ })).toHaveLength(1)

    fireEvent.click(stationCheckbox)
    fireEvent.click(screen.getByRole('button', { name: 'Apply' }))

    expect(onStopsChange).toHaveBeenCalledWith(stopIds)
  })

  it('explains which coordinates and location source are used for nearby departures', () => {
    const stopOptions: StopOption[] = [
      { id: 'station-1', name: 'Friedrich-Lange-Str.', stopIds: ['station-1:1:3'] },
    ]

    expect(formatTransportReference({
      stopOptions,
      selectedStopIds: [],
      lat: 51.475,
      lon: 6.981,
      locationSource: 'browser',
      stopSelectionSource: 'nearby',
      isStatic: false,
    })).toBe('Nearby search around browser location (51.47500, 6.98100). Stops: Friedrich-Lange-Str.')
  })

  it('retains the nearby-search reference after resolved stops are saved', () => {
    const stopOptions: StopOption[] = [
      { id: 'station-1', name: 'Friedrich-Lange-Str.', stopIds: ['station-1:1:3'] },
    ]

    expect(formatTransportReference({
      stopOptions,
      selectedStopIds: ['station-1:1:3'],
      lat: 51.475,
      lon: 6.981,
      locationSource: 'browser',
      stopSelectionSource: 'nearby',
      isStatic: false,
    })).toBe('Stops resolved around browser location (51.47500, 6.98100): Friedrich-Lange-Str.')
  })

  it('renders the departure reference on the card', () => {
    render(
      <TransportCard
        referenceLabel="Selected stops: Friedrich-Lange-Str."
        departures={[]}
        loading={false}
        error={null}
        isLive
        isStatic={false}
        stops={[]}
        selectedStopIds={[]}
        selectedDirections={[]}
        getDirectionsForStopIds={() => []}
        onApply={() => {}}
        onReset={() => {}}
      />
    )

    expect(screen.getByText('Selected stops: Friedrich-Lange-Str.')).toBeDefined()
    expect(screen.getByText('Reference:')).toBeDefined()
  })
})
