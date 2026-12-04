import { useCallback, useState } from 'react'
import { CalendarDays, Check, ChevronLeft, Clock, Mic, Plus, Search, Trash2 } from 'lucide-react'
import { dayById } from '../lib/planner'
import { myTalks, OFFICIAL_PROGRAMME } from '../lib/mine'
import { go, usePage } from '../lib/router'
import { getState, setState, useStore } from '../lib/store'
import { prettyDate } from '../lib/time'
import { VenueChips, SmallRoomWarning } from '../components/ui'
import { days, isSmall, sessions, type Session, type Talk } from '../lib/data'
import { External, tasksDone } from './HomeBefore'
import { Sheet } from '../components/Sheet'
import { Success } from '../components/Stepper'

const KINDS = ['Paper', 'Poster', 'Demo', 'Panel', 'Journal', 'Student research', 'Other']

const markDone = () => setState((s) => ({ ...s, tasks: s.tasks.includes('talks') ? s.tasks : [...s.tasks, 'talks'] }))

/** My contributions: find what you present in the programme, confirm it, or add it by hand. */
export default function Presentations() {
  usePage('My contributions')
  const card = useStore((s) => s.card)
  const contribs = useStore((s) => s.contribs)
  const done = useStore((s) => s.tasks.includes('talks'))
  const found = myTalks(card.name)
  const [picked, setPicked] = useState<string[]>(found.map((f) => f.talk.title))
  const [adding, setAdding] = useState(false)
  const [success, setSuccess] = useState(false)
  const close = useCallback(() => setAdding(false), [])

  const confirmed = found.filter((f) => contribs.confirmed.includes(f.talk.title))
  const total = confirmed.length + contribs.manual.length

  const confirm = () => {
    setState((s) => ({ ...s, contribs: { ...s.contribs, confirmed: picked, none: false } }))
    markDone()
    setSuccess(true)
  }

  return (
    <main id="main" className="page">
      <div>
        <a className="back" href="#/">
          <ChevronLeft size={20} aria-hidden="true" /> Home
        </a>
        <h1 tabIndex={-1}>My contributions</h1>
        <p className="meta">Papers, posters, demos, panels and anything else you present or host.</p>
      </div>

      {!done ? (
        <>
          {found.length > 0 ? (
            <section className="card" aria-labelledby="found-h">
              <span className="kicker">Found in the programme</span>
              <h2 id="found-h">Are these yours?</h2>
              <p className="meta">We matched &ldquo;{card.name}&rdquo; as a presenter. Untick anything that isn&rsquo;t you.</p>
              <ul className="check-list pick-list">
                {found.map(({ session: s, talk }) => {
                  const on = picked.includes(talk.title)
                  return (
                    <li key={talk.title}>
                      <button className="check" aria-pressed={on} onClick={() => setPicked((p) => (on ? p.filter((x) => x !== talk.title) : [...p, talk.title]))}>
                        <span className="box" aria-hidden="true">
                          {on && <Check size={16} strokeWidth={3} />}
                        </span>
                        <span className="label">
                          <strong style={{ display: 'block' }}>{talk.title}</strong>
                          <span className="meta" style={{ fontSize: '0.875rem' }}>
                            {s.type} · {prettyDate(dayById(s.day).date)}, {talk.time} · {s.room}
                          </span>
                        </span>
                      </button>
                    </li>
                  )
                })}
              </ul>
              <button className="btn btn-dark btn-block" onClick={confirm}>
                <Check size={18} aria-hidden="true" /> Confirm my contributions
              </button>
            </section>
          ) : (
            <div className="card empty">
              <span className="tile-icon" aria-hidden="true">
                <Mic size={22} />
              </span>
              <p>
                <strong>{card.name ? 'Nothing found under your name yet' : 'Add your name first'}</strong>
              </p>
              <p className="meta">
                {card.name
                  ? `We looked for “${card.name}” in the programme. Search the programme to add yours, and we’ll keep them in your agenda.`
                  : 'We use your profile name to find your papers, posters, demos and panels.'}
              </p>
              {!card.name && (
                <a className="btn btn-dark" href="#/setup">
                  Fill your profile
                </a>
              )}
            </div>
          )}
          {contribs.manual.length > 0 && <ManualList />}
          <div className="contrib-actions">
            <button className="btn btn-soft btn-block" onClick={() => setAdding(true)}>
              <Plus size={18} aria-hidden="true" /> Find and add one
            </button>
            {found.length === 0 && contribs.manual.length > 0 && (
              <button
                className="btn btn-dark btn-block"
                onClick={() => {
                  markDone()
                  setSuccess(true)
                }}
              >
                <Check size={18} aria-hidden="true" /> That&rsquo;s all of them
              </button>
            )}
            <button
              className="link-btn"
              onClick={() => {
                setState((s) => ({ ...s, contribs: { ...s.contribs, none: true } }))
                markDone()
              }}
            >
              I&rsquo;m not presenting this year
            </button>
          </div>
        </>
      ) : (
        <>
          {total === 0 ? (
            <div className="card empty">
              <span className="tile-icon" aria-hidden="true">
                <Mic size={22} />
              </span>
              <p>
                <strong>Just attending this year</strong>
              </p>
              <p className="meta">Enjoy CHI. If that changes, add a contribution here.</p>
            </div>
          ) : (
            <>
              <p className="meta">
                {total} {total === 1 ? 'contribution' : 'contributions'}. They stay locked in your agenda.
              </p>
              {confirmed.map(({ session: s, talk }) => {
                const day = dayById(s.day)
                const block = day.blocks.find((b) => b.id === s.block)!
                return (
                  <section key={talk.title} className="card" aria-label={talk.title}>
                    <span className="kicker">{s.type}</span>
                    <h2>{talk.title}</h2>
                    <div className="meta-row">
                      <span>
                        <CalendarDays size={16} aria-hidden="true" /> {prettyDate(day.date)}
                      </span>
                      <span>
                        <Clock size={16} aria-hidden="true" /> {talk.time}
                      </span>
                    </div>
                    <p className="meta">
                      In <a href={`#/session/${s.id}`}>{s.title}</a>, {block.start} to {block.end}. With{' '}
                      {talk.presenters.filter((p) => p.name !== card.name).map((p) => p.name).join(', ') || 'no co-presenters'}.
                    </p>
                    <VenueChips s={s} />
                    {isSmall(s) && <SmallRoomWarning />}
                    <p className="meta">Arrive 15 minutes early to test your slides with the session chair, {s.chair.name}.</p>
                  </section>
                )
              })}
              <ManualList />
            </>
          )}
          <button className="btn btn-soft btn-block" onClick={() => setAdding(true)}>
            <Plus size={18} aria-hidden="true" /> Add another
          </button>
        </>
      )}

      <External href={OFFICIAL_PROGRAMME}>Official CHI programme</External>

      {adding && <AddSheet onClose={close} />}
      {success && (
        <Success title="Contributions saved" body={`That’s ${tasksDone(getState())} of 4 done toward your surprise at CHI.`}>
          <button className="btn btn-dark btn-block" onClick={() => go('/')}>
            Back to Home
          </button>
          <button className="btn btn-soft btn-block" onClick={() => setSuccess(false)}>
            See my contributions
          </button>
        </Success>
      )}
    </main>
  )
}

