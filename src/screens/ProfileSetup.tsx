import { useState, type ChangeEvent } from 'react'
import { Briefcase, Camera, Check, FileText, History, Plus, Sparkles, Sprout, Trash2, UserRound } from 'lucide-react'
import { go, usePage } from '../lib/router'
import { tasksDone } from './HomeBefore'
import { cleanLinkedIn, getState, KENJI, RESUME_KEY, setState, useStore, type Card } from '../lib/store'
import { MyAvatar, shrinkPhoto } from '../components/ui'
import { Field, focusTitle, Option, Step, StepperShell, Success } from '../components/Stepper'

const TOTAL = 6
const MAX_RESUME = 2 * 1024 * 1024
const LANGS = ['English', 'Spanish', 'Mandarin', 'Hindi', 'French', 'German', 'Japanese', 'Korean', 'Portuguese', 'Arabic']
const FIELDS = ['Accessibility', 'UX research', 'Interaction design', 'AI and LLMs', 'Health tech', 'Visualisation', 'Learning sciences', 'Games']

/** Fill your profile: six short steps. Every step can be skipped. Nothing leaves the phone. */
export default function ProfileSetup() {
  const saved = useStore((s) => s.card)
  const prefs = useStore((s) => s.prefs)
  const resume = useStore((s) => s.resume)
  const [step, setStep] = useState(0)
  const [card, setCard] = useState<Card>(saved)
  const [firstChi, setFirstChi] = useState<boolean | null>(saved.name ? prefs.firstChi : null)
  const [error, setError] = useState('')
  const [done, setDone] = useState(false)
  usePage(done ? 'Profile complete' : `Fill your profile, step ${step + 1} of ${TOTAL}`)

  const commit = () =>
    setState((s) => ({
      ...s,
      card: { ...card, name: card.name.trim(), linkedin: cleanLinkedIn(card.linkedin) },
      prefs: { ...s.prefs, firstChi: firstChi ?? s.prefs.firstChi },
    }))

  const next = (skip = false) => {
    setError('')
    if (!skip && step === 0) {
      if (!card.name.trim()) return setError('Add your name, or tap Skip.')
      if (card.linkedin?.trim() && !cleanLinkedIn(card.linkedin)) return setError('That doesn’t look like a LinkedIn link.')
    }
    if (!skip) commit()
    if (step < TOTAL - 1) {
      setStep(step + 1)
      focusTitle()
    } else {
      setState((s) => ({ ...s, tasks: s.tasks.includes('profile') ? s.tasks : [...s.tasks, 'profile'] }))
      setDone(true)
    }
  }
  const set = (k: keyof Card) => (e: ChangeEvent<HTMLInputElement>) => setCard({ ...card, [k]: e.target.value })

  return (
    <>
      <StepperShell
        label="Profile steps"
        step={step}
        total={TOTAL}
        onBack={() => (step === 0 ? go('/') : setStep(step - 1))}
        onSkip={() => next(true)}
        onNext={() => next()}
        nextLabel={step === TOTAL - 1 ? 'Finish' : 'Continue'}
      >
        {step === 0 && (
          <Step title="Tell people who you are" hint="Shown on your card when someone scans your code.">
            <Field id="s-name" label="Name">
              <input id="s-name" className="input" value={card.name} onChange={set('name')} autoComplete="name" placeholder="Your full name" />
            </Field>
            <Field id="s-role" label="Position">
              <input id="s-role" className="input" value={card.role} onChange={set('role')} placeholder="PhD student, UX researcher…" autoComplete="organization-title" />
            </Field>
            <Field id="s-org" label="Organisation">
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
                  setFirstChi(true)
                }}
              >
                <Sparkles size={16} aria-hidden="true" /> Use Kenji&rsquo;s demo profile
              </button>
            )}
          </Step>
        )}

        {step === 1 && (
          <Step title="Add a profile photo" hint="Optional. Helps people spot you at CHI.">
            <PhotoPicker />
          </Step>
        )}

        {step === 2 && (
          <Step title="What’s your field?" hint="Helps people know what to talk to you about.">
            <Field id="s-field" label="Specialisation">
              <input id="s-field" className="input" value={card.field ?? ''} onChange={set('field')} placeholder="Accessible navigation, health tech…" />
            </Field>
            <div className="chips setup-chips" aria-label="Quick picks">
              {FIELDS.map((f) => (
                <button key={f} className="filter" aria-pressed={card.field === f} onClick={() => setCard({ ...card, field: f })}>
                  {f}
                </button>
              ))}
            </div>
          </Step>
        )}

        {step === 3 && <PlaceStep card={card} setCard={setCard} />}

        {step === 4 && (
          <Step title="Is this your first CHI?" hint="We’ll suggest newcomer sessions and meet-ups.">
            <fieldset className="setup-q">
              <legend className="sr-only">Is this your first CHI?</legend>
              <div className="option-list" role="radiogroup">
                <Option on={firstChi === true} onClick={() => setFirstChi(true)} icon={<Sprout size={18} />}>
                  Yes, it&rsquo;s my first time
                </Option>
                <Option on={firstChi === false} onClick={() => setFirstChi(false)} icon={<History size={18} />}>
                  No, I&rsquo;ve been before
                </Option>
              </div>
            </fieldset>
          </Step>
        )}

        {step === 5 && <WorkStep card={card} setCard={setCard} resume={resume} />}

        {error && (
          <p className="warning" role="alert">
            {error}
          </p>
        )}
      </StepperShell>

      {done && (
        <Success title="Yay, your profile is ready!" body="People who scan your code will see it." done={tasksDone(getState())}>
          <button className="btn btn-dark btn-block" onClick={() => go('/')}>
            Back to Home
          </button>
          <a className="btn btn-soft btn-block" href="#/scan/code">
            See my code
          </a>
        </Success>
      )}
    </>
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
    <Step title="Are you open to work?" hint="Recruiters at CHI see a badge on your card.">
      <div className="option-list" role="radiogroup" aria-label="Open to work">
        <Option on={card.openToWork === false} onClick={() => setCard({ ...card, openToWork: false })} icon={<UserRound size={18} />}>
          Not right now
        </Option>
        <Option on={card.openToWork === true} onClick={() => setCard({ ...card, openToWork: true })} icon={<Briefcase size={18} />}>
          Yes, I&rsquo;m open to work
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
            Stays on this phone. Share it from My code.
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


