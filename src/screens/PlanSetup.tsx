import { useEffect, useMemo, useState, type Dispatch, type ReactNode, type SetStateAction } from 'react'
import {
  Accessibility, BrainCircuit, Building2, ChartColumn, Check, Gamepad2, Glasses, GraduationCap, Hand, HeartPulse, Leaf, PersonStanding, Plus, ShieldCheck, Sparkles, Sprout, X,
} from 'lucide-react'
import { days, sessions, topics, type Session } from '../lib/data'
import { go, usePage } from '../lib/router'
import { KENJI, setState, useStore } from '../lib/store'
import { Option, Step, StepperShell, focusTitle } from '../components/Stepper'
import { Avatar } from '../components/ui'

const MAX_TOPICS = 3

/** One line icon per interest, in the same simple style as the rest of the app. */
const TOPIC_ICON: Record<string, ReactNode> = {
  ai: <BrainCircuit size={22} />,
  health: <HeartPulse size={22} />,
  learn: <GraduationCap size={22} />,
  sustain: <Leaf size={22} />,
  privacy: <ShieldCheck size={22} />,
  xr: <Glasses size={22} />,
  access: <Accessibility size={22} />,
  fab: <Hand size={22} />,
  games: <Gamepad2 size={22} />,
  viz: <ChartColumn size={22} />,
  older: <PersonStanding size={22} />,
}

type Pick = { name: string; detail: string; reason: string; kind: 'person' | 'org' }

/** People and organisations worth meeting, from the programme, ranked by the person's interests and profile. */
function suggestionsFor(picked: string[], field: string, ask: string, ownOrg: string): { people: Pick[]; orgs: Pick[] } {
  const words = `${field} ${ask}`.toLowerCase()
  const topicHit = (s: Session) => s.topics.find((t) => picked.includes(t)) ?? s.topics.find((t) => words.includes(topics.find((x) => x.id === t)?.name.split(' ')[0].toLowerCase() ?? '~'))
  const people = new Map<string, Pick & { score: number }>()
  const orgs = new Map<string, Pick & { score: number; talks: number }>()
  for (const s of sessions) {
    const hit = topicHit(s)
    for (const t of s.talks)
      for (const p of t.presenters) {
        if (p.name === KENJI.name || p.name.startsWith('CHI 2027') || p.org.includes('volunteer')) continue
        const topicName = hit ? topics.find((x) => x.id === hit)?.name : undefined
        const sameOrg = ownOrg && p.org === ownOrg
        const score = (hit ? 2 : 0) + (sameOrg ? 1 : 0) + (hit && !sameOrg ? 0.5 : 0)
        if (!score) continue
        const reason = topicName ?? 'Your organisation'
        const prev = people.get(p.name)
        if (!prev || prev.score < score) people.set(p.name, { name: p.name, detail: p.org, reason, kind: 'person', score })
        const o = orgs.get(p.org) ?? { name: p.org, detail: '', reason: '', kind: 'org' as const, score: 0, talks: 0 }
        o.score += score
        if (hit) o.talks += 1
        orgs.set(p.org, o)
      }
  }
  const top = <T extends { score: number; name: string }>(m: Map<string, T>, n: number) => [...m.values()].sort((a, b) => b.score - a.score || a.name.localeCompare(b.name)).slice(0, n)
  return {
    // Mostly people in your interests, with at most 2 from your own organisation.
    people: top(people, 99)
      .filter((p, _i, all) => !(ownOrg && p.detail === ownOrg) || all.filter((x) => x.detail === ownOrg).indexOf(p) < 2)
      .slice(0, 5),
    orgs: [...orgs.values()].sort((a, b) => b.talks - a.talks || a.name.localeCompare(b.name)).slice(0, 4).map((o) => ({ ...o, detail: 'Organisation', reason: o.talks ? `${o.talks} ${o.talks === 1 ? 'talk' : 'talks'} in your interests` : 'Your organisation' })),
  }
}

