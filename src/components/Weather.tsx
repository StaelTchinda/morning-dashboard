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
    <div className="bg-white/70 dark:bg-zinc-900/70 rounded-xl border border-zinc-200 dark:border-zinc-800 p-6 shadow-sm">
      <div className="flex items-center mb-4 text-zinc-800 dark:text-zinc-100">
        <span aria-hidden="true">🌤️</span>
        <h2 className="text-lg font-semibold ml-2">Weather</h2>
      </div>
      <div className="flex items-center justify-between gap-4">
        <div>
          <p className="text-5xl font-semibold text-zinc-900 dark:text-zinc-100">{temperature}°</p>
          <p className="text-lg mt-2 text-zinc-700 dark:text-zinc-300">{condition}</p>
          {showRainInfo && (
            <p className="mt-2 text-sm text-zinc-500 dark:text-zinc-400">🌧️ {rainChance}% rain chance</p>
          )}
        </div>
        <div className="text-7xl" aria-hidden="true">{icon}</div>
      </div>
    </div>
  )
}
