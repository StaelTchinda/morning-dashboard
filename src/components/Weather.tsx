import React from 'react'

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
}

interface WeatherProps {
  config: WeatherConfig
  labels?: {
    temperature?: string
    feelsLike?: string
    rain?: string
    wind?: string
  }
}

export default function Weather({ config, labels }: WeatherProps) {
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
  } = config

  const text = {
    temperature: labels?.temperature ?? 'Temperature',
    feelsLike: labels?.feelsLike ?? 'Feels like',
    rain: labels?.rain ?? 'rain',
    wind: labels?.wind ?? 'Wind',
  }

  return (
    <div className="bg-card rounded-lg border p-6 flex items-center justify-between gap-6 shadow-sm">
      <div className="flex flex-col gap-1.5">
        <p className="text-sm text-muted">{text.temperature}</p>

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
        <div className="text-7xl" aria-label={condition}>
          {icon}
        </div>

      <div className="flex flex-row items-end gap-3 shrink-0">
        {rainChance > 0 && (
          <p className="mt-1 text-sm text-muted">
            {rainIcon} {rainChance}% {text.rain}
          </p>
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