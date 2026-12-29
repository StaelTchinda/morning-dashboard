import { useEffect, useMemo, useState } from 'react'
import Clock from './components/Clock'
import Events from './components/Events'
import RoutineTimer, { type RoutineActivity } from './components/RoutineTimer'
import Transport from './components/Transport'
import Verse from './components/Verse'
import Weather from './components/Weather'
import { ACTIVITY_CONFIG, ACTIVITY_ICONS, ACTIVITY_LABELS, ACTIVITY_ORDER, BIBLE_VERSES, CALENDAR_EVENTS, WEATHER } from './config'
import { fetchVerseOfTheDay } from '@/lib/bible'
import { readAppParams, updateAppParams, type StopSelectionSource, type ThemeMode } from '@/lib/params'
import { applyTheme, persistTheme, resolveInitialTheme } from '@/lib/theme'
import { ESSEN_FALLBACK, getCurrentLocation, type LocationSource } from '@/lib/location'
import { fetchWeatherConfig } from '@/lib/weather'

function getTodaysVerse() {
  const dayOfYear = Math.floor(
    (Date.now() - new Date(new Date().getFullYear(), 0, 0).getTime()) / 86400000
  )
  return BIBLE_VERSES[dayOfYear % BIBLE_VERSES.length]
}

function buildRoutineActivities(paramsRoutine: { name: string; seconds: number }[] | undefined): RoutineActivity[] {
  if (!paramsRoutine || paramsRoutine.length === 0) {
    return ACTIVITY_ORDER.map((key) => ({
      key,
      label: ACTIVITY_LABELS[key],
      icon: ACTIVITY_ICONS[key],
      seconds: ACTIVITY_CONFIG[key].seconds,
    }))
  }
  return paramsRoutine.map((item) => {
    const key = item.name.toLowerCase()
    const label = ACTIVITY_LABELS[key] ?? key.replace(/[-_]+/g, ' ').replace(/\b\w/g, (c) => c.toUpperCase())
    const icon = ACTIVITY_ICONS[key] ?? '•'
    return { key, label, icon, seconds: item.seconds }
  })
}

const THEME_OPTIONS: { value: ThemeMode; label: string }[] = [
  { value: 'system', label: 'System' },
  { value: 'light', label: 'Light' },
  { value: 'dark', label: 'Dark' },
]

export default function App() {
  const params = useMemo(() => readAppParams(), [])
  const urlCoordinates =
    typeof params.lat === 'number' && typeof params.lon === 'number'
      ? { latitude: params.lat, longitude: params.lon }
      : undefined
  const [verse, setVerse] = useState(getTodaysVerse())
  const [weather, setWeather] = useState(WEATHER)
  const [theme, setTheme] = useState<ThemeMode>(() => resolveInitialTheme(params.theme))
  const [coords, setCoords] = useState(urlCoordinates)
  const [locationSource, setLocationSource] = useState<LocationSource>(urlCoordinates ? 'url' : 'fallback')
  const [stops, setStops] = useState<string[]>(params.stops)
  const [stopSelectionSource, setStopSelectionSource] = useState<StopSelectionSource>(
    params.stopSource ?? (params.stops.length > 0 ? 'selected' : 'nearby')
  )
  const [directions, setDirections] = useState<string[]>(params.directions)

  useEffect(() => {
    applyTheme(theme)
  }, [theme])

  const onThemeChange = (next: ThemeMode) => {
    setTheme(next)
    persistTheme(next)
    applyTheme(next)
  }

  const routineActivities = useMemo(() => buildRoutineActivities(params.routine), [params.routine])

  // Two-way URL sync: if absent, resolve/fill defaults.
  useEffect(() => {
    if (!params.theme) {
      updateAppParams({ theme })
    }
    if (!params.routine || params.routine.length === 0) {
      updateAppParams({
        routine: routineActivities.map((a) => ({ name: a.key, seconds: a.seconds })),
      })
    }
  }, []) // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    if (coords) return
    let cancelled = false
    getCurrentLocation()
      .then((resolved) => {
        if (cancelled) return
        setCoords(resolved.coordinates)
        setLocationSource(resolved.source)
        updateAppParams({
          lat: resolved.coordinates.latitude,
          lon: resolved.coordinates.longitude,
        })
      })
      .catch(() => {
        // getCurrentLocation already falls back, but keep safe
      })
    return () => {
      cancelled = true
    }
  }, [coords])

  useEffect(() => {
    if (!coords) return
    fetchWeatherConfig(coords)
      .then(setWeather)
      .catch((error) => {
        console.error('Failed to fetch weather config:', error)
      })
  }, [coords])

  useEffect(() => {
    fetchVerseOfTheDay()
      .then(setVerse)
      .catch((error) => {
        console.error('Failed to fetch verse of the day:', error)
      })
  }, [])

  const handleStopsResolved = (resolved: string[]) => {
    if (!resolved || resolved.length === 0) return
    setStops(resolved)
    setStopSelectionSource('nearby')
    updateAppParams({ stops: resolved, stopSource: 'nearby' })
  }

  const handleStopsChange = (next: string[]) => {
    setStops(next)
    const source = next.length > 0 ? 'selected' : 'nearby'
    setStopSelectionSource(source)
    updateAppParams({ stops: next, stopSource: source })
  }

  const handleDirectionsChange = (next: string[]) => {
    setDirections(next)
    updateAppParams({ directions: next })
  }

  return (
    <main className="min-h-screen p-8 md:p-10 flex flex-col">
      <header className="grid grid-cols-1 md:grid-cols-3 gap-8 mb-10 items-start">
        <div>
          <Clock />
        </div>

        <Weather config={weather} />

        <div className="flex md:justify-end">
          <div className="inline-flex items-center gap-1 rounded-lg border border-default bg-card p-1">
            {THEME_OPTIONS.map((option) => {
              const active = theme === option.value
              return (
                <button
                  key={option.value}
                  type="button"
                  onClick={() => onThemeChange(option.value)}
                  className={[
                    'px-3 py-1.5 text-xs font-medium rounded-md transition-colors',
                    active ? 'bg-primary text-primary-foreground' : 'text-muted hover:text-[hsl(var(--foreground))]',
                  ].join(' ')}
                  aria-pressed={active}
                >
                  {option.label}
                </button>
              )
            })}
          </div>
        </div>
      </header>

      <Verse verse={verse} />

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 items-start">
        <RoutineTimer activities={routineActivities} />
        <Events events={CALENDAR_EVENTS} />
        <Transport
          lat={coords?.latitude ?? ESSEN_FALLBACK.latitude}
          lon={coords?.longitude ?? ESSEN_FALLBACK.longitude}
          locationSource={locationSource}
          stopSelectionSource={stopSelectionSource}
          stops={stops}
          directions={directions}
          onStopsResolved={handleStopsResolved}
          onStopsChange={handleStopsChange}
          onDirectionsChange={handleDirectionsChange}
        />
      </div>
    </main>
  )
}