function ManualList() {
  const manual = useStore((s) => s.contribs.manual)
  if (!manual.length) return null
  return (
    <ul className="manual-list">
      {manual.map((m) => (
        <li key={m.id} className="card manual-card">
          <div style={{ flex: 1, minWidth: 0 }}>
            <span className="kicker">{m.kind}, added by you</span>
            <h2 style={{ fontSize: '1.0625rem' }}>{m.title}</h2>
            {m.track && (
              <p className="meta" style={{ fontSize: '0.875rem' }}>
                In {m.session ? <a href={`#/session/${m.session}`}>{m.track}</a> : m.track}
              </p>
            )}
            <p className="meta" style={{ fontSize: '0.875rem' }}>
              {prettyDate(dayById(m.day).date)}
              {m.time && `, ${m.time}`}
              {m.room && ` · ${m.room}`}
            </p>
          </div>
          <button
            className="icon-btn"
            aria-label={`Remove ${m.title}`}
            onClick={() => setState((s) => ({ ...s, contribs: { ...s.contribs, manual: s.contribs.manual.filter((x) => x.id !== m.id) } }))}
          >
            <Trash2 size={18} aria-hidden="true" />
          </button>
        </li>
      ))}
    </ul>
  )
}

/** Which programme session types count as each kind of contribution. */
const KIND_TYPES: Record<string, string[]> = {
  Paper: ['Papers'],
  Poster: ['Posters'],
  Demo: ['Interactive demos'],
  Panel: ['Panel'],
  Journal: ['Journals'],
  'Student research': ['Student research competition'],
}