function PhotoPicker() {
  const photo = useStore((s) => s.photo)
  const [note, setNote] = useState('')
  const pick = async (e: ChangeEvent<HTMLInputElement>) => {
    const f = e.target.files?.[0]
    e.target.value = ''
    if (!f) return
    if (!f.type.startsWith('image/')) return setNote('Please pick a photo.')
    try {
      const data = await shrinkPhoto(f)
      setState((s) => ({ ...s, photo: data }))
      setNote('Photo added.')
    } catch {
      setNote('That photo didn’t work. Try another.')
    }
  }
  return (
    <div className="photo-pick">
      <label className="photo-ring">
        <input type="file" accept="image/*" onChange={pick} className="sr-only" />
        <MyAvatar />
        <span className="photo-badge" aria-hidden="true">
          <Camera size={16} />
        </span>
        <span className="sr-only">{photo ? 'Change photo' : 'Add a photo (optional)'}</span>
      </label>
      <div className="photo-text">
        <strong>{photo ? 'Looking good' : 'Tap the circle to pick a photo'}</strong>
        <span className="meta">{photo ? 'Tap it again to change' : 'Stays on your phone'}</span>
        {photo && (
          <button className="link-btn" onClick={() => { setState((s) => ({ ...s, photo: undefined })); setNote('Photo removed.') }}>
            Remove
          </button>
        )}
      </div>
      <p className="sr-only" role="status" aria-live="polite">
        {note}
      </p>
      {note.startsWith('Please') || note.startsWith('That') ? <p className="warning photo-warn" role="alert">{note}</p> : null}
    </div>
  )
}

function PlaceStep({ card, setCard }: { card: Card; setCard: (c: Card) => void }) {
  const [text, setText] = useState('')
  const langs = card.languages ?? []
  const toggle = (l: string) => setCard({ ...card, languages: langs.includes(l) ? langs.filter((x) => x !== l) : [...langs, l].slice(0, 6) })
  const add = () => {
    const t = text.trim().slice(0, 30)
    if (t && !langs.some((l) => l.toLowerCase() === t.toLowerCase())) setCard({ ...card, languages: [...langs, t].slice(0, 6) })
    setText('')
  }
  const extra = langs.filter((l) => !LANGS.includes(l))
  return (
    <Step title="Where are you from, and what do you speak?" hint="Helps people find others from home, or chat in their own language.">
      <Field id="s-from" label="Country">
        <input id="s-from" className="input" value={card.from} onChange={(e) => setCard({ ...card, from: e.target.value.slice(0, 60) })} placeholder="India, South Korea…" autoComplete="country-name" />
      </Field>
      <div className="setup-q" role="group" aria-labelledby="lang-q">
        <p className="setup-label" id="lang-q">Languages you speak</p>
        <div className="chips setup-chips">
          {[...LANGS, ...extra].map((l) => {
            const on = langs.includes(l)
            return (
              <button key={l} className="filter" aria-pressed={on} onClick={() => toggle(l)}>
                {on && <Check size={14} aria-hidden="true" />}
                {l}
              </button>
            )
          })}
        </div>
        <form
          className="add-row"
          onSubmit={(e) => {
            e.preventDefault()
            add()
          }}
        >
          <label htmlFor="s-lang" className="sr-only">
            Another language
          </label>
          <input id="s-lang" className="input" value={text} onChange={(e) => setText(e.target.value)} placeholder="Another language" />
          <button className="btn btn-dark add-btn" type="submit" aria-label="Add language">
            <Plus size={20} aria-hidden="true" />
          </button>
        </form>
        {langs.length > 0 && (
          <p className="meta" aria-live="polite" style={{ fontSize: '0.875rem' }}>
            You speak {langs.join(', ')}
          </p>
        )}
      </div>
    </Step>
  )
}
