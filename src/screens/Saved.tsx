import { Check, MapPin, ScanLine, Trash2, UserPlus, UsersRound } from 'lucide-react'
import { usePage } from '../lib/router'
import { setState, useStore, type Card, type SavedPerson } from '../lib/store'
import { Avatar, OpenToWork } from '../components/ui'

/** Demo: people who scanned my badge today. A real version needs the CHI badge system. */
export const SCANNED_ME: Card[] = [
  { name: 'Amara Okafor', role: 'UX researcher', org: 'Google', from: 'Nigeria', askMeAbout: 'Voice interfaces in Yoruba and Igbo', openToWork: false },
  { name: 'Lukas Becker', role: 'UX researcher', org: 'ETH Zürich', from: 'Switzerland', askMeAbout: 'Haptics, VR for training' },
  { name: 'Mei Chen', role: 'Recruiter', org: 'Microsoft Research', from: 'USA', askMeAbout: 'Internships in accessibility research' },
]

const SOURCE = { span: 'Scanned their code', badge: 'Scanned their badge', theyScanned: 'Scanned your badge' }

export default function Saved() {
  usePage('Saved')
  const people = useStore((s) => s.people)
  const pending = SCANNED_ME.filter((c) => !people.some((p) => p.name === c.name))

  const save = (c: Card) =>
    setState((s) => ({
      ...s,
      people: [...s.people, { ...c, id: `p${Date.now().toString(36)}${s.people.length}`, source: 'theyScanned', metAt: 'Scanned your badge at CHI', note: '', savedAt: new Date().toISOString() } as SavedPerson],
    }))

  return (
    <main id="main" className="page">
      <div className="hello">
        <span className="eyebrow">People you met</span>
        <h1 tabIndex={-1}>Saved</h1>
      </div>

      {pending.length > 0 && (
        <section className="card scanned-card" aria-labelledby="scanned-h">
          <div>
            <h2 id="scanned-h">
              {pending.length} {pending.length === 1 ? 'person' : 'people'} scanned your badge
            </h2>
          </div>
          <p className="meta">Save the ones you want to remember. They already have your card.</p>
          <ul className="people-list">
            {pending.map((c, i) => (
              <li key={c.name} className="person-row">
                <Avatar name={c.name} i={i} />
                <span style={{ flex: 1, minWidth: 0 }}>
                  <strong style={{ display: 'block' }}>{c.name}</strong>
                  <span className="meta" style={{ display: 'block', fontSize: '0.875rem' }}>
                    {[c.role, c.org].filter(Boolean).join(', ')}
                  </span>
                </span>
                <button className="btn btn-dark btn-sm" onClick={() => save(c)} aria-label={`Save ${c.name}`}>
                  <UserPlus size={16} aria-hidden="true" /> Save
                </button>
              </li>
            ))}
          </ul>
          {pending.length > 1 && (
            <button className="btn btn-soft btn-block" onClick={() => pending.forEach(save)}>
              <Check size={18} aria-hidden="true" /> Save all {pending.length}
            </button>
          )}
        </section>
      )}

      {people.length === 0 ? (
        <div className="card empty">
          <span className="tile-icon" aria-hidden="true">
            <UsersRound size={22} />
          </span>
          <p>
            <strong>No one saved yet</strong>
          </p>
          <p className="meta">Scan someone&rsquo;s badge or Span code to keep their card here, with a note on how you met.</p>
          <a className="btn btn-dark" href="#/scan/camera">
            <ScanLine size={18} aria-hidden="true" /> Scan to network
          </a>
        </div>
      ) : (
        <section className="section" aria-labelledby="saved-h">
          <h2 id="saved-h">
            {people.length} {people.length === 1 ? 'person' : 'people'} saved
          </h2>
          <ul className="info-list card">
            {people.map((p, i) => (
              <li key={p.id} className="person-row saved-row">
                <Avatar name={p.name} i={i} />
                <span style={{ flex: 1, minWidth: 0 }}>
                  <strong style={{ display: 'block' }}>{p.name}</strong>
                  <span className="meta" style={{ display: 'block', fontSize: '0.875rem' }}>
                    {[p.role, p.org].filter(Boolean).join(', ')}
                  </span>
                  <span className="meta" style={{ display: 'flex', gap: 4, alignItems: 'center', fontSize: '0.8125rem' }}>
                    <MapPin size={13} aria-hidden="true" /> {SOURCE[p.source]}
                  </span>
                  {p.openToWork && <OpenToWork />}
                </span>
                <button
                  className="icon-btn"
                  aria-label={`Remove ${p.name}`}
                  onClick={() => setState((s) => ({ ...s, people: s.people.filter((x) => x.id !== p.id) }))}
                >
                  <Trash2 size={18} aria-hidden="true" />
                </button>
              </li>
            ))}
          </ul>
        </section>
      )}
      <p className="footnote">Saved people stay on this phone.</p>
    </main>
  )
}