function AddSheet({ onClose }: { onClose: () => void }) {
  const [kind, setKind] = useState('Paper')
  const [q, setQ] = useState('')
  const [picked, setPicked] = useState<{ s: Session; t: Talk } | null>(null)
  const manual = useStore((s) => s.contribs.manual)
  const have = manual.map((m) => m.title)
  const words = q.trim().toLowerCase().split(/\s+/).filter(Boolean)
  const results =
    words.length === 0
      ? []
      : sessions
          .filter((s) => !KIND_TYPES[kind] || KIND_TYPES[kind].includes(s.type))
          .flatMap((s) => s.talks.map((t) => ({ s, t })))
          .filter(({ t }) => words.every((w) => t.title.toLowerCase().includes(w)))
          .slice(0, 8)

  const submit = () => {
    if (!picked) return
    const { s, t } = picked
    setState((st) => ({
      ...st,
      contribs: {
        ...st.contribs,
        none: false,
        manual: st.contribs.manual.some((m) => m.title === t.title)
          ? st.contribs.manual
          : [...st.contribs.manual, { id: `c${Date.now().toString(36)}`, kind, title: t.title, day: s.day, time: t.time, room: s.room, session: s.id, track: s.title }],
      },
    }))
    onClose()
  }

  return (
    <Sheet title="Add a contribution" onClose={onClose}>
      <div className="add-form">
        <div className="setup-q" role="group" aria-labelledby="kind-q">
          <p className="setup-label" id="kind-q">
            1. What kind?
          </p>
          <div className="chips setup-chips">
            {KINDS.map((k) => (
              <button type="button" key={k} className="filter" aria-pressed={kind === k} onClick={() => setKind(k)}>
                {k}
              </button>
            ))}
          </div>
        </div>
        <div className="field">
          <label htmlFor="c-search">2. Search its title in the programme</label>
          <div className="search-box">
            <Search size={18} aria-hidden="true" />
            <input
              id="c-search"
              className="input"
              type="search"
              value={q}
              onChange={(e) => (setQ(e.target.value), setPicked(null))}
              placeholder="A few words from the title"
              autoComplete="off"
              aria-controls="c-results"
              aria-describedby="c-count"
            />
          </div>
        </div>
        <p id="c-count" className="sr-only" aria-live="polite">
          {words.length ? `${results.length} ${results.length === 1 ? 'match' : 'matches'}` : ''}
        </p>
        {words.length > 0 && (
          <ul id="c-results" className="search-results" aria-label="Matches">
            {results.map(({ s, t }) => {
              const added = have.includes(t.title)
              return (
                <li key={s.id + t.title}>
                  <button className="search-hit" aria-pressed={picked?.t === t} onClick={() => setPicked(picked?.t === t ? null : { s, t })} disabled={added}>
                    <strong>{t.title}</strong>
                    <span className="meta">
                      {s.title} · Day {days.findIndex((d) => d.id === s.day) + 1}, {t.time} · {s.room}
                    </span>
                    {added && <span className="meta">Already added</span>}
                    {picked?.t === t && (
                      <span className="hit-picked">
                        <Check size={14} aria-hidden="true" /> Selected
                      </span>
                    )}
                  </button>
                </li>
              )
            })}
            {results.length === 0 && (
              <li className="search-none">
                <strong>No {kind === 'Other' ? '' : kind.toLowerCase() + ' '}titles match</strong>
                <span className="meta">Try fewer words, or pick another kind.</span>
              </li>
            )}
          </ul>
        )}
        <p className="meta" style={{ fontSize: '0.875rem' }}>
          Not in the programme yet? It updates as CHI confirms sessions. <a href={OFFICIAL_PROGRAMME} target="_blank" rel="noopener noreferrer">Check the official programme</a>.
        </p>
        <div className="sheet-actions">
          <button type="button" className="btn btn-soft" onClick={onClose}>
            Cancel
          </button>
          <button type="button" className="btn btn-dark" onClick={submit} disabled={!picked}>
            Submit
          </button>
        </div>
        {!picked && <p className="meta" style={{ fontSize: '0.8125rem', textAlign: 'center' }}>Pick a title above to submit.</p>}
      </div>
    </Sheet>
  )
}
