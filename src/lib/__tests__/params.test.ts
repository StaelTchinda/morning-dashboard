import { afterEach, describe, expect, it } from 'vitest'
import { readAppParams, updateAppParams } from '../params'

afterEach(() => {
  window.history.replaceState({}, '', '/')
})

describe('stop selection source URL state', () => {
  it('reads the persisted source of resolved stops', () => {
    expect(readAppParams('/?stops=stop-a%2Cstop-b&stopSource=nearby').stopSource).toBe('nearby')
    expect(readAppParams('/?stops=stop-a&stopSource=selected').stopSource).toBe('selected')
  })

  it('persists whether selected stop IDs came from nearby resolution', () => {
    updateAppParams({ stops: ['stop-a', 'stop-b'], stopSource: 'nearby' })

    expect(new URLSearchParams(window.location.search).get('stopSource')).toBe('nearby')
  })
})
