import { useEffect, useMemo, useState } from 'react'

interface BedtimeCardProps {
  bedtime: string // HH:MM
  winddown: string // HH:MM
  isWindDown: boolean
  onToggleWindDown: () => void
}

function parseHHMM(value: string): { h: number; m: number } {
  const [h, m] = value.split(':').map(Number)
  return { h: h || 0, m: m || 0 }
}

function minutesSinceMidnight(d: Date) {
  return d.getHours() * 60 + d.getMinutes() + d.getSeconds() / 60
}

function formatCountdown(totalMinutes: number) {
  const clamped = Math.max(0, Math.round(totalMinutes))
  const h = Math.floor(clamped / 60)
  const m = clamped % 60
  if (h <= 0) return `${m} min`
  return `${h} hr ${m} min`
}

function formatClockTarget(value: string) {
  const { h, m } = parseHHMM(value)
  const d = new Date()
  d.setHours(h, m, 0, 0)
  return d.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', hour12: false })
}

export default function BedtimeCard({ bedtime, winddown, isWindDown, onToggleWindDown }: BedtimeCardProps) {
  const [now, setNow] = useState(() => new Date())

  useEffect(() => {
    const id = window.setInterval(() => setNow(new Date()), 1000)
    return () => window.clearInterval(id)
  }, [])

  const calc = useMemo(() => {
    const nowMin = minutesSinceMidnight(now)
    const bed = parseHHMM(bedtime)
    const wd = parseHHMM(winddown)
    let bedMin = bed.h * 60 + bed.m
    let wdMin = wd.h * 60 + wd.m
    // Handle crossing midnight: if bedtime is earlier than winddown, treat bedtime as next day.
    if (bedMin <= wdMin) bedMin += 24 * 60
    // If we're past midnight but before bedtime (early morning), adjust reference.
    let adjustedNow = nowMin
    if (nowMin < wdMin - 720) {
      // likely after midnight, before bed
      adjustedNow = nowMin + 24 * 60
    }
    const totalWindow = Math.max(1, bedMin - wdMin)
    const untilBed = bedMin - adjustedNow
    const untilWindDown = wdMin - adjustedNow
    const progress = Math.min(1, Math.max(0, (adjustedNow - wdMin) / totalWindow))
    return { untilBed, untilWindDown, progress, totalWindow }
  }, [now, bedtime, winddown])

  const bedtimePassed = calc.untilBed <= 0
  const windDownDue = calc.untilWindDown <= 0

  return (
    <article className="bg-card rounded-lg border border-default p-5 shadow-sm">
      <div className="flex items-start justify-between gap-4 mb-3">
        <div className="flex flex-wrap items-baseline gap-x-4 gap-y-1">
          <p className="text-sm text-muted uppercase tracking-widest font-medium flex items-center gap-2">
            <span aria-hidden="true">🌙</span> Wind-down
          </p>
          <p className="text-sm text-muted">
            Bedtime <span className="font-semibold text-[hsl(var(--foreground))]">{formatClockTarget(bedtime)}</span>
            <span className="mx-2 text-dimmed">•</span>
            Wind-down <span className="font-semibold text-[hsl(var(--foreground))]">{formatClockTarget(winddown)}</span>
          </p>
        </div>
        <button
          type="button"
          onClick={onToggleWindDown}
          className={[
            'inline-flex items-center justify-center h-9 px-4 text-sm font-medium rounded-md border transition-colors shrink-0',
            isWindDown
              ? 'bg-primary text-primary-foreground border-transparent'
              : 'border-default text-[hsl(var(--foreground))] hover:bg-[hsl(var(--muted))]',
          ].join(' ')}
          aria-pressed={isWindDown}
        >
          {isWindDown ? 'Wind-down on' : 'Start wind-down'}
        </button>
      </div>

      <div className="flex items-end justify-between gap-4 mb-3">
        <div className="flex items-baseline gap-3">
          <p className="text-xs text-muted uppercase tracking-widest">
            {bedtimePassed ? 'Past bedtime' : 'Until bed'}
          </p>
          <p className="text-3xl md:text-4xl font-semibold tabular-nums tracking-tight">
            {bedtimePassed ? 'Time to sleep' : formatCountdown(calc.untilBed)}
          </p>
        </div>
        <div className="text-right">
          {!windDownDue && !bedtimePassed && (
            <p className="text-sm text-muted">
              Wind-down in <span className="font-medium text-[hsl(var(--foreground))]">{formatCountdown(calc.untilWindDown)}</span>
            </p>
          )}
          {windDownDue && !bedtimePassed && (
            <p className="text-sm text-muted">{isWindDown ? 'You’re in wind-down mode.' : 'Wind-down window is open.'}</p>
          )}
          {bedtimePassed && <p className="text-sm text-muted">Wrap up gently — tomorrow-you will thank you.</p>}
        </div>
      </div>

      <div className="h-2 rounded-full bg-[hsl(var(--muted))] overflow-hidden" aria-hidden="true">
        <div className="h-full bg-primary transition-all duration-500" style={{ width: `${Math.round(calc.progress * 100)}%` }} />
      </div>
      <div className="mt-1.5 flex justify-between text-[11px] text-dimmed">
        <span>{formatClockTarget(winddown)} wind-down</span>
        <span>{formatClockTarget(bedtime)} bed</span>
      </div>
    </article>
  )
}
