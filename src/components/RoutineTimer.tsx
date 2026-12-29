import { useEffect, useMemo, useRef, useState } from 'react'
import { ACTIVITY_CONFIG, ACTIVITY_ICONS, ACTIVITY_LABELS, ACTIVITY_ORDER } from '../config'

export interface RoutineActivity {
  key: string
  label: string
  icon: string
  seconds: number
}

function formatTime(seconds: number) {
  const m = Math.floor(seconds / 60)
  const s = seconds % 60
  return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`
}

const DEFAULT_ACTIVITIES: RoutineActivity[] = ACTIVITY_ORDER.map((key) => ({
  key,
  label: ACTIVITY_LABELS[key],
  icon: ACTIVITY_ICONS[key],
  seconds: ACTIVITY_CONFIG[key].seconds,
}))

interface RoutineTimerProps {
  activities?: RoutineActivity[]
  title?: string
  icon?: string
}

export default function RoutineTimer({
  activities = DEFAULT_ACTIVITIES,
  title = 'Morning Routine',
  icon = '⏰',
}: RoutineTimerProps) {
  const [currentIndex, setCurrentIndex] = useState(0)
  const [remainingSeconds, setRemainingSeconds] = useState(activities[0]?.seconds ?? 0)
  const [isRunning, setIsRunning] = useState(true)
  const intervalRef = useRef<number | null>(null)

  const safeIndex = Math.min(currentIndex, Math.max(activities.length - 1, 0))
  const current = activities[safeIndex]

  useEffect(() => {
    setCurrentIndex(0)
    setRemainingSeconds(activities[0]?.seconds ?? 0)
    setIsRunning(true)
  }, [activities])

  const totalDuration = useMemo(() => activities.reduce((sum, a) => sum + a.seconds, 0), [activities])

  const completedSeconds = useMemo(() => {
    let done = 0
    for (let i = 0; i < safeIndex; i++) done += activities[i].seconds
    if (current) done += Math.max(0, current.seconds - remainingSeconds)
    return done
  }, [activities, safeIndex, current, remainingSeconds])

  const totalRemaining = Math.max(0, totalDuration - completedSeconds)

  useEffect(() => {
    if (!isRunning || !current) return

    intervalRef.current = window.setInterval(() => {
      setRemainingSeconds((prev) => {
        if (prev > 1) return prev - 1

        setCurrentIndex((idx) => {
          const next = idx + 1
          if (next >= activities.length) {
            setIsRunning(false)
            return idx
          }
          setRemainingSeconds(activities[next].seconds)
          return next
        })
        return 0
      })
    }, 1000)

    return () => {
      if (intervalRef.current) window.clearInterval(intervalRef.current)
      intervalRef.current = null
    }
  }, [isRunning, activities, current])

  if (!current) return null

  const toggle = () => setIsRunning((v) => !v)
  const progressPct = ((current.seconds - remainingSeconds) / current.seconds) * 100

  return (
    <article className="bg-card rounded-lg border border-default p-5">
      <h3 className="text-sm text-muted font-medium uppercase tracking-widest mb-4 flex items-center gap-2">
        <span aria-hidden="true">{icon}</span> {title}
      </h3>

      <div className="flex items-end justify-between gap-4 mb-4">
        <div className="flex items-center gap-4 min-w-0">
          <span className="text-3xl" aria-hidden="true">{current.icon}</span>
          <div className="min-w-0">
            <p className="text-xs text-muted uppercase tracking-widest mb-1">Current</p>
            <p className="text-xl font-semibold truncate">{current.label}</p>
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

      <div className="h-1.5 rounded-full bg-muted overflow-hidden mb-4">
        <div className="h-full bg-primary rounded-full transition-all" style={{ width: `${progressPct}%` }} />
      </div>

      <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
        {activities.map((activity, index) => {
          const isCurrent = index === safeIndex
          const isDone = index < safeIndex
          return (
            <div
              key={`${activity.key}-${index}`}
              className={[
                'rounded-lg p-3',
                isCurrent ? 'bg-zinc-100 dark:bg-zinc-800' : '',
                isDone ? 'opacity-10 dark:opacity-60' : '',
              ].join(' ')}
            >
              <div className="flex items-center gap-2 mb-1">
                <span aria-hidden="true">{activity.icon}</span>
                <span className="text-sm text-zinc-900 dark:text-zinc-300">{activity.label}</span>
              </div>
              <div className="text-xs text-zinc-500 dark:text-zinc-400 tabular-nums">
                {formatTime(activity.seconds)}
              </div>
            </div>
          )
        })}
      </div>
      <div className="mt-6 flex gap-1.5" aria-label="Overall routine progress">
        {activities.map((activity, index) => {
          const widthPct = (1 / activities.length) * 100
          const isDone = index < safeIndex
          const isCurrent = index === safeIndex
          const fill = isDone ? 100 : isCurrent ? progressPct : 0
          return (
            <div
              key={`${activity.key}-bar-${index}`}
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
