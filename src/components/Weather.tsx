import React from 'react'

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
    <div className="bg-card rounded-lg border p-6 flex items-center justify-between shadow-sm">
      <div className="flex flex-col">
        <p className="text-sm text-muted mb-1">Temperature</p>
        <p className="text-5xl font-semibold">{temperature}°</p>
        <p className="text-lg mt-2">{condition}</p>
      </div>
      <div className="flex flex-col items-end">
        <div className="text-7xl">{icon}</div>
        {showRainInfo && (
          <div className="mt-4 text-2xl font-semibold">
            🌧️ {rainChance}% rain chance
          </div>
        )}
      </div>
    </div>
  )
}
