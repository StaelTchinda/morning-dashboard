import type { TransportRoute } from '../config'

interface TransportProps {
  routes: TransportRoute[]
}

export default function Transport({ routes }: TransportProps) {
  return (
    <div className="bg-white/70 dark:bg-zinc-900/70 rounded-xl border border-zinc-200 dark:border-zinc-800 p-6 shadow-sm">
      <div className="flex items-center mb-4 text-zinc-800 dark:text-zinc-100">
        <span aria-hidden="true">🚊</span>
        <h2 className="text-lg font-semibold ml-2">Departures</h2>
      </div>

      <div className="space-y-4">
        {routes.map((route, index) => (
          <div key={`${route.line}-${index}`} className="flex items-center justify-between gap-4">
            <div className="flex items-center gap-3 min-w-0">
              <span className="text-2xl" aria-hidden="true">{route.icon ?? '🚇'}</span>
              <div className="min-w-0">
                <div className="font-semibold text-zinc-900 dark:text-zinc-100">
                  {route.line} <span className="text-zinc-500 dark:text-zinc-400 font-normal">→ {route.destination}</span>
                </div>
                <div className="text-sm text-zinc-500 dark:text-zinc-400 truncate">{route.station}</div>
              </div>
            </div>
            <div className="text-lg font-semibold text-zinc-900 dark:text-zinc-100 tabular-nums">{route.time}</div>
          </div>
        ))}
      </div>
    </div>
  )
}
