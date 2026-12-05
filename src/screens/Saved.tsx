import { useCallback, useState } from 'react'
import { Check, ChevronRight, ExternalLink, Languages, MapPin, MessageCircle, NotebookPen, ScanLine, Search, Sparkles, Trash2, UserPlus, UsersRound, X } from 'lucide-react'
import { Sheet } from '../components/Sheet'
import { go, usePage } from '../lib/router'
import { days } from '../lib/data'
import { ordinal, planDay } from '../lib/planner'
import { resolveNow } from '../lib/time'
import { savePerson, setState, useStore, type Card, type SavedPerson } from '../lib/store'
import { Avatar, OpenToWork } from '../components/ui'

/** Demo: people who scanned my badge today. A real version needs the CHI badge system. */
export const SCANNED_ME: Card[] = [
  { name: 'Amara Okafor', role: 'UX researcher', org: 'Google', from: 'Nigeria', field: 'Voice interfaces', languages: ['English', 'Yoruba', 'Igbo'], askMeAbout: 'Voice interfaces in Yoruba and Igbo', linkedin: 'https://www.linkedin.com/in/amara-okafor-demo' },
  { name: 'Lukas Becker', role: 'UX researcher', org: 'ETH Zürich', from: 'Switzerland', field: 'Haptics', languages: ['German', 'English'], askMeAbout: 'Haptics, VR for training', openToWork: true },
  { name: 'Mei Chen', role: 'Recruiter', org: 'Microsoft Research', from: 'USA', field: 'Hiring', languages: ['English', 'Mandarin'], askMeAbout: 'Internships in accessibility research' },
]

/** People who scanned my badge that I haven't saved or dismissed yet. */
export function usePendingScans() {
  const people = useStore((s) => s.people)
  const dismissed = useStore((s) => s.dismissedScans)
  return SCANNED_ME.filter((c) => !people.some((p) => p.name === c.name) && !(dismissed ?? []).includes(c.name))
}

const SOURCE = { span: 'Scanned their code', badge: 'Scanned their badge', theyScanned: 'Scanned your badge' }

function PeopleView() {
  const people = useStore((s) => s.people)
  const pending = usePendingScans()
  const dismiss = (c: Card) => setState((s) => ({ ...s, dismissedScans: [...(s.dismissedScans ?? []), c.name] }))

  const save = (c: Card) => savePerson({ ...c, source: 'theyScanned', metAt: 'Scanned your badge at CHI 2027' })
  const [q, setQ] = useState('')
  const [openId, setOpenId] = useState<string | null>(null)
  const close = useCallback(() => setOpenId(null), [])
  const [scansOpen, setScansOpen] = useState(false)
  const closeScans = useCallback(() => setScansOpen(false), [])
  const words = q.trim().toLowerCase()
  const shown = words
    ? people.filter((p) => [p.name, p.role, p.org, p.field, p.from, p.note, p.askMeAbout].filter(Boolean).join(' ').toLowerCase().includes(words))
    : people
  const open = people.find((p) => p.id === openId)

  return (
    <>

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
          {people.length > 3 && (
            <div className="search-box">
              <Search size={18} aria-hidden="true" />
              <label htmlFor="saved-q" className="sr-only">
                Search saved people
              </label>
              <input id="saved-q" className="input" type="search" value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search name, work or note" />
            </div>
          )}
          <ul className="saved-list">
            {shown.map((p, i) => (
              <li key={p.id}>
                <button className="card saved-card" onClick={() => setOpenId(p.id)} aria-haspopup="dialog">
                  <span className="saved-top">
                    <Avatar name={p.name} i={i} />
                    <span style={{ flex: 1, minWidth: 0 }}>
                      <strong style={{ display: 'block' }}>{p.name}</strong>
                      <span className="meta" style={{ display: 'block', fontSize: '0.875rem' }}>
                        {[p.role, p.org].filter(Boolean).join(', ')}
                      </span>
                    </span>
                    <ChevronRight size={20} aria-hidden="true" />
                  </span>
                  {(p.openToWork || p.field) && (
                    <span className="chips">
                      {p.openToWork && <OpenToWork />}
                      {p.field && <span className="chip">{p.field}</span>}
                    </span>
                  )}
                  {p.note ? (
                    <span className="saved-note">
                      <NotebookPen size={14} aria-hidden="true" /> {p.note}
                    </span>
                  ) : null}
                  <span className="saved-met">
                    <MapPin size={13} aria-hidden="true" /> {SOURCE[p.source]} · {when(p.savedAt)}
                  </span>
                </button>
              </li>
            ))}
            {shown.length === 0 && <li className="meta">No one matches &ldquo;{q}&rdquo;.</li>}
          </ul>
        </section>
      )}
      {pending.length > 0 && (
        <button className="card scanned-teaser" onClick={() => setScansOpen(true)} aria-haspopup="dialog">
          <span className="avatar-stack" aria-hidden="true">
            {pending.slice(0, 3).map((c) => (
              <Avatar key={c.name} name={c.name} i={SCANNED_ME.indexOf(c)} />
            ))}
          </span>
          <span className="scanned-teaser-text">
            <strong>
              {pending.length} {pending.length === 1 ? 'person' : 'people'} scanned your badge
            </strong>
            <span className="meta">Save the ones you want to remember</span>
          </span>
          <ChevronRight size={20} aria-hidden="true" />
        </button>
      )}
      {scansOpen && pending.length > 0 && <ScansSheet pending={pending} onSave={save} onDismiss={dismiss} onClose={closeScans} />}
      {open && <PersonSheet p={open} onClose={close} />}
      <p className="footnote">Saved people stay on this phone.</p>
    </>
  )
}

