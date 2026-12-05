import { useState } from 'react'
import { Check, ChevronLeft } from 'lucide-react'
import { Mascot } from '../components/Mascot'
import { Success } from '../components/Stepper'
import { OFFICIAL_SITE } from '../lib/mine'
import { go, usePage } from '../lib/router'
import { getState, setState, useStore } from '../lib/store'
import { CHECKLIST, External, tasksDone } from './HomeBefore'

/** Checklist for Day 1: what to bring and do before the first morning. Saved on this phone. */
export default function Checklist() {
  usePage('Checklist for Day 1')
  const done = useStore((s) => s.checklist)
  const ready = useStore((s) => s.ready)
  const count = CHECKLIST.filter((c) => done.includes(c.id)).length
  const all = count === CHECKLIST.length
  const [success, setSuccess] = useState(false)
  const toggle = (id: string) =>
    setState((s) => ({ ...s, ready: false, checklist: s.checklist.includes(id) ? s.checklist.filter((x) => x !== id) : [...s.checklist, id] }))

  return (
    <main id="main" className="page">
      <div>
        <a className="back" href="#/">
          <ChevronLeft size={20} aria-hidden="true" /> Home
        </a>
        <h1 tabIndex={-1}>Checklist for Day 1</h1>
        <p className="meta">Mon 10 May. Badges open at 07:30 in Hall A.</p>
      </div>

      <section className="card" aria-label="Things to bring">
        <p aria-live="polite">
          <strong>
            {count} of {CHECKLIST.length} done
          </strong>
        </p>
        <div className="progress" aria-hidden="true">
          <i style={{ width: `${(count / CHECKLIST.length) * 100}%` }} />
        </div>
        <ul className="check-list">
          {CHECKLIST.map((c) => {
            const on = done.includes(c.id)
            return (
              <li key={c.id}>
                <button className="check" aria-pressed={on} onClick={() => toggle(c.id)}>
                  <span className="box" aria-hidden="true">
                    {on && <Check size={16} strokeWidth={3} />}
                  </span>
                  <span className="label">{c.label}</span>
                </button>
              </li>
            )
          })}
        </ul>
      </section>

      {all &&
        (ready ? (
          <div className="all-set" role="status">
            <Mascot pose="cheer" size={64} className="all-set-mascot" />
            <p>
              <strong>You&rsquo;re all set for Day 1</strong>
              <span>See you in Pittsburgh</span>
            </p>
          </div>
        ) : (
          <button
            className="btn btn-dark btn-block"
            onClick={() => {
              setState((s) => ({ ...s, ready: true }))
              setSuccess(true)
            }}
          >
            <Check size={18} aria-hidden="true" /> I&rsquo;m ready
          </button>
        ))}

      {count === 0 && (
        <p className="meta" style={{ fontSize: '0.875rem' }}>
          Tick things off as you pack. Finish the list to count it toward your CHI surprise.
        </p>
      )}

      <External href={OFFICIAL_SITE}>More on the official site</External>

      {success && (
        <Success title="You’re ready for Pittsburgh!" body="See you on Day 1." done={tasksDone(getState())}>
          <button className="btn btn-dark btn-block" onClick={() => go('/')}>
            Back to Home
          </button>
          <button className="btn btn-soft btn-block" onClick={() => setSuccess(false)}>
            Close
          </button>
        </Success>
      )}
    </main>
  )
}
