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

        // move to next activity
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

  const start = () => setIsRunning(true)
  const pause = () => setIsRunning(false)
  const reset = () => {
    setIsRunning(false)
    setCurrentIndex(0)
    setRemainingSeconds(ACTIVITY_CONFIG[ACTIVITY_ORDER[0]].seconds)
  }
  const next = () => {
    const nextIndex = Math.min(currentIndex + 1, ACTIVITY_ORDER.length - 1)
    setCurrentIndex(nextIndex)
    setRemainingSeconds(ACTIVITY_CONFIG[ACTIVITY_ORDER[nextIndex]].seconds)
    if (nextIndex === ACTIVITY_ORDER.length - 1 && currentIndex === ACTIVITY_ORDER.length - 1) {
      setIsRunning(false)
    }
  }

  const progressPct = ((currentConfig.seconds - remainingSeconds) / currentConfig.seconds) * 100

  return (
    <div className="bg-white/70 dark:bg-zinc-900/70 rounded-xl border border-zinc-200 dark:border-zinc-800 p-6 shadow-sm">
      <div className="flex items-center justify-between mb-4">
        <div>
          <h2 className="text-xl font-semibold text-zinc-900 dark:text-zinc-100">Morning Routine</h2>
          <p className="text-sm text-zinc-500 dark:text-zinc-400">Stay on track, one block at a time.</p>
        </div>
        <div className="text-sm text-zinc-500 dark:text-zinc-400">
          Total left: <span className="font-semibold tabular-nums text-zinc-800 dark:text-zinc-200">{formatTime(totalRemaining)}</span>
        </div>
      </div>

      <div className="rounded-xl bg-zinc-50 dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 p-6 mb-5">
        <div className="flex items-center gap-3 mb-2">
          <span className="text-3xl" aria-hidden="true">{ACTIVITY_ICONS[currentKey]}</span>
          <div>
            <p className="text-sm uppercase tracking-wide text-zinc-500 dark:text-zinc-400">Current activity</p>
            <p className="text-2xl font-semibold text-zinc-900 dark:text-zinc-100">{ACTIVITY_LABELS[currentKey]}</p>
          </div>
        </div>

        <div className="text-6xl font-bold tabular-nums tracking-tight text-zinc-900 dark:text-zinc-100 my-4">
          {formatTime(remainingSeconds)}
        </div>

        <div className="h-2 bg-zinc-200 dark:bg-zinc-800 rounded-full overflow-hidden">
          <div className="h-full bg-zinc-900 dark:bg-zinc-100 transition-all" style={{ width: `${progressPct}%` }} />
        </div>

        <div className="mt-5 flex flex-wrap gap-3">
          {!isRunning ? (
            <button type="button" onClick={start} className="px-4 py-2 rounded-lg bg-zinc-900 text-white dark:bg-zinc-100 dark:text-zinc-900 font-medium">
              Start
            </button>
          ) : (
            <button type="button" onClick={pause} className="px-4 py-2 rounded-lg bg-zinc-900 text-white dark:bg-zinc-100 dark:text-zinc-900 font-medium">
              Pause
            </button>
          )}
          <button type="button" onClick={next} className="px-4 py-2 rounded-lg border border-zinc-300 dark:border-zinc-700 text-zinc-800 dark:text-zinc-200 font-medium">
            Next
          </button>
          <button type="button" onClick={reset} className="px-4 py-2 rounded-lg border border-zinc-300 dark:border-zinc-700 text-zinc-800 dark:text-zinc-200 font-medium">
            Reset
          </button>
        </div>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
        {ACTIVITY_ORDER.map((key, index) => {
          const isActive = index === currentIndex
          const isDone = index < currentIndex
          return (
            <div
              key={key}
              className={[
                'rounded-lg border p-3',
                isActive ? 'border-zinc-900 dark:border-zinc-100 bg-zinc-100 dark:bg-zinc-800' : 'border-zinc-200 dark:border-zinc-800',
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
    </div>
  )
}