/** Everyone who scanned my badge: save or dismiss each, or save them all. */
function ScansSheet({ pending, onSave, onDismiss, onClose }: { pending: Card[]; onSave: (c: Card) => void; onDismiss: (c: Card) => void; onClose: () => void }) {
  return (
    <Sheet title="Scanned your badge" onClose={onClose}>
      <p className="meta">They already have your card. Save the ones you want to remember.</p>
      {pending.length > 1 && (
        <button className="btn btn-dark btn-block scans-all" onClick={() => pending.forEach(onSave)}>
          <Check size={18} aria-hidden="true" /> Save all {pending.length}
        </button>
      )}
      <ul className="scan-list">
        {pending.map((c) => (
          <li key={c.name} className="scan-card">
            <div className="scan-who">
              <Avatar name={c.name} i={SCANNED_ME.indexOf(c)} />
              <span className="scan-text">
                <strong>{c.name}</strong>
                <span>{[c.role, c.org].filter(Boolean).join(' at ')}</span>
                {c.openToWork && <OpenToWork />}
              </span>
            </div>
            {c.askMeAbout && (
              <p className="scan-ask">
                <MessageCircle size={14} aria-hidden="true" /> Ask about {c.askMeAbout.charAt(0).toLowerCase() + c.askMeAbout.slice(1)}
              </p>
            )}
            <div className="scan-btns">
              <button className="btn btn-soft" onClick={() => onDismiss(c)} aria-label={`Dismiss ${c.name}`}>
                <X size={16} aria-hidden="true" /> Dismiss
              </button>
              <button className="btn btn-dark" onClick={() => onSave(c)} aria-label={`Save ${c.name}`}>
                <UserPlus size={16} aria-hidden="true" /> Save
              </button>
            </div>
          </li>
        ))}
      </ul>
    </Sheet>
  )
}

const when = (iso: string) => {
  const d = new Date(iso)
  return Number.isNaN(d.getTime()) ? '' : d.toLocaleDateString('en-GB', { day: 'numeric', month: 'short' })
}

/** A saved person's full card, with a private note. */
function PersonSheet({ p, onClose }: { p: SavedPerson; onClose: () => void }) {
  const [note, setNote] = useState(p.note)
  const saveNote = (v: string) => setState((s) => ({ ...s, people: s.people.map((x) => (x.id === p.id ? { ...x, note: v.slice(0, 280) } : x)) }))
  return (
    <Sheet title={p.name} onClose={onClose}>
      <div className="person-head">
        <Avatar name={p.name} />
        <span>
          <strong style={{ display: 'block' }}>{[p.role, p.org].filter(Boolean).join(', ') || 'No details shared'}</strong>
          <span className="meta">{SOURCE[p.source]}, {when(p.savedAt)}</span>
        </span>
      </div>
      {(p.openToWork || p.linkedin) && (
        <div className="chips">
          {p.openToWork && <OpenToWork />}
          {p.linkedin && (
            <a className="chip chip-link" href={p.linkedin} target="_blank" rel="noopener noreferrer">
              LinkedIn <ExternalLink size={13} aria-hidden="true" />
              <span className="sr-only">(opens in a new tab)</span>
            </a>
          )}
        </div>
      )}
      <dl className="person-facts">
        {p.field && (
          <div>
            <dt>Field</dt>
            <dd>{p.field}</dd>
          </div>
        )}
        {p.from && (
          <div>
            <dt>
              <MapPin size={14} aria-hidden="true" /> From
            </dt>
            <dd>{p.from}</dd>
          </div>
        )}
        {p.languages && p.languages.length > 0 && (
          <div>
            <dt>
              <Languages size={14} aria-hidden="true" /> Speaks
            </dt>
            <dd>{p.languages.join(', ')}</dd>
          </div>
        )}
        {p.askMeAbout && (
          <div>
            <dt>
              <MessageCircle size={14} aria-hidden="true" /> Ask about
            </dt>
            <dd>{p.askMeAbout}</dd>
          </div>
        )}
      </dl>
      <div className="field">
        <label htmlFor="p-note">Your note</label>
        <textarea
          id="p-note"
          className="input"
          rows={3}
          value={note}
          onChange={(e) => setNote(e.target.value)}
          onBlur={() => saveNote(note)}
          placeholder="Where you met, what to follow up on"
        />
        <span className="meta" style={{ fontSize: '0.8125rem' }}>
          Only you see this. It stays on this phone.
        </span>
      </div>
      <div className="sheet-actions">
        <button
          className="btn btn-soft"
          onClick={() => {
            setState((s) => ({ ...s, people: s.people.filter((x) => x.id !== p.id) }))
            onClose()
          }}
        >
          <Trash2 size={16} aria-hidden="true" /> Remove
        </button>
        <button
          className="btn btn-dark"
          onClick={() => {
            saveNote(note)
            onClose()
          }}
        >
          <Check size={16} aria-hidden="true" /> Done
        </button>
      </div>
    </Sheet>
  )
}

