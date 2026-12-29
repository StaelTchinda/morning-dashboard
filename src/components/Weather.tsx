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
}

export default function Weather({ config }: WeatherProps) {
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

  const text = {
    weather: 'Weather',
    feelsLike: 'Feels like',
    rain: 'rain',
    wind: 'Wind',
  }

  return (
    <div className="bg-card rounded-lg border border-default p-6 flex flex-col gap-3 shadow-sm">
      <div className="flex items-baseline justify-between gap-4">
        <p className="text-sm text-muted">
          <span className="uppercase" aria-label={text.weather}>
            {text.weather}{' '}
          </span>
          <span className="text-xs text-dimmed font-thin">
            from{' '}
            <a
              href="https://open-meteo.com/"
              target="_blank"
              rel="noreferrer"
              className="hover:text-[hsl(var(--foreground))]"
            >
              Open-Meteo
            </a>
          </span>
        </p>
        {locationName && (
          <p className="text-sm text-muted shrink-0">📍 {locationName}</p>
        )}
      </div>

      <div className="flex items-center justify-between gap-4">
        <div className="flex items-baseline gap-3">
          <span className="text-5xl font-semibold">{temperature}°</span>
          {feelsLike !== undefined && (
            <span className="text-base text-muted">
              {text.feelsLike} {feelsLike}°
            </span>
          )}
        </div>
        <div className="text-7xl shrink-0" aria-label={condition}>
          {icon}
        </div>
      </div>

      <div className="flex items-center justify-between gap-4">
        <p className="text-lg">{condition}</p>
        <div className="flex flex-row items-center gap-3 shrink-0">
          {rainChance > 0 && (
            <div
              className="flex items-center gap-1.5 text-sm text-muted"
              aria-label={`${rainChance}% ${text.rain}`}
            >
              <span>{rainIcon}</span>
              <span>
                {rainChance}% {text.rain}
              </span>
            </div>
          )}

          {windSpeed !== undefined && (
            <div
              className="flex items-center gap-1.5 text-sm text-muted"
              aria-label={`${text.wind} ${windSpeed} ${windUnit}`}
            >
              <span>{windIcon}</span>
              <span>
                {windSpeed} {windUnit}
              </span>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}