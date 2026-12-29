import { useEffect, useMemo, useState } from 'react'
import Clock from './components/Clock'
import Events from './components/Events'
import RoutineTimer, { type RoutineActivity } from './components/RoutineTimer'
import Verse from './components/Verse'
import Weather from './components/Weather'
import BedtimeCard from './components/BedtimeCard'
import ShutdownChecklist from './components/ShutdownChecklist'
import {
  ACTIVITY_CONFIG,
  ACTIVITY_ICONS,
  ACTIVITY_LABELS,
  ACTIVITY_ORDER,
  BIBLE_VERSES,
  EVENING_ACTIVITY_CONFIG,
  EVENING_ACTIVITY_ICONS,
  EVENING_ACTIVITY_LABELS,
  EVENING_ACTIVITY_ORDER,
  WEATHER,
} from './config'
import { fetchVerseOfTheDay } from '@/lib/bible'
import { readAppParams, updateAppParams, type DashboardMode, type ThemeMode } from '@/lib/params'
import { applyTheme, persistTheme, resolveInitialTheme } from '@/lib/theme'
import { getCurrentLocation } from '@/lib/location'
import { fetchTomorrowMorningWeather, fetchWeatherConfig, type TomorrowMorningWeather } from '@/lib/weather'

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

function buildEveningActivities(paramsRoutine: { name: string; seconds: number }[] | undefined): RoutineActivity[] {
  if (!paramsRoutine || paramsRoutine.length === 0) {
    return EVENING_ACTIVITY_ORDER.map((key) => ({
      key,
      label: EVENING_ACTIVITY_LABELS[key],
      icon: EVENING_ACTIVITY_ICONS[key],
      seconds: EVENING_ACTIVITY_CONFIG[key].seconds,
    }))
  }
  return paramsRoutine.map((item) => {
    const key = item.name.toLowerCase()
    const label = EVENING_ACTIVITY_LABELS[key] ?? ACTIVITY_LABELS[key] ?? key.replace(/[-_]+/g, ' ').replace(/\b\w/g, (c) => c.toUpperCase())
    const icon = EVENING_ACTIVITY_ICONS[key] ?? ACTIVITY_ICONS[key] ?? '•'
    return { key, label, icon, seconds: item.seconds }
  })
}

const THEME_OPTIONS: { value: ThemeMode; label: string }[] = [
  { value: 'system', label: 'System' },
  { value: 'light', label: 'Light' },
  { value: 'dark', label: 'Dark' },
]

const MODE_OPTIONS: { value: DashboardMode; label: string }[] = [
  { value: 'morning', label: 'Morning' },
  { value: 'evening', label: 'Evening' },
]

function parseHHMM(value: string): number {
  const [h, m] = value.split(':').map(Number)
  return (h || 0) * 60 + (m || 0)
}

function isWithinWindDownWindow(now: Date, winddown: string, bedtime: string): boolean {
  const nowMin = now.getHours() * 60 + now.getMinutes()
  let wd = parseHHMM(winddown)
  let bed = parseHHMM(bedtime)
  if (bed <= wd) bed += 24 * 60
  let adjusted = nowMin
  if (nowMin < wd - 720) adjusted = nowMin + 24 * 60
  return adjusted >= wd && adjusted < bed
}

