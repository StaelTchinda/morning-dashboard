import { useEffect, useMemo, useState } from 'react'
import { SHUTDOWN_CHECKLIST_ITEMS } from '../config'

const STORAGE_KEY = 'evening-dashboard-shutdown'

interface ChecklistState {
  date: string
  checked: Record<string, boolean>
  note: string
}

function todayKey() {
  const d = new Date()
  const y = d.getFullYear()
  const m = String(d.getMonth() + 1).padStart(2, '0')
  const day = String(d.getDate()).padStart(2, '0')
  return `${y}-${m}-${day}`
}

function loadState(items: readonly string[]): ChecklistState {
  const date = todayKey()
  const base: ChecklistState = { date, checked: {}, note: '' }
  for (const item of items) base.checked[item] = false
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY)
    if (!raw) return base
    const parsed = JSON.parse(raw) as Partial<ChecklistState>
    if (parsed.date !== date) return base
    return {
      date,
      checked: { ...base.checked, ...(parsed.checked ?? {}) },
      note: typeof parsed.note === 'string' ? parsed.note : '',
    }
  } catch {
    return base
  }
}

function saveState(state: ChecklistState) {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state))
  } catch {
    // ignore storage errors
  }
}

export default function ShutdownChecklist() {
  const items = SHUTDOWN_CHECKLIST_ITEMS
  const [state, setState] = useState<ChecklistState>(() => loadState(items))

  useEffect(() => {
    saveState(state)
  }, [state])

  const doneCount = useMemo(() => items.filter((i) => state.checked[i]).length, [items, state.checked])
  const allDone = doneCount === items.length

  const toggle = (item: string) => {
    setState((prev) => ({
      ...prev,
      checked: { ...prev.checked, [item]: !prev.checked[item] },
    }))
  }

  return (
    <article className="bg-card rounded-lg border border-default p-5">
      <div className="flex items-baseline justify-between gap-4 mb-3">
        <h3 className="text-sm text-muted font-medium uppercase tracking-widest flex items-center gap-2">
          <span aria-hidden="true">✅</span> Shutdown checklist
        </h3>
        <span className="text-xs text-dimmed tabular-nums">{doneCount}/{items.length}</span>
      </div>

      <ul className="space-y-2.5">
        {items.map((item) => {
          const checked = !!state.checked[item]
          return (
            <li key={item}>
              <label className="flex items-center gap-3 cursor-pointer group">
                <input
                  type="checkbox"
                  checked={checked}
                  onChange={() => toggle(item)}
                  className="h-4 w-4 rounded border-default accent-[hsl(var(--primary))]"
                />
                <span className={[
                  'text-sm transition-colors',
                  checked ? 'text-dimmed line-through' : 'text-[hsl(var(--foreground))]',
                ].join(' ')}>
                  {item}
                </span>
              </label>
            </li>
          )
        })}
      </ul>

      <div className="mt-4 pt-3 border-t border-default">
        <label htmlFor="park-note" className="block text-[11px] text-muted uppercase tracking-widest mb-1.5">
          Park for tomorrow
        </label>
        <input
          id="park-note"
          type="text"
          value={state.note}
          onChange={(e) => setState((prev) => ({ ...prev, note: e.target.value }))}
          placeholder="One thing to pick up tomorrow..."
          className="w-full rounded-md border border-default bg-card px-3 py-2 text-sm placeholder:text-dimmed"
        />
        {allDone && <p className="mt-2 text-sm text-muted">Shutdown complete. Nothing else needs to happen tonight.</p>}
      </div>
    </article>
  )
}
