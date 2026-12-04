import { useMemo, useState, type ChangeEvent, type Dispatch, type ReactNode, type SetStateAction } from 'react'
import { Briefcase, Check, ChevronLeft, History, FileText, Plus, Sparkles, Sprout, Trash2, UserRound, X } from 'lucide-react'
import { sessions, topics } from '../lib/data'
import { go, usePage } from '../lib/router'
import { tasksDone } from './HomeBefore'
import { cleanLinkedIn, getState, KENJI, RESUME_KEY, setState, useStore, type Card } from '../lib/store'

const STEPS = ['About you', 'Your CHI', 'People', 'Work'] as const
const MAX_TOPICS = 5
const MAX_RESUME = 2 * 1024 * 1024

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

/** Fill your profile: four short steps. Every step can be skipped. Nothing leaves the phone. */
export default function ProfileSetup() {
  const saved = useStore((s) => s.card)
  const prefs = useStore((s) => s.prefs)
  const resume = useStore((s) => s.resume)
  const [step, setStep] = useState(0)
  const [card, setCard] = useState<Card>(saved)
  const [picked, setPicked] = useState<string[]>(prefs.topics)
  const [firstChi, setFirstChi] = useState<boolean | null>(saved.name ? prefs.firstChi : null)
  const [people, setPeople] = useState<string[]>(prefs.people)
  const [error, setError] = useState('')
  const [done, setDone] = useState(false)
  usePage(done ? 'Profile complete' : `Fill your profile, step ${step + 1} of ${STEPS.length}`)

  const commit = () =>
    setState((s) => ({
      ...s,
      card: { ...card, name: card.name.trim(), linkedin: cleanLinkedIn(card.linkedin) },
      prefs: { ...s.prefs, topics: picked, people, firstChi: firstChi ?? s.prefs.firstChi },
    }))

  const next = (skip = false) => {
    setError('')
    if (!skip && step === 0) {
      if (!card.name.trim()) return setError('Add your name, or tap Skip.')
      if (card.linkedin?.trim() && !cleanLinkedIn(card.linkedin)) return setError('That doesn’t look like a LinkedIn link.')
    }
    if (!skip) commit()
    if (step < STEPS.length - 1) {
      setStep(step + 1)
      requestAnimationFrame(() => document.querySelector<HTMLElement>('main h1')?.focus())
    } else {
      setState((s) => ({ ...s, tasks: s.tasks.includes('profile') ? s.tasks : [...s.tasks, 'profile'] }))
      setDone(true)
    }
  }
  const back = () => (step === 0 ? go('/') : setStep(step - 1))
  const set = (k: keyof Card) => (e: ChangeEvent<HTMLInputElement>) => setCard({ ...card, [k]: e.target.value })

  return (
    <main id="main" className="setup">
      <header className="setup-top">
        <button className="icon-btn setup-back" onClick={back} aria-label={step === 0 ? 'Close' : 'Back'}>
          {step === 0 ? <X size={20} aria-hidden="true" /> : <ChevronLeft size={22} aria-hidden="true" />}
        </button>
        <div className="setup-progress" role="progressbar" aria-label="Profile steps" aria-valuemin={1} aria-valuemax={STEPS.length} aria-valuenow={step + 1}>
          <i style={{ width: `${((step + 1) / STEPS.length) * 100}%` }} />
        </div>
        <span className="setup-count" aria-hidden="true">
          {step + 1}/{STEPS.length}
        </span>
        <button className="link-btn setup-skip" onClick={() => next(true)}>
          Skip
        </button>
      </header>

      <div className="setup-body">
        {step === 0 && (
          <Step title="Tell people who you are" hint="This goes on your card when someone scans your code.">
            <Field id="s-name" label="Your name">
              <input id="s-name" className="input" value={card.name} onChange={set('name')} autoComplete="name" placeholder="Your full name" />
            </Field>
            <Field id="s-role" label="What you do">
              <input id="s-role" className="input" value={card.role} onChange={set('role')} placeholder="PhD student, UX researcher…" autoComplete="organization-title" />
            </Field>
            <Field id="s-org" label="Where you work or study">
              <input id="s-org" className="input" value={card.org ?? ''} onChange={set('org')} placeholder="University or company" autoComplete="organization" />
            </Field>
            <Field id="s-in" label="LinkedIn" optional>
              <input id="s-in" className="input" value={card.linkedin ?? ''} onChange={set('linkedin')} placeholder="linkedin.com/in/your-name" inputMode="url" autoCapitalize="off" />
            </Field>
            {!card.name && (
              <button
                className="link-btn"
                onClick={() => {
                  setCard(KENJI)
                  setPicked(['access', 'ai', 'health'])
                  setFirstChi(true)
                }}
              >
                <Sparkles size={16} aria-hidden="true" /> Use Kenji&rsquo;s demo profile
              </button>
            )}
          </Step>
        )}

        {step === 1 && (
          <Step title="Your CHI" hint="We use this to plan your agenda.">
            <fieldset className="setup-q">
              <legend>Is this your first CHI?</legend>
              <div className="option-list" role="radiogroup">
                <Option on={firstChi === true} onClick={() => setFirstChi(true)} icon={<Sprout size={18} />}>
                  Yes, it&rsquo;s my first time
                </Option>
                <Option on={firstChi === false} onClick={() => setFirstChi(false)} icon={<History size={18} />}>
                  No, I&rsquo;ve been before
                </Option>
              </div>
            </fieldset>
            <fieldset className="setup-q">
              <legend>
                What are you into? <span className="meta">Pick up to {MAX_TOPICS}</span>
              </legend>
              <div className="chips setup-chips">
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
                        onClick={() => !full && setPicked(on ? picked.filter((x) => x !== t.id) : [...picked, t.id])}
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
            </fieldset>
          </Step>
        )}

        {step === 2 && <PeopleStep people={people} setPeople={setPeople} />}

        {step === 3 && <WorkStep card={card} setCard={setCard} resume={resume} />}

        {error && (
          <p className="warning" role="alert">
            {error}
          </p>
        )}
      </div>

      <footer className="setup-foot">
        <button className="btn btn-dark btn-block" onClick={() => next()}>
          {step === STEPS.length - 1 ? 'Finish' : 'Continue'}
        </button>
        <p className="meta">Change this anytime in your profile. It stays on this phone.</p>
      </footer>

      {done && <Success />}
    </main>
  )
}

