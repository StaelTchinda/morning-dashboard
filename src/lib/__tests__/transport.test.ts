import { describe, it, expect } from 'vitest'
import { buildStopOptions, getAvailableDirections, pruneDirections, filterDeparturesByDirections } from '../transport'

describe('transport selection helpers', () => {
  it('builds stop options by id and upgrades id-only labels', () => {
    const options = buildStopOptions({
      stopMeta: [{ id: 's1', name: 's1' }],
      routes: [{ line: 'U11', destination: 'Buerer Str.', time: '08:00', station: 'Bergeborbeck', stopId: 's1' }],
      pinnedStopIds: ['s1', 's2'],
    })
    expect(options).toEqual([
      { id: 's1', name: 'Bergeborbeck' },
      { id: 's2', name: 's2' },
    ])
  })

  it('limits directions to active stops (stops are primary)', () => {
    const routes = [
      { line: 'U11', destination: 'Buerer Str.', time: '08:00', station: 'A', stopId: 's1' },
      { line: 'RE14', destination: 'Essen Hbf', time: '08:05', station: 'B', stopId: 's2' },
    ]
    expect(getAvailableDirections(routes, ['s1'])).toEqual(['U11=>Buerer Str.'])
    expect(getAvailableDirections(routes, ['s2'])).toEqual(['RE14=>Essen Hbf'])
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
