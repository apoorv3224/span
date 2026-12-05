import { useEffect, useMemo, useState, type Dispatch, type ReactNode, type SetStateAction } from 'react'
import {
  Accessibility, BrainCircuit, Building2, ChartColumn, Check, Gamepad2, Glasses, GraduationCap, Hand, HeartPulse, Leaf, PersonStanding, Plus, Search, ShieldCheck, Sparkles, Sprout, X,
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
      .slice(0, 6),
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

/** Everyone presenting, and every organisation, for the manual search. */
function directory() {
  const people = new Map<string, string>()
  const orgs = new Set<string>()
  for (const s of sessions)
    for (const t of s.talks)
      for (const p of t.presenters) {
        if (p.name === KENJI.name || p.name.startsWith('CHI 2027') || p.org.includes('volunteer')) continue
        people.set(p.name, p.org)
        orgs.add(p.org)
      }
  return {
    people: [...people.entries()].map(([name, org]) => ({ name, org })).sort((a, b) => a.name.localeCompare(b.name)),
    orgs: [...orgs].sort((a, b) => a.localeCompare(b)),
  }
}

function PeopleStep({ picked, people, setPeople }: { picked: string[]; people: string[]; setPeople: Dispatch<SetStateAction<string[]>> }) {
  const card = useStore((s) => s.card)
  const [tab, setTab] = useState<'suggested' | 'search'>('suggested')
  const ideas = useMemo(() => suggestionsFor(picked, card.field ?? '', card.askMeAbout, card.org ?? ''), [picked, card.field, card.askMeAbout, card.org])
  const dir = useMemo(directory, [])
  const has = (v: string) => people.some((p) => p.toLowerCase() === v.toLowerCase())
  const add = (v: string) => {
    const t = v.trim().slice(0, 60)
    if (t && !has(t)) setPeople((list) => [...list, t])
  }
  const remove = (v: string) => setPeople((list) => list.filter((p) => p.toLowerCase() !== v.toLowerCase()))
  const toggle = (v: string) => (has(v) ? remove(v) : add(v))

  const tile = (i: Pick, n: number) => {
    const on = has(i.name)
    return (
      <button key={i.name} className="mini-pick" aria-pressed={on} onClick={() => toggle(i.name)}>
        <span className="mini-pick-top">
          {i.kind === 'person' ? (
            <Avatar name={i.name} i={n} />
          ) : (
            <span className="pick-icon" aria-hidden="true">
              <Building2 size={20} />
            </span>
          )}
          <span className="pick-check" aria-hidden="true">
            {on ? <Check size={14} strokeWidth={3} /> : <Plus size={14} strokeWidth={2.5} />}
          </span>
        </span>
        <strong>{i.name}</strong>
        <span className="pick-sub">{i.kind === 'person' ? i.detail : i.reason}</span>
        {i.kind === 'person' && <span className="pick-sub">{i.reason}</span>}
      </button>
    )
  }

  return (
    <Step title="People and labs to meet" hint="Their sessions go first in your plan.">
      <div className="setup-q" aria-live="polite">
        <p className="setup-label">Selected{people.length ? ` (${people.length})` : ''}</p>
        {people.length ? (
          <ul className="chips added-list" aria-label="Selected">
            {people.map((p) => (
              <li key={p}>
                <span className="chip chip-added">
                  {p}
                  <button className="chip-x" onClick={() => remove(p)} aria-label={`Remove ${p}`}>
                    <X size={14} aria-hidden="true" />
                  </button>
                </span>
              </li>
            ))}
          </ul>
        ) : (
          <p className="meta" style={{ fontSize: '0.875rem' }}>
            Nobody yet. Pick from the suggestions or search.
          </p>
        )}
      </div>

      <div className="seg" role="group" aria-label="How to find people">
        <button type="button" aria-pressed={tab === 'suggested'} onClick={() => setTab('suggested')}>
          Suggested
        </button>
        <button type="button" aria-pressed={tab === 'search'} onClick={() => setTab('search')}>
          Search
        </button>
      </div>

      {tab === 'suggested' ? (
        <>
          <p className="meta" style={{ fontSize: '0.875rem' }}>
            Based on your profile and interests.
          </p>
          {ideas.people.length > 0 && (
            <div className="setup-q">
              <p className="setup-label">People</p>
              <div className="mini-pick-grid" role="group" aria-label="Suggested people">
                {ideas.people.slice(0, 6).map((i, n) => tile(i, n))}
              </div>
            </div>
          )}
          {ideas.orgs.length > 0 && (
            <div className="setup-q">
              <p className="setup-label">Organisations</p>
              <div className="mini-pick-grid" role="group" aria-label="Suggested organisations">
                {ideas.orgs.map((i, n) => tile(i, n))}
              </div>
            </div>
          )}
        </>
      ) : (
        <>
          <SearchPicker
            id="find-person"
            label="Person"
            placeholder="Search people presenting"
            options={dir.people.map((p) => ({ value: p.name, sub: p.org }))}
            has={has}
            onPick={add}
          />
          <SearchPicker id="find-org" label="Organisation" placeholder="Search organisations" options={dir.orgs.map((o) => ({ value: o }))} has={has} onPick={add} />
        </>
      )}
    </Step>
  )
}

/** A search box with a dropdown of matches. Picking one adds it to Selected. */
function SearchPicker({
  id,
  label,
  placeholder,
  options,
  has,
  onPick,
}: {
  id: string
  label: string
  placeholder: string
  options: { value: string; sub?: string }[]
  has: (v: string) => boolean
  onPick: (v: string) => void
}) {
  const [q, setQ] = useState('')
  const words = q.trim().toLowerCase()
  const matches = words ? options.filter((o) => `${o.value} ${o.sub ?? ''}`.toLowerCase().includes(words)).slice(0, 6) : []
  const exact = options.some((o) => o.value.toLowerCase() === words)
  const open = words.length > 0
  const pick = (v: string) => {
    onPick(v)
    setQ('')
    document.getElementById(id)?.focus()
  }
  return (
    <div className="field search-picker">
      <label htmlFor={id} className="setup-label">
        {label}
      </label>
      <div className="search-box">
        <Search size={18} aria-hidden="true" />
        <input
          id={id}
          className="input"
          type="search"
          role="combobox"
          aria-expanded={open}
          aria-controls={`${id}-list`}
          aria-autocomplete="list"
          autoComplete="off"
          value={q}
          onChange={(e) => setQ(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === 'Enter' && matches[0]) {
              e.preventDefault()
              if (!has(matches[0].value)) pick(matches[0].value)
            }
            if (e.key === 'Escape') setQ('')
          }}
          placeholder={placeholder}
        />
      </div>
      {open && (
        <ul id={`${id}-list`} className="search-results" role="listbox" aria-label={`${label} matches`}>
          {matches.map((o) => {
            const on = has(o.value)
            return (
              <li key={o.value} role="option" aria-selected={on}>
                <button type="button" className="search-hit" onClick={() => pick(o.value)} disabled={on}>
                  <strong>{o.value}</strong>
                  {o.sub && <span className="meta">{o.sub}</span>}
                  {on && <span className="meta">Already selected</span>}
                </button>
              </li>
            )
          })}
          {!exact && (
            <li role="option" aria-selected={false}>
              <button type="button" className="search-hit" onClick={() => pick(q)}>
                <strong>Add &ldquo;{q.trim().slice(0, 60)}&rdquo;</strong>
                <span className="meta">Not in the programme yet</span>
              </button>
            </li>
          )}
        </ul>
      )}
    </div>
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