function Step({ title, hint, children }: { title: string; hint: string; children: ReactNode }) {
  return (
    <>
      <div className="setup-head">
        <h1 tabIndex={-1}>{title}</h1>
        <p className="meta">{hint}</p>
      </div>
      {children}
    </>
  )
}

function Field({ id, label, optional, children }: { id: string; label: string; optional?: boolean; children: ReactNode }) {
  return (
    <div className="field">
      <label htmlFor={id}>
        {label} {optional && <span className="meta">(optional)</span>}
      </label>
      {children}
    </div>
  )
}

function Option({ on, onClick, icon, children }: { on: boolean; onClick: () => void; icon: ReactNode; children: ReactNode }) {
  return (
    <button className="option-row" role="radio" aria-checked={on} onClick={onClick}>
      <span className="option-icon" aria-hidden="true">
        {icon}
      </span>
      <span style={{ flex: 1 }}>{children}</span>
      <span className="option-dot" aria-hidden="true">
        {on && <Check size={14} strokeWidth={3} />}
      </span>
    </button>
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
    <Step title="Anyone you want to see?" hint="Add people or labs. We’ll flag their sessions in your agenda.">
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
                <button className="chip-x" onClick={() => setPeople(people.filter((x) => x !== p))} aria-label={`Remove ${p}`}>
                  <X size={14} aria-hidden="true" />
                </button>
              </span>
            </li>
          ))}
        </ul>
      )}
      <div className="setup-q">
        <p className="setup-label">Presenting at CHI 2027 (demo)</p>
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

