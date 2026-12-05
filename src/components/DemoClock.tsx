import { useCallback, useState } from 'react'
import { Clock } from 'lucide-react'
import { demoTimes, prettyDate, type Now } from '../lib/time'
import { resetAll, setState, useStore } from '../lib/store'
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
          <span className="sr-only">App state: </span>
          {demoTimes.find((t) => t.id === current)?.label ?? 'Day 0'}
        </span>
      </button>
      {open && (
        <Sheet title="App state" onClose={close}>
          <p className="meta">CHI 2027 is in May. Pick a day to see how Span changes.</p>
          <div role="radiogroup" aria-label="App state" style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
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
          <button
            className="link-btn"
            onClick={() => {
              if (window.confirm('Clear everything Span saved on this phone and start with an empty profile?')) {
                resetAll()
                close()
              }
            }}
          >
            Start over with an empty profile
          </button>
        </Sheet>
      )}
    </>
  )
}
