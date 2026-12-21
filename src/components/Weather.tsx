interface WeatherProps {
  config: {
    temperature: number
    condition: string
    icon: string
    rainChance: number
  }
}

export default function Weather({ config }: WeatherProps) {
  const { temperature, condition, icon, rainChance } = config
  const showRainInfo = rainChance > 0

  return (
    <div className="bg-card rounded-lg border border-default p-6 shadow-sm">
      <div className="flex items-center justify-between gap-4">
        <div className="flex flex-col">
          <p className="text-sm text-muted mb-1">Temperature</p>
          <p className="text-5xl font-semibold">{temperature}°</p>
          <p className="text-lg mt-2">{condition}</p>
          {showRainInfo && (
            <p className="mt-2 text-sm text-muted">🌧️ {rainChance}% rain chance</p>
          )}
        </div>
        <div className="text-7xl" aria-hidden="true">{icon}</div>
      </div>
      <p className="mt-4 text-xs text-muted">
        Weather data by{' '}
        <a
          href="https://open-meteo.com/"
          target="_blank"
          rel="noreferrer"
          className="underline underline-offset-2 hover:text-[hsl(var(--foreground))]"
        >
          Open-Meteo
        </a>
      </p>
    </div>
  )
}