/** Saved: people you met, and short summaries of the sessions in your plan. */
export default function Saved({ view }: { view?: string }) {
  const tab = view === 'summaries' ? 'summaries' : 'people'
  usePage(tab === 'summaries' ? 'Saved summaries' : 'Saved people')
  return (
    <main id="main" className="page page-saved">
      <div className="hello">
        <span className="eyebrow">Kept on this phone</span>
        <h1 tabIndex={-1}>Saved</h1>
      </div>
      <nav className="seg" aria-label="Saved">
        <a href="#/saved" aria-current={tab === 'people' ? 'page' : undefined}>
          <UsersRound size={17} aria-hidden="true" /> People
        </a>
        <a href="#/saved/summaries" aria-current={tab === 'summaries' ? 'page' : undefined}>
          <Sparkles size={17} aria-hidden="true" /> Summaries
        </a>
      </nav>
      {tab === 'people' ? <PeopleView /> : <SummariesView />}
    </main>
  )
}

/** The AI summary of every option in my plan, by day. Written ahead in the demo programme, not generated on the phone. */
function SummariesView() {
  const prefs = useStore((s) => s.prefs)
  const plan = useStore((s) => s.plan)
  const planned = useStore((s) => s.tasks.includes('plan'))
  const demoTime = useStore((s) => s.demoTime)
  const now = resolveNow(demoTime)
  const todayIdx = now.phase === 'during' ? now.dayIndex : -1

  if (!planned)
    return (
      <div className="card empty">
        <span className="tile-icon" aria-hidden="true">
          <Sparkles size={22} />
        </span>
        <p>
          <strong>No summaries yet</strong>
        </p>
        <p className="meta">Plan your agenda and you&rsquo;ll get a short summary of each of your 3 choices for every slot.</p>
        <button className="btn btn-dark" onClick={() => go('/plan')}>
          Plan my agenda
        </button>
      </div>
    )

  const myDays = days.filter((d) => prefs.days.includes(d.id))
  return (
    <>
      <p className="meta">A short summary of each of your 3 choices for every slot, so you can catch up on what you skipped.</p>
      {myDays.map((d) => {
        const i = days.indexOf(d)
        const blocks = planDay(d, prefs, plan).filter((b) => b.block.kind === 'session' && (b.plenary || b.options.length > 0) && !b.rest)
        return (
          <details key={d.id} className="card sum-day" open={i === todayIdx || (todayIdx < 0 && i === days.indexOf(myDays[0]))}>
            <summary>
              <strong>Day {i + 1}</strong>
              <span className="meta">
                {d.label} · {blocks.length} {blocks.length === 1 ? 'slot' : 'slots'}
              </span>
            </summary>
            <ol className="sum-list">
              {blocks.map((b) => {
                const opts = b.plenary ? [{ session: b.plenary }] : b.options
                return (
                  <li key={b.key}>
                    <p className="sum-time">
                      {b.block.start} to {b.block.end}
                    </p>
                    <ul>
                      {opts.map((o, n) => (
                        <li key={o.session.id} className="sum-item">
                          <span className="rank">{b.plenary ? 'Everyone' : `${ordinal(n)} choice`}</span>
                          <a href={`#/session/${o.session.id}`} className="opt-title">
                            {o.session.title}
                          </a>
                          <p>{o.session.summary}</p>
                        </li>
                      ))}
                    </ul>
                  </li>
                )
              })}
            </ol>
          </details>
        )
      })}
      <p className="footnote">
        <Sparkles size={13} aria-hidden="true" /> AI summaries, written ahead for this demo. Read the full abstracts in each session.
      </p>
    </>
  )
}
