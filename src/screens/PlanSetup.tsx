import { useEffect, useMemo, useState, type Dispatch, type SetStateAction } from 'react'
import { Check, History, Plus, Sparkles, Sprout, X } from 'lucide-react'
import { days, sessions, topics } from '../lib/data'
import { go, usePage } from '../lib/router'
import { KENJI, setState, useStore } from '../lib/store'
import { Option, Step, StepperShell, focusTitle } from '../components/Stepper'

const MAX_TOPICS = 5

/** A few presenters and labs from the programme, offered as quick picks. */
function suggestions(): string[] {
  const names = new Set<string>()
  const orgs = new Set<string>()
  for (const s of sessions)
    for (const t of s.talks)
      for (const p of t.presenters) {
        if (p.name === KENJI.name || p.name.startsWith('CHI 2027')) continue
        if (names.size < 4) names.add(p.name)
        if (orgs.size < 4 && !p.org.includes('volunteer')) orgs.add(p.org)
      }
  return [...names, ...orgs]
}

/** Plan your agenda: interests, people, then newcomer and days. Ends with Span building a draft plan. */
export default function PlanSetup() {
  const prefs = useStore((s) => s.prefs)
  const [step, setStep] = useState(0)
  const [picked, setPicked] = useState<string[]>(prefs.topics)
  const [people, setPeople] = useState<string[]>(prefs.people)
  const [firstChi, setFirstChi] = useState(prefs.firstChi)
  const [newcomer, setNewcomer] = useState(prefs.newcomerSessions)
  const [here, setHere] = useState<string[]>(prefs.days)
  const [error, setError] = useState('')
  const [building, setBuilding] = useState(false)
  const flow = ['topics', 'people', 'first', 'days'] as const
  const TOTAL = flow.length
  const id = flow[Math.min(step, TOTAL - 1)]
  usePage(building ? 'Building your agenda' : `Plan your agenda, step ${step + 1} of ${TOTAL}`)

  const next = (skip = false) => {
    setError('')
    if (!skip && id === 'days' && here.length === 0) return setError('Pick at least one day, or tap Skip.')
    if (step < TOTAL - 1) {
      setStep(step + 1)
      focusTitle()
      return
    }
    setState((s) => ({
      ...s,
      prefs: { ...s.prefs, topics: picked, people, firstChi, newcomerSessions: firstChi && newcomer, days: here.length ? here : s.prefs.days },
      plan: {},
    }))
    setBuilding(true)
  }

  if (building) return <Magic firstDay={days.find((d) => here.includes(d.id))?.id ?? 'mon'} />

  return (
    <StepperShell
      label="Planning steps"
      step={step}
      total={TOTAL}
      onBack={() => (step === 0 ? go('/') : setStep(step - 1))}
      onSkip={() => next(true)}
      onNext={() => next()}
      nextLabel={step === TOTAL - 1 ? 'Build my agenda' : 'Continue'}
    >
      {id === 'topics' && (
        <Step title="What are you interested in?" hint={`Pick up to ${MAX_TOPICS}. We rank sessions by these.`}>
          <div className="chips setup-chips" role="group" aria-label="Interests">
            {topics
              .filter((t) => !t.hidden)
              .map((t) => {
                const on = picked.includes(t.id)
                const full = !on && picked.length >= MAX_TOPICS
                return (
                  <button
                    key={t.id}
                    className="filter"
                    aria-pressed={on}
                    aria-disabled={full}
                    onClick={() => !full && setPicked((p) => (on ? p.filter((x) => x !== t.id) : [...p, t.id]))}
                  >
                    {on && <Check size={14} aria-hidden="true" />}
                    {t.name}
                  </button>
                )
              })}
          </div>
          <p className="meta" aria-live="polite" style={{ fontSize: '0.875rem' }}>
            {picked.length} of {MAX_TOPICS} picked
          </p>
        </Step>
      )}

      {id === 'people' && <PeopleStep people={people} setPeople={setPeople} />}

      {id === 'first' && (
        <Step title="Is this your first CHI?" hint="We can add sessions made for newcomers.">
          <div className="option-list" role="radiogroup" aria-label="Is this your first CHI?">
            <Option on={firstChi} onClick={() => setFirstChi(true)} icon={<Sprout size={18} />}>
              Yes, it&rsquo;s my first time
            </Option>
            <Option on={!firstChi} onClick={() => setFirstChi(false)} icon={<History size={18} />}>
              No, I&rsquo;ve been before
            </Option>
          </div>
          {firstChi && (
            <div className="setup-q setup-sub" role="group" aria-labelledby="nc-q">
              <p className="setup-label" id="nc-q">Add newcomer sessions to your plan?</p>
              <p className="meta">A welcome talk, a newcomer meet-up and tips from regulars.</p>
              <div className="option-list" role="radiogroup" aria-label="Add newcomer sessions to your plan?">
                <Option on={newcomer} onClick={() => setNewcomer(true)} icon={<Check size={18} />}>
                  Yes, add them
                </Option>
                <Option on={!newcomer} onClick={() => setNewcomer(false)} icon={<X size={18} />}>
                  No, thanks
                </Option>
              </div>
            </div>
          )}
        </Step>
      )}

      {id === 'days' && (
        <Step title="Which days will you be there?" hint="We’ll only plan those days.">
          <div className="day-picks" role="group" aria-label="Days at CHI">
            {days.map((d, i) => {
              const on = here.includes(d.id)
              return (
                <button
                  key={d.id}
                  className="day-pick"
                  aria-pressed={on}
                  aria-label={`Day ${i + 1}, ${d.label}`}
                  onClick={() => setHere((h) => (on ? h.filter((x) => x !== d.id) : [...h, d.id]))}
                >
                  <span className="day-pick-n">Day {i + 1}</span>
                  <strong>{Number(d.date.slice(8))}</strong>
                  <span>{d.short}</span>
                  <span className="day-pick-box" aria-hidden="true">
                    {on && <Check size={12} strokeWidth={3} />}
                  </span>
                </button>
              )
            })}
          </div>
        </Step>
      )}

      {error && (
        <p className="warning" role="alert">
          {error}
        </p>
      )}
    </StepperShell>
  )
}

