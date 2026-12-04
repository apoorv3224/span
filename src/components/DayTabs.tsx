import { useRef, type KeyboardEvent } from 'react'
import { days } from '../lib/data'

/** Day picker using the ARIA tab pattern. Arrow keys, Home and End move between days. */
export function DayTabs({ current, onPick, todayId, panelId }: { current: string; onPick: (id: string) => void; todayId?: string; panelId: string }) {
  const refs = useRef<(HTMLButtonElement | null)[]>([])
  const onKey = (e: KeyboardEvent, i: number) => {
    const dir = e.key === 'ArrowRight' ? 1 : e.key === 'ArrowLeft' ? -1 : 0
    const n = dir ? (i + dir + days.length) % days.length : e.key === 'Home' ? 0 : e.key === 'End' ? days.length - 1 : -1
    if (n < 0) return
    e.preventDefault()
    onPick(days[n].id)
    refs.current[n]?.focus()
  }
  return (
    <div className="tabs" role="tablist" aria-label="Conference days">
      {days.map((d, i) => {
        const sel = d.id === current
        return (
          <button
            key={d.id}
            ref={(el) => {
              refs.current[i] = el
            }}
            role="tab"
            id={`tab-${d.id}`}
            aria-selected={sel}
            aria-controls={panelId}
            tabIndex={sel ? 0 : -1}
            className="tab"
            onClick={() => onPick(d.id)}
            onKeyDown={(e) => onKey(e, i)}
          >
            <strong>Day {i + 1}</strong>
            <span className="tab-sub">
              {Number(d.date.slice(8))}, {d.short}
            </span>
            {d.id === todayId && <span className="today-dot" aria-label="today" />}
          </button>
        )
      })}
    </div>
  )
}
