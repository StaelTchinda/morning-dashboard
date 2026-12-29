import type { TomorrowMorningWeather } from '@/lib/weather'

export interface WeatherConfig {
  temperature: number
  feelsLike?: number
  condition: string
  icon: string
  rainChance: number
  rainIcon?: string
  windSpeed?: number
  windUnit?: string
  windIcon?: string
  locationName?: string
}

interface WeatherProps {
  config: WeatherConfig
  tomorrow?: TomorrowMorningWeather | null
}

export default function Weather({ config, tomorrow }: WeatherProps) {
  const {
    temperature,
    feelsLike,
    condition,
    icon,
    rainChance,
    rainIcon = '🌧️',
    windSpeed,
    windUnit = 'km/h',
    windIcon = '💨',
    locationName,
  } = config

  return (
    <div className="bg-card rounded-lg border border-default p-5 flex flex-col gap-3 shadow-sm">
      <div className="flex items-baseline justify-between gap-4">
        <p className="text-sm text-muted">
          <span className="uppercase">Weather</span>
          <span className="text-xs text-dimmed font-thin ml-2">
            <a href="https://open-meteo.com/" target="_blank" rel="noreferrer" className="hover:text-[hsl(var(--foreground))]">
              Open-Meteo
            </a>
          </span>
        </p>
        {locationName && <p className="text-xs text-muted shrink-0">📍 {locationName}</p>}
      </div>

      <div className="grid grid-cols-2 gap-4 items-start">
        <div className="min-w-0">
          <p className="text-[11px] uppercase tracking-widest text-dimmed mb-1">Now</p>
          <div className="flex items-center gap-3">
            <span className="text-4xl leading-none" aria-label={condition}>{icon}</span>
            <div>
              <div className="flex items-baseline gap-2">
                <span className="text-3xl font-semibold">{temperature}°</span>
                {feelsLike !== undefined && <span className="text-sm text-muted">feels {feelsLike}°</span>}
              </div>
              <p className="text-sm text-muted truncate">{condition}</p>
            </div>
          </div>
          <div className="mt-2 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-muted">
            <span>{rainIcon} {rainChance}% rain</span>
            {windSpeed !== undefined && <span>{windIcon} {windSpeed} {windUnit}</span>}
          </div>
        </div>

        <div className="min-w-0 border-l border-default pl-4">
          <p className="text-[11px] uppercase tracking-widest text-dimmed mb-1">Tomorrow morning</p>
          {tomorrow ? (
            <div className="flex items-center gap-3">
              <span className="text-3xl leading-none" aria-label={tomorrow.condition}>{tomorrow.icon}</span>
              <div>
                <p className="text-lg font-semibold">{tomorrow.minTemp}°–{tomorrow.maxTemp}°</p>
                <p className="text-sm text-muted truncate">{tomorrow.condition}</p>
              </div>
            </div>
          ) : (
            <p className="text-sm text-muted">Loading forecast…</p>
          )}
          {tomorrow && (
            <div className="mt-2 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-muted">
              <span>🌧 {tomorrow.rainChance}% rain</span>
              {tomorrow.sunrise && (
                <span>🌅 {new Date(tomorrow.sunrise).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', hour12: false })}</span>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
