import { useEffect, useState } from 'react'

export interface TransportCardDeparture {
  key: string
  line: string
  destination: string
  station: string
  icon: string
  displayTime: string
}

export interface TransportCardStop {
  id: string
  label: string
  stopIds: string[]
}

export interface TransportCardDirection {
  token: string
  label: string
}

export interface TransportSelection {
  stopIds: string[]
  directions: string[]
}

export interface TransportCardProps {
  referenceLabel: string | null
  departures: TransportCardDeparture[]
  loading: boolean
  error: string | null
  isLive: boolean
  isStatic: boolean

  stops: TransportCardStop[]
  selectedStopIds: string[]
  selectedDirections: string[]
  getDirectionsForStopIds: (stopIds: string[]) => TransportCardDirection[]

  onApply: (selection: TransportSelection) => void
  onReset: () => void
}

export default function TransportCard({
  referenceLabel,
  departures,
  loading,
  error,
  isLive,
  isStatic,
  stops,
  selectedStopIds,
  selectedDirections,
  getDirectionsForStopIds,
  onApply,
  onReset,
}: TransportCardProps) {
  const [settingsOpen, setSettingsOpen] = useState(false)
  const [stopInput, setStopInput] = useState('')
  const [draftStops, setDraftStops] = useState<string[]>(selectedStopIds)
  const [draftDirections, setDraftDirections] = useState<string[]>(selectedDirections)

  // Sync drafts when panel is closed and external selection changes.
  useEffect(() => {
    if (settingsOpen) return
    setDraftStops(selectedStopIds)
    setDraftDirections(selectedDirections)
  }, [settingsOpen, selectedStopIds, selectedDirections])

  const draftDirectionOptions = getDirectionsForStopIds(draftStops)

  // Keep draft directions valid for the stops currently checked in the panel.
  useEffect(() => {
    if (!settingsOpen) return
    setDraftDirections((prev) => {
      const next = prev.filter((d) => draftDirectionOptions.some((ad) => ad.token === d))
      return next.length === prev.length ? prev : next
    })
  }, [settingsOpen, draftDirectionOptions])

  const toggleStop = (stop: TransportCardStop) => {
    const stopIds = new Set(stop.stopIds)
    setDraftStops((prev) => {
      const isSelected = stop.stopIds.some((id) => prev.includes(id))
      return isSelected
        ? prev.filter((id) => !stopIds.has(id))
        : [...prev, ...stop.stopIds.filter((id) => !prev.includes(id))]
    })
  }

  const toggleDirection = (token: string) => {
    setDraftDirections((prev) => (prev.includes(token) ? prev.filter((t) => t !== token) : [...prev, token]))
  }

  const addStop = () => {
    const value = stopInput.trim()
    if (!value) return
    setDraftStops((prev) => (prev.includes(value) ? prev : [...prev, value]))
    setStopInput('')
  }

  const apply = () => {
    onApply({ stopIds: Array.from(new Set(draftStops.map((s) => s.trim()).filter(Boolean))), directions: draftDirections })
    setSettingsOpen(false)
  }

  const reset = () => {
    onReset()
    setSettingsOpen(false)
  }

  return (
    <article className="bg-card rounded-lg border border-default p-6">
      <div className="flex items-start justify-between gap-4 mb-4">
        <h3 className="text-sm text-muted font-medium uppercase tracking-widest flex items-center gap-2">
          <span aria-hidden="true">🚌</span> Next Departures
        </h3>
        <div className="flex items-center gap-2">
          <button
            type="button"
            aria-label="Configure departures"
            aria-expanded={settingsOpen}
            onClick={() => setSettingsOpen((v) => !v)}
            className="inline-flex items-center justify-center h-8 w-8 rounded-md border border-default text-muted hover:text-[hsl(var(--foreground))] hover:bg-muted transition-colors"
            title="Configure departures"
          >
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <line x1="4" y1="21" x2="4" y2="14" /><line x1="4" y1="10" x2="4" y2="3" />
              <line x1="12" y1="21" x2="12" y2="12" /><line x1="12" y1="8" x2="12" y2="3" />
              <line x1="20" y1="21" x2="20" y2="16" /><line x1="20" y1="12" x2="20" y2="3" />
              <line x1="2" y1="14" x2="6" y2="14" /><line x1="10" y1="8" x2="14" y2="8" /><line x1="18" y1="16" x2="22" y2="16" />
            </svg>
          </button>
        </div>
      </div>

      {settingsOpen && (
        <div className="mb-4 rounded-md border border-default p-4 space-y-4">
          <div>
            <p className="text-xs text-muted uppercase tracking-widest mb-2">Stops</p>
            <div className="space-y-2 mb-3">
              {stops.length === 0 && <p className="text-xs text-muted">No stops loaded yet.</p>}
              {stops.map((stop) => (
                <label key={stop.id} className="flex items-center gap-2 text-sm">
                  <input
                    type="checkbox"
                    aria-label={`${stop.label}, ${stop.stopIds.length} stop IDs`}
                    checked={stop.stopIds.some((id) => draftStops.includes(id))}
                    onChange={() => toggleStop(stop)}
                  />
                  <span className="min-w-0 flex-1 truncate" title={stop.stopIds.join('\n')}>{stop.label}</span>
                  <span className="text-xs text-muted">{stop.stopIds.length} stop IDs</span>
                </label>
              ))}
            </div>
            <div className="flex gap-2">
              <input
                type="text"
                value={stopInput}
                onChange={(e) => setStopInput(e.target.value)}
                placeholder="Add stop ID"
                className="h-9 px-3 rounded-md border border-default bg-[hsl(var(--background))] text-sm flex-1 min-w-0"
                aria-label="Stop ID"
              />
              <button type="button" onClick={addStop} className="h-9 px-3 border border-default rounded-md text-sm hover:bg-muted">Add</button>
            </div>
          </div>

          <div>
            <p className="text-xs text-muted uppercase tracking-widest mb-2">Directions</p>
            <p className="text-xs text-muted mb-2">Only directions for selected stops are available.</p>
            <div className="space-y-2 max-h-40 overflow-auto">
              {draftDirectionOptions.length === 0 && <p className="text-xs text-muted">No directions available for the selected stops.</p>}
              {draftDirectionOptions.map((direction) => (
                <label key={direction.token} className="flex items-center gap-2 text-sm">
                  <input
                    type="checkbox"
                    checked={draftDirections.includes(direction.token)}
                    onChange={() => toggleDirection(direction.token)}
                  />
                  <span className="truncate">{direction.label}</span>
                </label>
              ))}
            </div>
          </div>

          <div className="flex gap-2">
            <button type="button" onClick={apply} className="h-9 px-3 bg-primary text-primary-foreground rounded-md text-sm font-medium">Apply</button>
            <button type="button" onClick={reset} className="h-9 px-3 border border-default rounded-md text-sm hover:bg-muted">Reset</button>
          </div>
        </div>
      )}

      {loading && <p className="text-sm text-muted">Finding nearby departures…</p>}

      {!loading && error && departures.length === 0 && (
        <div className="text-sm text-muted space-y-1">
          <p>Could not load live departures.</p>
          <p className="text-xs">{error}</p>
        </div>
      )}

      {!loading && error && departures.length > 0 && (
        <p className="text-xs text-muted mb-4">Live location unavailable ({error}). Showing default routes.</p>
      )}

      {!loading && !error && departures.length === 0 && (
        <p className="text-sm text-muted">No upcoming departures found.</p>
      )}

      {!loading && departures.length > 0 && (
        <ul className="space-y-4">
          {departures.map((route) => (
            <li key={route.key} className="flex items-center justify-between gap-4">
              <div className="flex items-center gap-4 min-w-0">
                <span className="text-sm text-muted" aria-hidden="true">{route.icon}</span>
                <div className="flex flex-col">
                  <span className="text-md font-semibold"><span>{route.line}</span> ➜ {route.destination}</span>
                  <span className="text-sm text-muted">from <span>{route.station}</span></span>
                </div>
              </div>
              <div className="text-xl text-right">
                <div>{route.displayTime}</div>
              </div>
            </li>
          ))}
        </ul>
      )}

      {referenceLabel && (
        <p className="mt-4 text-xs text-muted break-words">
          <span className="font-medium">Reference:</span> {referenceLabel}
        </p>
      )}

      <p className="mt-2 text-xs text-muted">
        {isStatic ? (
          'Static schedule'
        ) : !isLive && !loading ? (
          'Default schedule'
        ) : (
          <>
            Live data via{' '}
            <a href="https://transitous.org/sources/" target="_blank" rel="noreferrer" className="underline underline-offset-2 hover:text-[hsl(var(--foreground))]">
              Transitous
            </a>
          </>
        )}
      </p>
    </article>
  )
}
