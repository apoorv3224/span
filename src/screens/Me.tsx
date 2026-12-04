import { useState, type FormEvent } from 'react'
import { Check, MapPin, MessageCircle, Pencil, ShieldCheck } from 'lucide-react'
import { topics } from '../lib/data'
import { usePage } from '../lib/router'
import { KENJI, setState, useStore, type Card } from '../lib/store'
import { Avatar } from '../components/ui'

export default function Me() {
  const card = useStore((s) => s.card)
  const chosen = useStore((s) => s.prefs.topics)
  const [editing, setEditing] = useState(false)
  usePage(editing ? 'Edit my profile' : 'My profile')

  return (
    <main id="main" className="page">
      <div>
        <span className="eyebrow">Me</span>
        <h1 tabIndex={-1}>{editing ? 'Edit my profile' : 'My profile'}</h1>
      </div>
      {editing ? (
        <EditForm card={card} chosen={chosen} onDone={() => setEditing(false)} />
      ) : (
        <>
          <section className="id-card dark" aria-label="My card, shared when people scan my code">
            <Avatar name={card.name} />
            <div>
              <h2 style={{ fontSize: '1.375rem' }}>{card.name}</h2>
              <p className="meta">{[card.role, card.org].filter(Boolean).join(', ')}</p>
            </div>
            <p className="meta-row" style={{ color: 'var(--on-dark-2)' }}>
              <span>
                <MapPin size={16} aria-hidden="true" /> {card.from}
              </span>
            </p>
            <p style={{ display: 'flex', gap: 8 }}>
              <MessageCircle size={18} aria-hidden="true" style={{ flex: 'none', marginTop: 3 }} />
              <span>
                <span className="meta" style={{ display: 'block', fontSize: '0.8125rem' }}>
                  Ask me about
                </span>
                {card.askMeAbout}
              </span>
            </p>
          </section>
          <p className="meta" style={{ display: 'flex', gap: 8, fontSize: '0.875rem' }}>
            <ShieldCheck size={18} aria-hidden="true" style={{ flex: 'none' }} />
            This card is shared only when someone scans your code. It stays on this phone.
          </p>
          <section className="card">
            <h2>My topics</h2>
            <div className="chips">
              {chosen.map((t) => (
                <span className="chip" key={t}>
                  {topics.find((x) => x.id === t)?.name}
                </span>
              ))}
            </div>
            <p className="meta" style={{ fontSize: '0.875rem' }}>
              Used to suggest sessions in your agenda.
            </p>
          </section>
          <button className="btn btn-dark btn-block" onClick={() => setEditing(true)}>
            <Pencil size={18} aria-hidden="true" /> Edit my profile
          </button>
          <p className="footnote">Span uses demo data. The CHI 2027 programme is not out yet. No account, no tracking, nothing leaves your phone.</p>
        </>
      )}
    </main>
  )
}

function EditForm({ card, chosen, onDone }: { card: Card; chosen: string[]; onDone: () => void }) {
  const [draft, setDraft] = useState<Card>(card)
  const [picked, setPicked] = useState<string[]>(chosen)
  const [error, setError] = useState('')

  const save = (e: FormEvent) => {
    e.preventDefault()
    if (!draft.name.trim()) return setError('Please add your name.')
    if (picked.length < 2 || picked.length > 3) return setError('Pick 2 or 3 topics.')
    setState((s) => ({ ...s, card: { ...draft, name: draft.name.trim() }, prefs: { ...s.prefs, topics: picked }, tasks: s.tasks.includes('profile') ? s.tasks : [...s.tasks, 'profile'] }))
    onDone()
  }
  const set = (k: keyof Card) => (e: { target: { value: string } }) => setDraft({ ...draft, [k]: e.target.value })
  const toggle = (id: string) => setPicked((p) => (p.includes(id) ? p.filter((x) => x !== id) : p.length >= 3 ? p : [...p, id]))

  return (
    <form className="card" onSubmit={save} noValidate style={{ gap: 18 }}>
      <div className="field">
        <label htmlFor="f-name">Name</label>
        <input id="f-name" className="input" value={draft.name} onChange={set('name')} autoComplete="name" required />
      </div>
      <div className="field">
        <label htmlFor="f-role">Position</label>
        <input id="f-role" className="input" value={draft.role} onChange={set('role')} placeholder="PhD student" />
      </div>
      <div className="field">
        <label htmlFor="f-org">Organisation</label>
        <input id="f-org" className="input" value={draft.org ?? ''} onChange={set('org')} placeholder="University or company" autoComplete="organization" />
      </div>
      <div className="field">
        <label htmlFor="f-from">Where I&rsquo;m from</label>
        <input id="f-from" className="input" value={draft.from} onChange={set('from')} placeholder="City, country" />
      </div>
      <div className="field">
        <label htmlFor="f-ask">Ask me about</label>
        <textarea id="f-ask" className="input" value={draft.askMeAbout} onChange={set('askMeAbout')} maxLength={120} />
        <span className="hint">Up to 120 characters.</span>
      </div>
      <fieldset className="field" style={{ border: 0, padding: 0, margin: 0 }}>
        <legend style={{ fontWeight: 600, fontSize: '0.9375rem', marginBottom: 6 }}>My topics: pick 2 or 3</legend>
        <div className="chips" style={{ gap: 8 }}>
          {topics.map((t) => {
            const on = picked.includes(t.id)
            return (
              <span className="filter-wrap" key={t.id}>
                <button type="button" className="filter" aria-pressed={on} onClick={() => toggle(t.id)}>
                  {on && <Check size={14} aria-hidden="true" />}
                  {t.name}
                </button>
              </span>
            )
          })}
        </div>
      </fieldset>
      {error && (
        <p className="warning" role="alert">
          {error}
        </p>
      )}
      <button className="btn btn-dark btn-block" type="submit">
        Save
      </button>
      <div style={{ display: 'flex', justifyContent: 'space-between' }}>
        <button type="button" className="link-btn" onClick={onDone}>
          Cancel
        </button>
        <button type="button" className="link-btn" onClick={() => setDraft(KENJI)}>
          Use Kenji&rsquo;s demo card
        </button>
      </div>
    </form>
  )
}
