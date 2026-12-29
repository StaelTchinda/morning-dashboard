import { describe, expect, it, vi } from 'vitest'
import { renderHook, waitFor } from '@testing-library/react'
import { fetchNearbyDepartures } from '../../lib/transport'
import { useTransportDepartures } from '../useTransportDepartures'

vi.mock('../../lib/transport', async (importOriginal) => {
  const actual = await importOriginal<typeof import('../../lib/transport')>()
  return { ...actual, fetchNearbyDepartures: vi.fn() }
})

describe('useTransportDepartures', () => {
  it('keeps nearby stop choices available after one is deselected', async () => {
    let resolveSelection:
      | ((result: Awaited<ReturnType<typeof fetchNearbyDepartures>>) => void)
      | undefined

    vi.mocked(fetchNearbyDepartures)
      .mockResolvedValueOnce({
        routes: [],
        stopIds: ['station-a', 'station-b'],
        stops: [
          { id: 'station-a', name: 'Station A' },
          { id: 'station-b', name: 'Station B' },
        ],
      })
      .mockImplementationOnce(
        () =>
          new Promise((resolve) => {
            resolveSelection = resolve
          })
      )

    const { result, rerender, unmount } = renderHook(
      ({ stops }: { stops?: string[] }) => useTransportDepartures({ stops }),
      { initialProps: { stops: undefined as string[] | undefined } }
    )

    await waitFor(() => {
      expect(result.current.stopMeta).toEqual([
        { id: 'station-a', name: 'Station A' },
        { id: 'station-b', name: 'Station B' },
      ])
    })

    rerender({ stops: ['station-a'] })

    await waitFor(() => {
      expect(result.current.loading).toBe(true)
    })
    expect(fetchNearbyDepartures).toHaveBeenCalledTimes(2)
    resolveSelection?.({
      routes: [],
      stopIds: ['station-a'],
      stops: [{ id: 'station-a', name: 'Station A' }],
    })
    await waitFor(() => expect(result.current.loading).toBe(false))
    expect(result.current.stopMeta).toEqual([
      { id: 'station-a', name: 'Station A' },
      { id: 'station-b', name: 'Station B' },
    ])

    unmount()
  })
})