/** Plan your agenda: interests, newcomer sessions (first-timers only), days, then people to meet. Ends with Span building a draft plan. */
export default function PlanSetup() {
  const prefs = useStore((s) => s.prefs)
  const tasks = useStore((s) => s.tasks)
  // Only ask about newcomer sessions if the profile says this is their first CHI.
  const isFirstTimer = tasks.includes('profile') && prefs.firstChi
  const [step, setStep] = useState(0)
  const [picked, setPicked] = useState<string[]>(prefs.topics.slice(0, MAX_TOPICS))
  const [people, setPeople] = useState<string[]>(prefs.people)
  const [newcomer, setNewcomer] = useState<boolean | null>(null)
  const [here, setHere] = useState<string[]>(prefs.days)
  const [error, setError] = useState('')
  const [building, setBuilding] = useState(false)
  const flow = (isFirstTimer ? ['topics', 'first', 'days', 'people'] : ['topics', 'days', 'people']) as ('topics' | 'first' | 'days' | 'people')[]
  const TOTAL = flow.length
  const id = flow[Math.min(step, TOTAL - 1)]
  usePage(building ? 'Building your agenda' : `Plan your agenda, step ${step + 1} of ${TOTAL}`)

  const next = (skip = false) => {
    setError('')
    if (!skip && id === 'first' && newcomer === null) return setError('Choose yes or no, or tap Skip.')
    if (!skip && id === 'days' && here.length === 0) return setError('Pick at least one day, or tap Skip.')
    if (step < TOTAL - 1) {
      setStep(step + 1)
      focusTitle()
      return
    }
    setState((s) => ({
      ...s,
      prefs: { ...s.prefs, topics: picked, people, newcomerSessions: isFirstTimer && newcomer === true, days: here.length ? here : s.prefs.days },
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
          <div className="pick-stack" role="group" aria-label="Interests">
            {topics
              .filter((t) => !t.hidden)
              .map((t) => {
                const on = picked.includes(t.id)
                const full = !on && picked.length >= MAX_TOPICS
                return (
                  <button
                    key={t.id}
                    className="pick-card"
                    aria-pressed={on}
                    aria-disabled={full}
                    onClick={() => !full && setPicked((p) => (on ? p.filter((x) => x !== t.id) : [...p, t.id]))}
                  >
                    <span className="pick-icon" aria-hidden="true">
                      {TOPIC_ICON[t.id] ?? <Sparkles size={22} />}
                    </span>
                    <span className="pick-label">{t.name}</span>
                    <span className="pick-check" aria-hidden="true">
                      {on && <Check size={14} strokeWidth={3} />}
                    </span>
                  </button>
                )
              })}
          </div>
          <p className="meta" aria-live="polite" style={{ fontSize: '0.875rem' }}>
            {picked.length} of {MAX_TOPICS} picked{picked.length >= MAX_TOPICS ? '. Unpick one to change.' : ''}
          </p>
        </Step>
      )}

      {id === 'first' && (
        <Step title="Add newcomer sessions?" hint="We see you’re coming to CHI for the first time. Choose if you want newcomer sessions in your plan.">
          <p className="meta" style={{ fontSize: '0.875rem' }}>
            A welcome talk, a newcomer meet-up and tips from regulars.
          </p>
          <div className="option-list" role="radiogroup" aria-label="Add newcomer sessions to your plan?">
            <Option on={newcomer === true} onClick={() => setNewcomer(true)} icon={<Sprout size={18} />}>
              Yes, add them
            </Option>
            <Option on={newcomer === false} onClick={() => setNewcomer(false)} icon={<X size={18} />}>
              No, thanks
            </Option>
          </div>
        </Step>
      )}

      {id === 'days' && (
        <Step title="Which days will you be there?" hint="We’ll only plan those days.">
          <div className="pick-stack" role="group" aria-label="Days at CHI">
            {days.map((d, i) => {
              const on = here.includes(d.id)
              return (
                <button key={d.id} className="pick-card" aria-pressed={on} onClick={() => setHere((h) => (on ? h.filter((x) => x !== d.id) : [...h, d.id]))}>
                  <span className="pick-icon pick-day" aria-hidden="true">
                    {i + 1}
                  </span>
                  <span className="pick-label">
                    Day {i + 1}
                    <span className="pick-sub">{d.label}</span>
                  </span>
                  <span className="pick-check" aria-hidden="true">
                    {on && <Check size={14} strokeWidth={3} />}
                  </span>
                </button>
              )
            })}
          </div>
        </Step>
      )}

      {id === 'people' && <PeopleStep picked={picked} people={people} setPeople={setPeople} />}

      {error && (
        <p className="warning" role="alert">
          {error}
        </p>
      )}
    </StepperShell>
  )
}

function PeopleStep({ picked, people, setPeople }: { picked: string[]; people: string[]; setPeople: Dispatch<SetStateAction<string[]>> }) {
  const card = useStore((s) => s.card)
  const [text, setText] = useState('')
  const ideas = useMemo(() => suggestionsFor(picked, card.field ?? '', card.askMeAbout, card.org ?? ''), [picked, card.field, card.askMeAbout, card.org])
  const has = (v: string) => people.some((p) => p.toLowerCase() === v.toLowerCase())
  const toggle = (v: string) => setPeople((list) => (has(v) ? list.filter((p) => p.toLowerCase() !== v.toLowerCase()) : [...list, v]))
  const add = (v: string) => {
    const t = v.trim().slice(0, 60)
    if (t && !has(t)) setPeople((list) => [...list, t])
    setText('')
  }
  const extra = people.filter((p) => !ideas.people.some((i) => i.name === p) && !ideas.orgs.some((i) => i.name === p))
  const row = (i: Pick, n: number) => {
    const on = has(i.name)
    return (
      <button key={i.name} className="pick-card" aria-pressed={on} onClick={() => toggle(i.name)}>
        {i.kind === 'person' ? (
          <Avatar name={i.name} i={n} />
        ) : (
          <span className="pick-icon" aria-hidden="true">
            <Building2 size={22} />
          </span>
        )}
        <span className="pick-label">
          {i.name}
          <span className="pick-sub">{i.kind === 'person' ? `${i.detail} · ${i.reason}` : i.reason}</span>
        </span>
        <span className="pick-check" aria-hidden="true">
          {on ? <Check size={14} strokeWidth={3} /> : <Plus size={14} strokeWidth={2.5} />}
        </span>
      </button>
    )
  }
  return (
    <Step title="People and labs to meet" hint="Suggested from your profile and interests. Their sessions go first in your plan.">
      {ideas.people.length > 0 && (
        <div className="setup-q">
          <p className="setup-label">People</p>
          <div className="pick-stack" role="group" aria-label="Suggested people">
            {ideas.people.map((i, n) => row(i, n))}
          </div>
        </div>
      )}
      {ideas.orgs.length > 0 && (
        <div className="setup-q">
          <p className="setup-label">Organisations</p>
          <div className="pick-stack" role="group" aria-label="Suggested organisations">
            {ideas.orgs.map((i, n) => row(i, n))}
          </div>
        </div>
      )}
      <div className="setup-q">
        <p className="setup-label">Add someone else</p>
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
        {extra.length > 0 && (
          <ul className="chips added-list" aria-label="Added">
            {extra.map((p) => (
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
