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
    locationName = 'Essen',
  } = config

  const text = {
    weather: 'Weather',
    feelsLike: 'Feels like',
    rain: 'rain',
    wind: 'Wind',
  }

  return (
    // <div className="bg-card rounded-lg border p-6 flex items-center justify-between gap-6 shadow-sm">
    <div className="bg-card rounded-lg border border-default p-6 flex items-center justify-between gap-6 shadow-sm">
      <div className="flex flex-col gap-1.5">
        <p className="text-sm text-muted">
          <span className="uppercase" aria-label={text.weather}>
            {text.weather}{' '}
          </span>
          <span className="mt-4 text-xs text-dimmed font-thin">
            from {' '}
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
        <div className="flex items-baseline gap-3">
          <span className="text-5xl font-semibold">{temperature}°</span>
          {feelsLike !== undefined && (
            <span className="text-base text-muted">
              {text.feelsLike} {feelsLike}°
            </span>
          )}
        </div>

        <p className="text-lg">{condition}</p>
      </div>

      <div className="flex flex-col items-end gap-3 shrink-0">
        {locationName && (
          <p className="text-sm text-muted">
            📍 {locationName}
          </p>
        )}
        <div className="text-7xl" aria-label={condition}>
          {icon}
        </div>

        <div className="flex flex-row items-end gap-3 shrink-0">
          {rainChance > 0 && (
            <div
              className="flex items-center gap-1.5 text-sm text-muted"
              aria-label={`${text.wind} ${windSpeed} ${windUnit}`}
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