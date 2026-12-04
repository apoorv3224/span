import { useCallback, useState } from 'react'
import { Clock } from 'lucide-react'
import { demoTimes, prettyDate, type Now } from '../lib/time'
import { setState, useStore } from '../lib/store'
import { Sheet } from './Sheet'

/** CHI is in May 2027, so the app runs on a demo clock until then. */
export function DemoClock({ now }: { now: Now }) {
  const [open, setOpen] = useState(false)
  const current = useStore((s) => s.demoTime)
  const close = useCallback(() => setOpen(false), [])

  if (!now.demo) return null
  return (
    <>
      <button className="clock-pill-wrap" onClick={() => setOpen(true)} aria-haspopup="dialog">
        <span className="clock-pill">
          <Clock size={14} aria-hidden="true" />
          Demo: {prettyDate(now.date)}, {now.time}
        </span>
      </button>
      {open && (
        <Sheet title="Try a moment of CHI week" onClose={close}>
          <p className="meta">CHI 2027 is in May. Pick a time to see how Span changes.</p>
          <div role="radiogroup" aria-label="Demo time" style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
            {demoTimes.map((t) => (
              <button
                key={t.id}
                role="radio"
                aria-checked={current === t.id}
                className="radio-row"
                onClick={() => {
                  setState((s) => ({ ...s, demoTime: t.id }))
                  close()
                }}
              >
                <span className="dot" aria-hidden="true" />
                <span style={{ flex: 1 }}>
                  <strong style={{ fontWeight: 600 }}>{t.label}</strong>
                  <span className="meta" style={{ display: 'block', fontSize: '0.875rem' }}>
                    {prettyDate(t.date)}, {t.time}
                  </span>
                </span>
              </button>
            ))}
          </div>
        </Sheet>
      )}
    </>
  )
}
