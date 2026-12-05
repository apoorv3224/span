import { SettingsButton } from '../components/Settings'
import { ExternalLink, FileText, Pencil, ShieldCheck, Sprout } from 'lucide-react'
import { Mascot } from '../components/Mascot'
import { usePage } from '../lib/router'
import { myTalks } from '../lib/mine'
import { dayById } from '../lib/planner'
import { prettyDate } from '../lib/time'
import { useStore } from '../lib/store'
import { MyAvatar, OpenToWork } from '../components/ui'

export default function Me() {
  usePage('My profile')
  const card = useStore((s) => s.card)
  const prefs = useStore((s) => s.prefs)
  const resume = useStore((s) => s.resume)
  const filled = useStore((s) => s.tasks.includes('profile'))
  const contribs = useStore((s) => s.contribs)
  const mine = myTalks(card.name).filter((f) => contribs.confirmed.includes(f.talk.title))
  const contribCount = mine.length + contribs.manual.length

  if (!card.name && !filled)
    return (
      <main id="main" className="page">
        <div className="me-head">
          <div>
            <span className="eyebrow">Me</span>
            <h1 tabIndex={-1}>My profile</h1>
          </div>
          <SettingsButton />
        </div>
        <div className="card empty">
          <Mascot pose="write" size={124} className="empty-mascot" />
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
      <div className="me-head">
        <div>
          <span className="eyebrow">Me</span>
          <h1 tabIndex={-1}>My profile</h1>
        </div>
        <SettingsButton />
      </div>
      <section className="id-card" aria-label="My card, shared when people scan my code">
        <div className="id-top">
          <MyAvatar />
          <div className="id-text">
            <h2 className="id-name">{card.name || 'No name yet'}</h2>
            <p className="meta">{[card.role, card.org].filter(Boolean).join(', ') || 'Add what you do'}</p>
            {card.from && <p className="meta id-from">{card.from}</p>}
          </div>
        </div>
        {(card.openToWork || prefs.firstChi || card.linkedin) && (
          <div className="chips">
            {card.openToWork && <OpenToWork />}
            {prefs.firstChi && (
              <span className="tag tag-new">
                <Sprout size={15} aria-hidden="true" /> First CHI
              </span>
            )}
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

      <section className="card profile-facts" aria-labelledby="about-h">
        <h2 id="about-h">About me</h2>
        <dl>
          <div>
            <dt>Position</dt>
            <dd>{card.role || <span className="meta">Not added</span>}</dd>
          </div>
          <div>
            <dt>Organisation</dt>
            <dd>{card.org || <span className="meta">Not added</span>}</dd>
          </div>
          <div>
            <dt>Field</dt>
            <dd>{card.field || <span className="meta">Not added</span>}</dd>
          </div>
          <div>
            <dt>From</dt>
            <dd>{card.from || <span className="meta">Not added</span>}</dd>
          </div>
          <div>
            <dt>Speaks</dt>
            <dd>{card.languages?.length ? card.languages.join(', ') : <span className="meta">Not added</span>}</dd>
          </div>
          <div>
            <dt>CHI</dt>
            <dd>{prefs.firstChi ? 'First time at CHI' : 'Been before'}</dd>
          </div>
          <div>
            <dt>Work</dt>
            <dd>{card.openToWork ? 'Open to work' : 'Not looking right now'}</dd>
          </div>
          {card.openToWork && (
            <div>
              <dt>Resume</dt>
              <dd className="resume-dd">
                <FileText size={16} aria-hidden="true" /> {resume ? resume.name : <span className="meta">Not added</span>}
              </dd>
            </div>
          )}
        </dl>
      </section>

      <section className="card" aria-labelledby="contrib-h">
        <div className="section-head">
          <h2 id="contrib-h">My presentations</h2>
          <a className="link-btn" href="#/presentations">
            {contribCount ? 'Manage' : 'Add'}
          </a>
        </div>
        {contribCount === 0 ? (
          <p className="meta">{contribs.none ? 'Just attending this year.' : 'Add your papers, posters, demos and panels.'}</p>
        ) : (
          <ul className="profile-contribs">
            {mine.map(({ session: s, talk }) => (
              <li key={talk.title}>
                <span className="kicker">{s.type}</span>
                <strong>{talk.title}</strong>
                <span className="meta">
                  {prettyDate(dayById(s.day).date)}, {talk.time} · {s.room}
                </span>
              </li>
            ))}
            {contribs.manual.map((m) => (
              <li key={m.id}>
                <span className="kicker">{m.kind}</span>
                <strong>{m.title}</strong>
                <span className="meta">
                  {prettyDate(dayById(m.day).date)}
                  {m.time && `, ${m.time}`}
                  {m.room && ` · ${m.room}`}
                </span>
              </li>
            ))}
          </ul>
        )}
      </section>

      <a className="btn btn-dark btn-block" href="#/setup">
        <Pencil size={18} aria-hidden="true" /> Edit my profile
      </a>
      <p className="footnote">Span uses demo data. The CHI 2027 programme is not out yet. No account, no tracking, nothing leaves your phone.</p>
    </main>
  )
}
