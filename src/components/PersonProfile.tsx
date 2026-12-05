import { ExternalLink, Sprout } from 'lucide-react'
import type { Card } from '../lib/store'
import { Avatar, OpenToWork } from './ui'

const DASH = <span className="meta" aria-label="Not shared">-</span>

/** Someone else's card, laid out like My profile: a big photo or initials, then every profile field. Missing fields show a dash. */
export function PersonProfile({ c, showName = true }: { c: Card; showName?: boolean }) {
  const linkedinLabel = c.linkedin?.replace(/^https?:\/\/(www\.)?/, '').replace(/\/$/, '')
  return (
    <>
      <section className="id-card person-id" aria-label={`${c.name}'s card`}>
        <div className="id-top">
          {c.photo ? <img className="avatar avatar-photo person-photo" src={c.photo} alt={`Photo of ${c.name}`} /> : <span className="person-photo-wrap"><Avatar name={c.name} /></span>}
          <div className="id-text">
            {showName && <p className="id-name">{c.name}</p>}
            <p className="meta">{[c.role, c.org].filter(Boolean).join(', ') || 'No details shared'}</p>
            {c.from && <p className="meta id-from">{c.from}</p>}
          </div>
        </div>
        {(c.openToWork || c.firstChi || c.linkedin) && (
          <div className="chips">
            {c.openToWork && <OpenToWork />}
            {c.firstChi && (
              <span className="tag tag-new">
                <Sprout size={15} aria-hidden="true" /> First CHI
              </span>
            )}
            {c.linkedin && (
              <a className="chip chip-link" href={c.linkedin} target="_blank" rel="noopener noreferrer">
                LinkedIn <ExternalLink size={13} aria-hidden="true" />
                <span className="sr-only">(opens in a new tab)</span>
              </a>
            )}
          </div>
        )}
      </section>
      <section className="profile-facts person-facts-list" aria-label={`About ${c.name}`}>
        <dl>
          <div>
            <dt>Position</dt>
            <dd>{c.role || DASH}</dd>
          </div>
          <div>
            <dt>Organisation</dt>
            <dd>{c.org || DASH}</dd>
          </div>
          <div>
            <dt>Field</dt>
            <dd>{c.field || DASH}</dd>
          </div>
          <div>
            <dt>From</dt>
            <dd>{c.from || DASH}</dd>
          </div>
          <div>
            <dt>Speaks</dt>
            <dd>{c.languages?.length ? c.languages.join(', ') : DASH}</dd>
          </div>
          <div>
            <dt>Ask about</dt>
            <dd>{c.askMeAbout || DASH}</dd>
          </div>
          <div>
            <dt>CHI</dt>
            <dd>{c.firstChi === undefined ? DASH : c.firstChi ? 'First time at CHI' : 'Been before'}</dd>
          </div>
          <div>
            <dt>Work</dt>
            <dd>{c.openToWork === undefined ? DASH : c.openToWork ? 'Open to work' : 'Not looking right now'}</dd>
          </div>
          <div>
            <dt>LinkedIn</dt>
            <dd>
              {c.linkedin ? (
                <a href={c.linkedin} target="_blank" rel="noopener noreferrer" className="person-link">
                  {linkedinLabel}
                  <span className="sr-only"> (opens in a new tab)</span>
                </a>
              ) : (
                DASH
              )}
            </dd>
          </div>
        </dl>
      </section>
    </>
  )
}
