import { ExternalLink, FileText, Pencil, ShieldCheck, Sprout, UserRoundPen } from 'lucide-react'
import { topicName } from '../lib/data'
import { usePage } from '../lib/router'
import { useStore } from '../lib/store'
import { Avatar, OpenToWork } from '../components/ui'

export default function Me() {
  usePage('My profile')
  const card = useStore((s) => s.card)
  const prefs = useStore((s) => s.prefs)
  const resume = useStore((s) => s.resume)
  const filled = useStore((s) => s.tasks.includes('profile'))

  if (!card.name && !filled)
    return (
      <main id="main" className="page">
        <div>
          <span className="eyebrow">Me</span>
          <h1 tabIndex={-1}>My profile</h1>
        </div>
        <div className="card empty">
          <span className="tile-icon" aria-hidden="true">
            <UserRoundPen size={22} />
          </span>
          <p>
            <strong>Your profile is empty</strong>
          </p>
          <p className="meta">Add your name, work and interests. It takes about a minute, and it counts toward your CHI surprise.</p>
          <a className="btn btn-dark" href="#/setup">
            Fill your profile
          </a>
        </div>
        <p className="footnote">No account, no tracking. Everything stays on this phone.</p>
      </main>
    )

  return (
    <main id="main" className="page">
      <div>
        <span className="eyebrow">Me</span>
        <h1 tabIndex={-1}>My profile</h1>
      </div>
      <section className="id-card dark" aria-label="My card, shared when people scan my code">
        <Avatar name={card.name} />
        <div>
          <h2 style={{ fontSize: '1.375rem' }}>{card.name || 'No name yet'}</h2>
          <p className="meta">{[card.role, card.org].filter(Boolean).join(', ') || 'Add what you do'}</p>
        </div>
        {(card.openToWork || card.linkedin) && (
          <div className="chips">
            {card.openToWork && <OpenToWork />}
            {card.linkedin && (
              <a className="chip chip-link" href={card.linkedin} target="_blank" rel="noopener noreferrer">
                LinkedIn <ExternalLink size={13} aria-hidden="true" />
                <span className="sr-only">(opens in a new tab)</span>
              </a>
            )}
          </div>
        )}
      </section>
      <p className="meta" style={{ display: 'flex', gap: 8, fontSize: '0.875rem' }}>
        <ShieldCheck size={18} aria-hidden="true" style={{ flex: 'none' }} />
        Your card is shared only when someone scans your code. It stays on this phone.
      </p>

      <section className="card">
        <h2>My CHI</h2>
        {prefs.firstChi && (
          <p className="meta-row">
            <span className="tag tag-new">
              <Sprout size={15} aria-hidden="true" /> First CHI
            </span>
          </p>
        )}
        <p className="setup-label">Interests</p>
        {prefs.topics.length ? (
          <div className="chips">
            {prefs.topics.map((t) => (
              <span className="chip" key={t}>
                {topicName(t)}
              </span>
            ))}
          </div>
        ) : (
          <p className="meta">None picked yet</p>
        )}
        <p className="setup-label">People to see</p>
        {prefs.people.length ? (
          <div className="chips">
            {prefs.people.map((p) => (
              <span className="chip" key={p}>
                {p}
              </span>
            ))}
          </div>
        ) : (
          <p className="meta">None added yet</p>
        )}
        {card.openToWork && (
          <>
            <p className="setup-label">Resume</p>
            <p className="meta" style={{ display: 'flex', gap: 6, alignItems: 'center' }}>
              <FileText size={16} aria-hidden="true" /> {resume ? resume.name : 'Not added'}
            </p>
          </>
        )}
      </section>

      <a className="btn btn-dark btn-block" href="#/setup">
        <Pencil size={18} aria-hidden="true" /> Edit my profile
      </a>
      <p className="footnote">Span uses demo data. The CHI 2027 programme is not out yet. No account, no tracking, nothing leaves your phone.</p>
    </main>
  )
}