function WorkStep({ card, setCard, resume }: { card: Card; setCard: (c: Card) => void; resume?: { name: string; size: number } }) {
  const [note, setNote] = useState('')
  const pick = (e: ChangeEvent<HTMLInputElement>) => {
    const f = e.target.files?.[0]
    e.target.value = ''
    if (!f) return
    if (f.type !== 'application/pdf') return setNote('Please pick a PDF.')
    if (f.size > MAX_RESUME) return setNote('Please pick a PDF under 2 MB.')
    const r = new FileReader()
    r.onload = () => {
      try {
        localStorage.setItem(RESUME_KEY, String(r.result))
        setState((s) => ({ ...s, resume: { name: f.name, size: f.size } }))
        setNote(`${f.name} added.`)
      } catch {
        setNote('Your phone’s storage for Span is full. Try a smaller PDF.')
      }
    }
    r.readAsDataURL(f)
  }
  const remove = () => {
    localStorage.removeItem(RESUME_KEY)
    setState((s) => ({ ...s, resume: undefined }))
    setNote('Resume removed.')
  }
  return (
    <Step title="Open to work?" hint="Recruiters come to CHI. Let them know.">
      <div className="option-list" role="radiogroup" aria-label="Open to work">
        <Option on={card.openToWork === true} onClick={() => setCard({ ...card, openToWork: true })} icon={<Briefcase size={18} />}>
          Yes, I&rsquo;m open to work
        </Option>
        <Option on={card.openToWork === false} onClick={() => setCard({ ...card, openToWork: false })} icon={<UserRound size={18} />}>
          Not right now
        </Option>
      </div>
      {card.openToWork && (
        <div className="setup-q">
          <p className="setup-label">Add your resume</p>
          {resume ? (
            <div className="file-row">
              <FileText size={20} aria-hidden="true" />
              <span style={{ flex: 1, minWidth: 0 }}>
                <strong className="file-name">{resume.name}</strong>
                <span className="meta" style={{ display: 'block', fontSize: '0.8125rem' }}>
                  {Math.max(1, Math.round(resume.size / 1024))} KB, on this phone
                </span>
              </span>
              <button className="icon-btn" onClick={remove} aria-label={`Remove ${resume.name}`}>
                <Trash2 size={18} aria-hidden="true" />
              </button>
            </div>
          ) : (
            <label className="upload">
              <input type="file" accept="application/pdf" onChange={pick} className="sr-only" />
              <FileText size={22} aria-hidden="true" />
              <span>
                <strong>Choose a PDF</strong>
                <span className="meta" style={{ display: 'block', fontSize: '0.8125rem' }}>
                  Up to 2 MB
                </span>
              </span>
            </label>
          )}
          <p className="meta" style={{ fontSize: '0.875rem' }}>
            You get an Open to work badge on your card. People who scan your code see it and your LinkedIn. Your resume stays on this phone, and you can share it from My code.
          </p>
          <p className="sr-only" role="status" aria-live="polite">
            {note}
          </p>
          {note && !note.endsWith('added.') && !note.endsWith('removed.') && (
            <p className="warning" role="alert">
              {note}
            </p>
          )}
        </div>
      )}
    </Step>
  )
}

function Success() {
  const tasks = tasksDone(getState())
  return (
    <div className="sheet-backdrop center" role="presentation">
      <div className="success" role="dialog" aria-modal="true" aria-labelledby="success-title">
        <span className="success-badge" aria-hidden="true">
          <Check size={34} strokeWidth={3} />
        </span>
        <h2 id="success-title" tabIndex={-1} ref={(el) => el?.focus()}>
          Your profile is ready
        </h2>
        <p className="meta">
          That&rsquo;s {Math.min(tasks, 4)} of 4 done toward your surprise at CHI.
        </p>
        <div className="success-actions">
          <button className="btn btn-dark btn-block" onClick={() => go('/')}>
            Back to Home
          </button>
          <a className="btn btn-soft btn-block" href="#/scan/code">
            See my code
          </a>
        </div>
      </div>
    </div>
  )
}
