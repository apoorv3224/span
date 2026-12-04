import { useEffect, useRef, useState } from 'react'
import { Clock } from 'lucide-react'
import { demoTimes, prettyDate, type Now } from '../lib/time'
import { setState, useStore } from '../lib/store'

/** CHI is in May 2027, so the app runs on a demo clock until then. */
export function DemoClock({ now }: { now: Now }) {
  const [open, setOpen] = useState(false)
  const current = useStore((s) => s.demoTime)
  const sheet = useRef<HTMLDivElement>(null)
  const opener = useRef<HTMLButtonElement>(null)

  useEffect(() => {
    if (!open) return
    sheet.current?.querySelector<HTMLElement>('[aria-checked="true"]')?.focus()
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && close()
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [open])

  const close = () => {
    setOpen(false)
    opener.current?.focus()
  }

  if (!now.demo) return null
  return (
    <>
      <button ref={opener} className="clock-pill-wrap" onClick={() => setOpen(true)} aria-haspopup="dialog">
        <span className="clock-pill">
          <Clock size={14} aria-hidden="true" />
          Demo time: {prettyDate(now.date)}, {now.time}
        </span>
      </button>
      {open && (
        <div className="sheet-backdrop" onClick={close}>
          <div ref={sheet} className="sheet" role="dialog" aria-modal="true" aria-labelledby="clock-title" onClick={(e) => e.stopPropagation()}>
            <h2 id="clock-title">Try a moment of CHI week</h2>
            <p className="meta">CHI 2027 is in May. Pick a time to see how Span changes.</p>
            <div role="radiogroup" aria-labelledby="clock-title" style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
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
            <button className="btn btn-soft" onClick={close}>
              Close
            </button>
          </div>
        </div>
      )}
    </>
  )
}
