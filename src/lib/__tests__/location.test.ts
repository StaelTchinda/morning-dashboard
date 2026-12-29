import { afterEach, describe, expect, it, vi } from 'vitest'
import { getCurrentLocation, type Coordinates } from '../location'

const fallback: Coordinates = { latitude: 51.4556, longitude: 7.0116 }

afterEach(() => {
  vi.unstubAllGlobals()
})

describe('getCurrentLocation', () => {
  it('identifies browser coordinates as the source', async () => {
    const coordinates = {
      latitude: 51.475,
      longitude: 6.981,
      accuracy: 10,
      altitude: null,
      altitudeAccuracy: null,
      heading: null,
      speed: null,
      toJSON: () => ({
        latitude: 51.475,
        longitude: 6.981,
        accuracy: 10,
        altitude: null,
        altitudeAccuracy: null,
        heading: null,
        speed: null,
      }),
    }

    vi.stubGlobal('navigator', {
      geolocation: {
        getCurrentPosition: (success: PositionCallback) =>
          success({
            coords: coordinates,
            timestamp: 0,
            toJSON: () => ({ coords: coordinates.toJSON(), timestamp: 0 }),
          }),
      },
    })

    await expect(getCurrentLocation(fallback)).resolves.toEqual({
      coordinates: { latitude: 51.475, longitude: 6.981 },
      source: 'browser',
    })
  })

  it('identifies fallback coordinates when browser location is unavailable', async () => {
    vi.stubGlobal('navigator', {
      geolocation: {
        getCurrentPosition: (_success: PositionCallback, error: PositionErrorCallback) =>
          error({
            code: 1,
            message: 'Permission denied',
            PERMISSION_DENIED: 1,
            POSITION_UNAVAILABLE: 2,
            TIMEOUT: 3,
          }),
      },
    })

    await expect(getCurrentLocation(fallback)).resolves.toEqual({
      coordinates: fallback,
      source: 'fallback',
    })
  })
})