function PeopleStep({ people, setPeople }: { people: string[]; setPeople: Dispatch<SetStateAction<string[]>> }) {
  const [text, setText] = useState('')
  const ideas = useMemo(suggestions, [])
  const add = (v: string) => {
    const t = v.trim().slice(0, 60)
    if (t) setPeople((list) => (list.some((p) => p.toLowerCase() === t.toLowerCase()) ? list : [...list, t]))
    setText('')
  }
  return (
    <Step title="Anyone you want to see?" hint="Add people or labs. Their sessions go first.">
      <form
        className="add-row"
        onSubmit={(e) => {
          e.preventDefault()
          add(text)
        }}
      >
        <label htmlFor="s-person" className="sr-only">
          Person or organisation
        </label>
        <input id="s-person" className="input" value={text} onChange={(e) => setText(e.target.value)} placeholder="A name or a lab" />
        <button className="btn btn-dark add-btn" type="submit" aria-label="Add">
          <Plus size={20} aria-hidden="true" />
        </button>
      </form>
      {people.length > 0 && (
        <ul className="chips added-list" aria-label="Added">
          {people.map((p) => (
            <li key={p}>
              <span className="chip chip-added">
                {p}
                <button className="chip-x" onClick={() => setPeople((l) => l.filter((x) => x !== p))} aria-label={`Remove ${p}`}>
                  <X size={14} aria-hidden="true" />
                </button>
              </span>
            </li>
          ))}
        </ul>
      )}
      <div className="setup-q">
        <p className="setup-label">Suggestions from the programme</p>
        <div className="chips setup-chips">
          {ideas
            .filter((i) => !people.includes(i))
            .map((i) => (
              <button key={i} className="filter" onClick={() => add(i)}>
                <Plus size={14} aria-hidden="true" /> {i}
              </button>
            ))}
        </div>
      </div>
    </Step>
  )
}

const LINES = ['Reading your interests', 'Finding the right sessions', 'Checking rooms and seats', 'Fitting in breaks']

/** Span builds the plan: a short animation over a skeleton agenda, then the real agenda. */
function Magic({ firstDay }: { firstDay: string }) {
  const reduce = typeof window !== 'undefined' && window.matchMedia?.('(prefers-reduced-motion: reduce)').matches
  const [line, setLine] = useState(0)
  useEffect(() => {
    const step = reduce ? 300 : 650
    const t = setInterval(() => setLine((l) => Math.min(l + 1, LINES.length - 1)), step)
    const done = setTimeout(() => {
      setState((s) => ({ ...s, planFresh: true, tasks: s.tasks.includes('plan') ? s.tasks : [...s.tasks, 'plan'] }))
      go(`/agenda/${firstDay}`)
    }, step * LINES.length + 200)
    return () => {
      clearInterval(t)
      clearTimeout(done)
    }
  }, [firstDay, reduce])

  return (
    <main id="main" className="page magic">
      <div className="magic-head">
        <span className="magic-orb" aria-hidden="true">
          <Sparkles size={26} />
        </span>
        <h1 tabIndex={-1}>Span is doing its magic</h1>
        <p className="meta" role="status" aria-live="polite">
          {LINES[line]}…
        </p>
      </div>
      <div className="skel-tabs" aria-hidden="true">
        {days.map((d) => (
          <span key={d.id} className="skel skel-tab" />
        ))}
      </div>
      <ul className="skel-list" aria-hidden="true">
        {[0, 1, 2, 3].map((i) => (
          <li key={i} className="skel-card" style={{ animationDelay: `${i * 120}ms` }}>
            <span className="skel skel-time" />
            <span className="skel skel-line" />
            <span className="skel skel-line short" />
          </li>
        ))}
      </ul>
    </main>
  )
}
