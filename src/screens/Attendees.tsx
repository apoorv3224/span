import { useMemo, useState } from 'react'
import { Building2, ChevronLeft, Search, UsersRound } from 'lucide-react'
import { sessions, type Session } from '../lib/data'
import { go, usePage } from '../lib/router'
import { Avatar } from '../components/ui'

type Person = { name: string; org: string; talks: { s: Session; title: string; i: number }[] }

/** Everyone listed in the public programme, with what they present. Demo names until the real programme is out. */
function buildDirectory() {
  const people = new Map<string, Person>()
  for (const s of sessions)
    s.talks.forEach((t, i) => {
      for (const p of t.presenters) {
        if (p.name.startsWith('CHI 2027')) continue
        const e = people.get(p.name) ?? { name: p.name, org: p.org, talks: [] }
        e.talks.push({ s, title: t.title, i })
        people.set(p.name, e)
      }
    })
  const list = [...people.values()].sort((a, b) => a.name.localeCompare(b.name))
  const orgs = new Map<string, Person[]>()
  for (const p of list) orgs.set(p.org, [...(orgs.get(p.org) ?? []), p])
  const orgList = [...orgs.entries()].map(([name, ppl]) => ({ name, people: ppl })).sort((a, b) => b.people.length - a.people.length || a.name.localeCompare(b.name))
  return { people: list, orgs: orgList }
}

export const directoryCounts = () => {
  const d = buildDirectory()
  return { people: d.people.length, orgs: d.orgs.length }
}

export default function Attendees({ view }: { view?: string }) {
  const tab = view === 'orgs' ? 'orgs' : 'people'
  usePage(tab === 'orgs' ? 'Attendees: organisations' : 'Attendees: people')
  const dir = useMemo(buildDirectory, [])
  const [q, setQ] = useState('')
  const words = q.trim().toLowerCase()
  const people = words ? dir.people.filter((p) => `${p.name} ${p.org}`.toLowerCase().includes(words)) : dir.people
  const orgs = words ? dir.orgs.filter((o) => o.name.toLowerCase().includes(words) || o.people.some((p) => p.name.toLowerCase().includes(words))) : dir.orgs

  return (
    <main id="main" className="page">
      <div>
        <button className="back" onClick={() => (history.length > 1 ? history.back() : go('/'))}>
          <ChevronLeft size={20} aria-hidden="true" /> Back
        </button>
        <h1 tabIndex={-1}>Attendees</h1>
        <p className="meta">People presenting at CHI 2027, from the public programme.</p>
      </div>

      <nav className="seg" aria-label="Attendees">
        <a href="#/attendees" aria-current={tab === 'people' ? 'page' : undefined}>
          <UsersRound size={17} aria-hidden="true" /> People
        </a>
        <a href="#/attendees/orgs" aria-current={tab === 'orgs' ? 'page' : undefined}>
          <Building2 size={17} aria-hidden="true" /> Organisations
        </a>
      </nav>

      <div className="search-box">
        <Search size={18} aria-hidden="true" />
        <label htmlFor="att-q" className="sr-only">
          {tab === 'orgs' ? 'Search organisations' : 'Search people'}
        </label>
        <input id="att-q" className="input" type="search" value={q} onChange={(e) => setQ(e.target.value)} placeholder={tab === 'orgs' ? 'Search organisations' : 'Search name or organisation'} />
      </div>
      <p className="meta" aria-live="polite" style={{ fontSize: '0.875rem' }}>
        {tab === 'orgs' ? `${orgs.length} organisations` : `${people.length} people`}
      </p>

      {tab === 'people' ? (
        <ul className="info-list card">
          {people.map((p, n) => (
            <li key={p.name}>
              <a className="info-row" href={`#/session/${p.talks[0].s.id}/${p.talks[0].i}`}>
                <Avatar name={p.name} i={n} />
                <span className="info-text">
                  <strong>{p.name}</strong>
                  <span className="meta">
                    {p.org} · {p.talks.length} {p.talks.length === 1 ? 'talk' : 'talks'}
                  </span>
                </span>
              </a>
            </li>
          ))}
        </ul>
      ) : (
        <div className="org-list">
          {orgs.map((o) => (
            <details key={o.name} className="card sum-day">
              <summary>
                <strong>{o.name}</strong>
                <span className="meta">
                  {o.people.length} {o.people.length === 1 ? 'person' : 'people'} presenting
                </span>
              </summary>
              <ul className="org-people">
                {o.people.map((p, n) => (
                  <li key={p.name}>
                    <a className="info-row" href={`#/session/${p.talks[0].s.id}/${p.talks[0].i}`}>
                      <Avatar name={p.name} i={n} />
                      <span className="info-text">
                        <strong>{p.name}</strong>
                        <span className="meta">{p.talks[0].title}</span>
                      </span>
                    </a>
                  </li>
                ))}
              </ul>
            </details>
          ))}
        </div>
      )}
      <p className="footnote">Demo names. The real list comes from the public CHI 2027 programme. Span shares nothing about you here.</p>
    </main>
  )
}