export default function App() {
  const params = useMemo(() => readAppParams(), [])
  const urlCoordinates =
    typeof params.lat === 'number' && typeof params.lon === 'number'
      ? { latitude: params.lat, longitude: params.lon }
      : undefined
  const [verse, setVerse] = useState(getTodaysVerse())
  const [weather, setWeather] = useState(WEATHER)
  const [tomorrowWeather, setTomorrowWeather] = useState<TomorrowMorningWeather | null>(null)
  const [theme, setTheme] = useState<ThemeMode>(() => resolveInitialTheme(params.theme))
  const [mode, setMode] = useState<DashboardMode>(params.mode)
  const [coords, setCoords] = useState(urlCoordinates)
  const [manualWindDown, setManualWindDown] = useState<boolean | null>(null)
  const [now, setNow] = useState(() => new Date())

  useEffect(() => {
    const id = window.setInterval(() => setNow(new Date()), 30_000)
    return () => window.clearInterval(id)
  }, [])

  useEffect(() => {
    applyTheme(theme)
  }, [theme])

  const onThemeChange = (next: ThemeMode) => {
    setTheme(next)
    persistTheme(next)
    applyTheme(next)
  }

  const onModeChange = (next: DashboardMode) => {
    setMode(next)
    setManualWindDown(null)
    updateAppParams({ mode: next })
  }

  const morningActivities = useMemo(() => buildRoutineActivities(params.routine), [params.routine])
  const eveningActivities = useMemo(() => buildEveningActivities(undefined), [])

  useEffect(() => {
    if (!params.theme) {
      updateAppParams({ theme })
    }
    if (mode === 'morning' && (!params.routine || params.routine.length === 0)) {
      updateAppParams({
        routine: morningActivities.map((a) => ({ name: a.key, seconds: a.seconds })),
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
    fetchTomorrowMorningWeather(coords)
      .then(setTomorrowWeather)
      .catch((error) => {
        console.error('Failed to fetch tomorrow weather:', error)
      })
  }, [coords])

  useEffect(() => {
    fetchVerseOfTheDay()
      .then(setVerse)
      .catch((error) => {
        console.error('Failed to fetch verse of the day:', error)
      })
  }, [])

  const isAutoWindDown = mode === 'evening' && isWithinWindDownWindow(now, params.winddown, params.bedtime)
  const isWindDown = mode === 'evening' && (manualWindDown ?? isAutoWindDown)

  return (
    <main className={[
      'h-dvh overflow-hidden p-5 md:p-7 flex flex-col',
      isWindDown ? 'bg-[hsl(var(--background))] saturate-[0.7] brightness-[0.92]' : '',
    ].join(' ')}>
      <header className="grid grid-cols-1 md:grid-cols-[auto_1fr_auto] gap-6 mb-5 items-start">
        <div>
          <Clock />
          {mode === 'evening' && !isWindDown && (
            <p className="text-sm text-muted mt-1">Good evening — close the day gently.</p>
          )}
        </div>

        <Weather config={weather} tomorrow={tomorrowWeather} />

        <div className="flex md:justify-end">
          <div className="flex flex-col items-start md:items-end gap-2">
            <div className="inline-flex items-center gap-1 rounded-lg border border-default bg-card p-1">
              {MODE_OPTIONS.map((option) => {
                const active = mode === option.value
                return (
                  <button
                    key={option.value}
                    type="button"
                    onClick={() => onModeChange(option.value)}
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
        </div>
      </header>

      {mode === 'morning' ? (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-start flex-1 min-h-0">
          <RoutineTimer activities={morningActivities} />
          <Events compact />
          <div className="flex flex-col gap-4 min-h-0">
            <Verse verse={verse} />
          </div>
        </div>
      ) : isWindDown ? (
        <div className="flex-1 flex flex-col gap-6 min-h-0">
          <BedtimeCard
            bedtime={params.bedtime}
            winddown={params.winddown}
            isWindDown={isWindDown}
            onToggleWindDown={() => setManualWindDown((v) => (v === null ? !isAutoWindDown : !v))}
          />
          <div className="flex-1 flex items-center justify-center">
            <div className="w-full max-w-2xl">
              <RoutineTimer activities={eveningActivities} title="Wind-down routine" icon="🌙" />
              <p className="mt-5 text-center text-sm text-muted">
                The day is complete. Tomorrow is prepared.
              </p>
            </div>
          </div>
        </div>
      ) : (
        <div className="flex flex-col gap-5 flex-1 min-h-0">
          <BedtimeCard
            bedtime={params.bedtime}
            winddown={params.winddown}
            isWindDown={isWindDown}
            onToggleWindDown={() => setManualWindDown((v) => (v === null ? !isAutoWindDown : !v))}
          />

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-start">
            <ShutdownChecklist />
            <RoutineTimer activities={eveningActivities} title="Wind-down routine" icon="🌙" />
            <Events compact />
          </div>

          <p className="text-xs text-dimmed text-center mt-auto pt-2">
            “{verse.text}” <span className="text-muted">— {verse.ref}</span>
          </p>
        </div>
      )}
    </main>
  )
}
