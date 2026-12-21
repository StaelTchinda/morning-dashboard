import { useEffect, useMemo, useRef, useState } from 'react'
import { ACTIVITY_CONFIG, ACTIVITY_ICONS, ACTIVITY_LABELS, ACTIVITY_ORDER } from '../config'

function formatTime(seconds: number) {
  const m = Math.floor(seconds / 60)
  const s = seconds % 60
  return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`
}

export default function RoutineTimer() {
  const [currentIndex, setCurrentIndex] = useState(0)
  const [remainingSeconds, setRemainingSeconds] = useState(ACTIVITY_CONFIG[ACTIVITY_ORDER[0]].seconds)
  const [isRunning, setIsRunning] = useState(false)
  const intervalRef = useRef<number | null>(null)

  const currentKey = ACTIVITY_ORDER[currentIndex]
  const currentConfig = ACTIVITY_CONFIG[currentKey]

  const totalDuration = useMemo(
    () => ACTIVITY_ORDER.reduce((sum, key) => sum + ACTIVITY_CONFIG[key].seconds, 0),
    []
  )

  const completedSeconds = useMemo(() => {
    let done = 0
    for (let i = 0; i < currentIndex; i++) done += ACTIVITY_CONFIG[ACTIVITY_ORDER[i]].seconds
    done += Math.max(0, currentConfig.seconds - remainingSeconds)
    return done
  }, [currentIndex, currentConfig.seconds, remainingSeconds])

  const totalRemaining = Math.max(0, totalDuration - completedSeconds)

  useEffect(() => {
    if (!isRunning) return

    intervalRef.current = window.setInterval(() => {
      setRemainingSeconds((prev) => {
        if (prev > 1) return prev - 1

        setCurrentIndex((idx) => {
          const next = idx + 1
          if (next >= ACTIVITY_ORDER.length) {
            setIsRunning(false)
            return idx
          }
          const nextKey = ACTIVITY_ORDER[next]
          setRemainingSeconds(ACTIVITY_CONFIG[nextKey].seconds)
          return next
        })
        return 0
      })
    }, 1000)

    return () => {
      if (intervalRef.current) window.clearInterval(intervalRef.current)
      intervalRef.current = null
    }
  }, [isRunning])

  const toggle = () => setIsRunning((v) => !v)
  const progressPct = ((currentConfig.seconds - remainingSeconds) / currentConfig.seconds) * 100

  return (
    <article className="bg-card rounded-lg border border-default p-6">
      <h3 className="text-sm text-muted font-medium uppercase tracking-widest mb-6 flex items-center gap-2">
        <span aria-hidden="true">⏰</span> Morning Routine
      </h3>

      <div className="flex items-end justify-between gap-4 mb-5">
        <div className="flex items-center gap-4 min-w-0">
          <span className="text-3xl" aria-hidden="true">{ACTIVITY_ICONS[currentKey]}</span>
          <div className="min-w-0">
            <p className="text-xs text-muted uppercase tracking-widest mb-1">Current</p>
            <p className="text-xl font-semibold truncate">{ACTIVITY_LABELS[currentKey]}</p>
          </div>
        </div>

        <div className="flex items-center gap-4 shrink-0">
          <button
            type="button"
            onClick={toggle}
            aria-label={isRunning ? 'Pause' : 'Start'}
            className="inline-flex items-center justify-center h-11 w-11 rounded-full border border-default text-[hsl(var(--foreground))] hover:bg-muted transition-colors shrink-0"
          >
            {isRunning ? (
              <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                <rect x="6" y="5" width="3" height="14" rx="1" />
                <rect x="15" y="5" width="3" height="14" rx="1" />
              </svg>
            ) : (
              <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                <path d="M8 5.5v13l11-6.5L8 5.5z" />
              </svg>
            )}
          </button>
          <div className="text-right">
            <p className="mt-2 text-xs text-muted tabular-nums">{formatTime(totalRemaining)} left</p>
            <p className="text-5xl md:text-6xl font-semibold tabular-nums leading-none">
              {formatTime(remainingSeconds)}
            </p>
          </div>
        </div>
      </div>

      <div className="h-1.5 rounded-full bg-muted overflow-hidden mb-6">
        <div className="h-full bg-primary rounded-full transition-all" style={{ width: `${progressPct}%` }} />
      </div>

      <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
        {ACTIVITY_ORDER.map((key, index) => {
          const isCurrent = index === currentIndex
          const isDone = index < currentIndex
          return (
            <div
              key={key}
              className={[
                'rounded-lg p-3',
                isCurrent ? 'bg-zinc-100 dark:bg-zinc-800' : '',
                isDone ? 'opacity-60' : '',
              ].join(' ')}
            >
              <div className="flex items-center gap-2 mb-1">
                <span aria-hidden="true">{ACTIVITY_ICONS[key]}</span>
                <span className="text-sm font-medium text-zinc-900 dark:text-zinc-100">{ACTIVITY_LABELS[key]}</span>
              </div>
              <div className="text-xs text-zinc-500 dark:text-zinc-400 tabular-nums">
                {formatTime(ACTIVITY_CONFIG[key].seconds)}
              </div>
            </div>
          )
        })}
      </div>
            <div className="mt-5 flex gap-1.5" aria-label="Overall routine progress">
        {ACTIVITY_ORDER.map((key, index) => {
          const widthPct = (1 / ACTIVITY_ORDER.length) * 100
          const isDone = index < currentIndex
          const isCurrent = index === currentIndex
          const fill = isDone ? 100 : isCurrent ? progressPct : 0
          return (
            <div
              key={key}
              className="h-1.5 rounded-full bg-muted overflow-hidden"
              style={{ width: `${widthPct}%` }}
              aria-hidden="true"
            >
              <div className="h-full bg-primary rounded-full transition-all" style={{ width: `${fill}%` }} />
            </div>
          )
        })}
      </div>
    </article>
  )
}
