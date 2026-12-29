import { describe, it, expect } from 'vitest'
import {
  buildStopOptions,
  getAvailableDirections,
  pruneDirections,
  filterDeparturesByDirections,
  fetchNearbyDepartures,
  formatStopLabel,
} from '../transport'

describe('transport selection helpers', () => {
  it('builds stop options by id and upgrades id-only labels', () => {
    const options = buildStopOptions({
      stopMeta: [{ id: 's1', name: 's1' }],
      routes: [{ line: 'U11', destination: 'Buerer Str.', time: '08:00', station: 'Bergeborbeck', stopId: 's1' }],
      pinnedStopIds: ['s1', 's2'],
    })
    expect(options).toEqual([
      { id: 's1', name: 'Bergeborbeck', stopIds: ['s1'] },
      { id: 's2', name: 's2', stopIds: ['s2'] },
    ])
  })

  it('groups platform stop IDs into one station option', () => {
    const stationId = 'de-DELFI_de:05113:9240'
    const stopIds = [`${stationId}:1:3`, `${stationId}:2:1`, `${stationId}:2:2`]
    const options = buildStopOptions({
      stopMeta: stopIds.map((id) => ({ id, name: 'Friedrich-Lange-Str.' })),
      routes: [],
      pinnedStopIds: stopIds,
    })

    expect(options).toEqual([
      { id: stationId, name: 'Friedrich-Lange-Str.', stopIds },
    ])
  })

  it('keeps same-name stations with different station IDs separate', () => {
    const options = buildStopOptions({
      stopMeta: [
        { id: 'de-DELFI_de:05113:9240:1:3', name: 'Friedrich-Lange-Str.' },
        { id: 'de-DELFI_de:05113:9999:1:1', name: 'Friedrich-Lange-Str.' },
      ],
      routes: [],
      pinnedStopIds: [],
    })

    expect(options).toHaveLength(2)
    expect(options[0].id).not.toBe(options[1].id)
    expect(formatStopLabel(options[0], options)).not.toBe(formatStopLabel(options[1], options))
  })

  it('limits directions to active stops (stops are primary)', () => {
    const routes = [
      { line: 'U11', destination: 'Buerer Str.', time: '08:00', station: 'A', stopId: 's1' },
      { line: 'RE14', destination: 'Essen Hbf', time: '08:05', station: 'B', stopId: 's2' },
    ]
    expect(getAvailableDirections(routes, ['s1'])).toEqual(['U11=>Buerer Str.'])
    expect(getAvailableDirections(routes, ['s2'])).toEqual(['RE14=>Essen Hbf'])
  })

  it('includes departures from any platform in a selected station', () => {
    const stationId = 'de-DELFI_de:05113:9240'
    const routes = [
      { line: '196', destination: 'Essen Hbf', time: '08:00', station: 'Friedrich-Lange-Str.', stopId: `${stationId}:2:1` },
      { line: '140', destination: 'Borbeck Bf', time: '08:05', station: 'Friedrich-Lange-Str.', stopId: `${stationId}:1:4` },
      { line: 'U11', destination: 'Buerer Str.', time: '08:10', station: 'Other', stopId: 'de-DELFI_de:05113:9999:1:1' },
    ]

    expect(getAvailableDirections(routes, [`${stationId}:1:3`])).toEqual([
      '196=>Essen Hbf',
      '140=>Borbeck Bf',
    ])
  })

  it('prunes directions that are not valid for selected stops', () => {
    const available = ['U11=>Buerer Str.']
    expect(pruneDirections(['U11=>Buerer Str.', 'RE14=>Essen Hbf'], available)).toEqual(['U11=>Buerer Str.'])
  })

  it('filters departures by selected directions', () => {
    const routes = [
      { line: 'U11', destination: 'Buerer Str.', time: '08:00', station: 'A', stopId: 's1' },
      { line: 'RE14', destination: 'Essen Hbf', time: '08:05', station: 'B', stopId: 's2' },
    ]
    expect(filterDeparturesByDirections(routes, ['RE14=>Essen Hbf']).map((r) => r.line)).toEqual(['RE14'])
  })
})

describe('fetchNearbyDepartures - nearby stop selection (real API)', () => {
  // Lehrstraße 20, 45356 Essen (geocoded)
  const LEHRSTRASSE_20 = { lat: 51.4750074, lon: 6.9812231 }

  it(
    'finds Friedrich-Lange-Str, Bocholder Str, and Bergeborbeck Hbf for Lehrstraße 20, Essen',
    async () => {
      const result = await fetchNearbyDepartures({
        lat: LEHRSTRASSE_20.lat,
        lon: LEHRSTRASSE_20.lon,
        maxStops: 10,
        radiusMeters: 1500,
      })

      const names = result.stops.map((s) => s.name)
      console.log('Resolved stops:', result.stops)

      expect(names.some((n) => /Friedrich-Lange-Str/i.test(n))).toBe(true)
      expect(names.some((n) => /Bocholder Str/i.test(n))).toBe(true)
      expect(names.some((n) => /Bergeborbeck.*(Bf|Hbf|Bahnhof)/i.test(n))).toBe(true)
    },
    20000
  )

  it(
    'does not return duplicate physical stops for the same station',
    async () => {
      const result = await fetchNearbyDepartures({
        lat: LEHRSTRASSE_20.lat,
        lon: LEHRSTRASSE_20.lon,
        maxStops: 10,
        radiusMeters: 1500,
      })

      const options = buildStopOptions({
        stopMeta: result.stops,
        routes: result.routes,
        pinnedStopIds: result.stopIds,
      })
      const names = options.map((option) => option.name)
      console.log('Resolved stations:', options)

      // Same physical station should not appear multiple times (e.g. parent + platform).
      const bergeborbeck = names.filter((n) => /bergeborbeck/i.test(n))
      expect(bergeborbeck.length).toBeLessThanOrEqual(1)

      const bocholder = names.filter((n) => /bocholder/i.test(n))
      expect(bocholder.length).toBeLessThanOrEqual(1)

      const friedrichLange = names.filter((n) => /friedrich-lange/i.test(n))
      expect(friedrichLange.length).toBeLessThanOrEqual(1)
    },
    20000
  )
})
