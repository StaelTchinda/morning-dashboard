import { useEffect, useMemo, useState } from 'react'
import Clock from './components/Clock'
import Events from './components/Events'
import RoutineTimer, { type RoutineActivity } from './components/RoutineTimer'
import Transport from './components/Transport'
import Verse from './components/Verse'
import Weather from './components/Weather'
import { ACTIVITY_CONFIG, ACTIVITY_ICONS, ACTIVITY_LABELS, ACTIVITY_ORDER, BIBLE_VERSES, CALENDAR_EVENTS, WEATHER } from './config'
import { fetchVerseOfTheDay } from '@/lib/bible'
import { readAppParams, type ThemeMode } from '@/lib/params'
import { applyTheme, persistTheme, resolveInitialTheme } from '@/lib/theme'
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
  const [verse, setVerse] = useState(getTodaysVerse())
  const [weather, setWeather] = useState(WEATHER)
  const [theme, setTheme] = useState<ThemeMode>(() => resolveInitialTheme(params.theme))

  useEffect(() => {
    applyTheme(theme)
  }, [theme])

  const onThemeChange = (next: ThemeMode) => {
    setTheme(next)
    persistTheme(next)
    applyTheme(next)
  }

  const coords = useMemo(() => {
    if (typeof params.lat === 'number' && typeof params.lon === 'number') {
      return { latitude: params.lat, longitude: params.lon }
    }
    return undefined
  }, [params.lat, params.lon])

  const routineActivities = useMemo(() => buildRoutineActivities(params.routine), [params.routine])

  useEffect(() => {
    fetchWeatherConfig(coords)
      .then(setWeather)
      .catch((error) => {
        console.error('Failed to fetch weather config:', error)
      })

    fetchVerseOfTheDay()
      .then(setVerse)
      .catch((error) => {
        console.error('Failed to fetch verse of the day:', error)
      })
  }, [coords])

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
        <Transport lat={params.lat} lon={params.lon} stops={params.stops} />
      </div>
    </main>
  )
}
