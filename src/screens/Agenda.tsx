import { useEffect, useRef, useState, type KeyboardEvent } from 'react'
import { CalendarCheck, CalendarX, ArrowUp, ChevronDown, Coffee, Compass, Headphones, Lock, MapPin, Moon, Plus, Search, Share2, Sparkles, Sun, Trash2, Trees, Undo2, Utensils } from 'lucide-react'
import { Mascot } from '../components/Mascot'
import { days, lunch, toMin, topicName, type Session } from '../lib/data'
import { dayById, ordinal, planDay, reasonFor, type PlannedBlock } from '../lib/planner'
import { go, usePage } from '../lib/router'
import { editBlock, getState, setState, useStore, type BlockEdit, type Prefs } from '../lib/store'
import { resolveNow } from '../lib/time'
import { BigTag, Tags, VenueLine } from '../components/ui'
import { Sheet } from '../components/Sheet'

export default function Agenda({ dayId }: { dayId?: string }) {
  const demoTime = useStore((s) => s.demoTime)
  const now = resolveNow(demoTime)
  const todayId = now.phase === 'during' ? days[now.dayIndex].id : undefined
  const day = dayById(dayId ?? todayId ?? 'mon')
  usePage(`My agenda, ${day.label}`)

  const prefs = useStore((s) => s.prefs)
  const plan = useStore((s) => s.plan)
  const blocks = planDay(day, prefs, plan)
  const [announce, setAnnounce] = useState('')
  // Every change saves at once. The toast offers one step back.
  const [toast, setToast] = useState<{ msg: string; prev: Record<string, BlockEdit> } | null>(null)
  useEffect(() => {
    if (!toast) return
    const t = setTimeout(() => setToast(null), 7000)
    return () => clearTimeout(t)
  }, [toast])
  const change: Change = (key, fn, msg) => {
    const prev = getState().plan
    editBlock(key, fn)
    setToast({ msg, prev })
    setAnnounce(msg)
  }
  const undo = () => {
    if (!toast) return
    const prev = toast.prev
    setState((s) => ({ ...s, plan: prev }))
    setToast(null)
    setAnnounce('Undone.')
  }
  const tabRefs = useRef<(HTMLButtonElement | null)[]>([])

  const onTabKey = (e: KeyboardEvent, i: number) => {
    const dir = e.key === 'ArrowRight' ? 1 : e.key === 'ArrowLeft' ? -1 : 0
    const n = dir ? (i + dir + days.length) % days.length : e.key === 'Home' ? 0 : e.key === 'End' ? days.length - 1 : -1
    if (n < 0) return
    e.preventDefault()
    go(`/agenda/${days[n].id}`)
    tabRefs.current[n]?.focus()
  }

  const planned = useStore((s) => s.tasks.includes('plan'))
  const fresh = useStore((s) => s.planFresh)
  const attending = prefs.days.includes(day.id)

  if (!planned)
    return (
      <main id="main" className="page">
        <div className="hello">
          <span className="eyebrow">CHI 2027 · Pittsburgh</span>
          <h1 tabIndex={-1}>My agenda</h1>
        </div>
        <div className="card empty">
          <span className="tile-icon" aria-hidden="true">
            <CalendarCheck size={22} />
          </span>
          <p>
            <strong>Your agenda is empty</strong>
          </p>
          <p className="meta">Answer 3 quick questions and Span plans your days, with a 1st, 2nd and 3rd choice for every slot.</p>
          <a className="btn btn-dark" href="#/plan">
            <Sparkles size={18} aria-hidden="true" /> Plan my agenda
          </a>
          <a className="link-btn" href="#/schedule">
            Or browse the full schedule
          </a>
        </div>
      </main>
    )

  return (
    <main id="main" className="page">
      <header className="topbar agenda-top">
        <div className="hello">
          <span className="eyebrow">CHI 2027 · Pittsburgh</span>
          <h1 tabIndex={-1}>My agenda</h1>
        </div>
        <div className="agenda-actions">
          <a className="btn-redo" href="#/plan">
            Redo my plan
          </a>
          <a className="icon-btn" href="#/share" aria-label="Take your plan with you: image, link, WhatsApp, calendar">
            <Share2 size={20} aria-hidden="true" />
          </a>
        </div>
      </header>

      <div className="tabs" role="tablist" aria-label="Conference days">
        {days.map((d, i) => {
          const sel = d.id === day.id
          return (
            <button
              key={d.id}
              ref={(el) => {
                tabRefs.current[i] = el
              }}
              role="tab"
              id={`tab-${d.id}`}
              aria-selected={sel}
              aria-controls="day-panel"
              tabIndex={sel ? 0 : -1}
              className="tab"
              onClick={() => go(`/agenda/${d.id}`)}
              onKeyDown={(e) => onTabKey(e, i)}
            >
              <strong>Day {i + 1}</strong>
              <span className="tab-sub">
                {Number(d.date.slice(8))}, {d.short}
              </span>
              {d.id === todayId && <span className="today-dot" aria-label="today" />}
            </button>
          )
        })}
      </div>

      {fresh && (
        <div className="fresh-note" role="status">
          <p>
            <strong>Your plan is ready.</strong> A 1st choice and 2 backups for each slot. Change anything; it saves as you go.
          </p>
          <button className="btn-on-dark" onClick={() => setState((s) => ({ ...s, planFresh: false }))}>
            Looks good
          </button>
        </div>
      )}

      <section id="day-panel" role="tabpanel" aria-labelledby={`tab-${day.id}`}>
        <h2 className="sr-only">{day.label}</h2>
        {attending && (
          <p className="day-summary">
            <strong>{day.label}</strong> · {daySummary(blocks)}
          </p>
        )}
        {!attending ? (
          <div className="card empty">
            <CalendarX size={26} aria-hidden="true" />
            <p>
              <strong>You&rsquo;re not at CHI on {day.label}</strong>
            </p>
            <button className="btn btn-soft" onClick={() => setState((s) => ({ ...s, prefs: { ...s.prefs, days: [...s.prefs.days, day.id] } }))}>
              I&rsquo;ll be there after all
            </button>
          </div>
        ) : (
        <ol className="timeline">
          {blocks.map((b) => (
            <Slot key={b.key} b={b} isNow={day.id === todayId && toMin(b.block.start) <= now.minutes && now.minutes < toMin(b.block.end)} prefs={prefs} change={change} />
          ))}
        </ol>
        )}
      </section>
      {toast && (
        <div className="toast">
          <p>{toast.msg}</p>
          <button className="toast-undo" onClick={undo}>
            <Undo2 size={16} aria-hidden="true" /> Undo
          </button>
        </div>
      )}
      <p className="sr-only" aria-live="polite" role="status">
        {announce}
      </p>
    </main>
  )
}

type Change = (key: string, fn: (e: BlockEdit) => BlockEdit, msg: string) => void

function daySummary(blocks: PlannedBlock[]) {
  const sessions = blocks.filter((b) => b.block.kind === 'session')
  const big = sessions.filter((b) => b.plenary).length
  const off = sessions.filter((b) => !b.plenary && b.rest).length
  const planned = sessions.filter((b) => !b.plenary && !b.rest && b.options.length).length
  const parts = [`${planned} ${planned === 1 ? 'slot' : 'slots'} planned`]
  if (off) parts.push(`${off} off`)
  if (big) parts.push(`${big} ${big === 1 ? 'plenary' : 'plenaries'}`)
  return parts.join(' · ')
}

function Slot({ b, prefs, isNow, change }: { b: PlannedBlock; prefs: Prefs; isNow: boolean; change: Change }) {
  const isPause = b.block.kind === 'lunch' || b.block.kind === 'break'
  if (isPause)
    return (
      <li className="slot">
        <PauseBlock b={b} isNow={isNow} />
      </li>
    )
  return (
    <li className="slot">
      <p className="slot-time">
        {b.block.start} <span className="to">to {b.block.end}</span>
        {isNow && <span className="now">Now</span>}
      </p>
      {b.block.kind === 'session' ? <SessionBlock b={b} prefs={prefs} change={change} /> : <PauseBlock b={b} />}
    </li>
  )
}

function PauseBlock({ b, isNow }: { b: PlannedBlock; isNow?: boolean }) {
  const isLunch = b.block.kind === 'lunch'
  const isEvening = b.block.kind === 'evening'
  return (
    <>
      {!isEvening && (
        <div className="pause">
          {isLunch ? <Utensils size={18} aria-hidden="true" /> : <Coffee size={18} aria-hidden="true" />}
          <span style={{ flex: 1 }}>
            <span className="pause-title">{b.block.title}</span>{' '}
            <span className="pause-time">
              {b.block.start} to {b.block.end}
            </span>
            {isNow && <span className="now-pill">Now</span>}
            <span className="pause-sub">
              {isLunch ? `Lunch boxes at ${lunch.where}, or eat out` : 'Coffee and snacks in every hall'}
            </span>
            <a className="pause-link" href={isLunch ? '#/map/lunch' : '#/map/coffee'} aria-label={isLunch ? 'Directions to the lunch desk' : 'Directions to coffee'}>
              <MapPin size={14} aria-hidden="true" /> Directions
            </a>
          </span>
        </div>
      )}
      {b.extras.map((s) => (
        <ExtraCard key={s.id} s={s} />
      ))}
    </>
  )
}

function ExtraCard({ s }: { s: Session }) {
  return (
    <div className={`card tap-card ${s.bigMoment ? 'card-big' : 'card-new'}`}>
      <div className="card-head">
        <Tags s={s} />
      </div>
      <a className="opt-title" href={`#/session/${s.id}`}>
        {s.title}
      </a>
      <VenueLine s={s} />
    </div>
  )
}

function SessionBlock({ b, prefs, change }: { b: PlannedBlock; prefs: Prefs; change: Change }) {
  const [open, setOpen] = useState<string | null>(null)
  const [picking, setPicking] = useState(false)

  if (b.plenary) {
    const s = b.plenary
    return (
      <div className="card plenary-card tap-card">
        <div className="card-head">
          <BigTag s={s} />
        </div>
        <a className="opt-title plenary-title" href={`#/session/${s.id}`}>
          {s.title}
        </a>
        <VenueLine s={s} />
      </div>
    )
  }

  if (b.rest) {
    return (
      <div className="rest-card">
        <Mascot pose="sleep" size={96} className="rest-mascot" />
        <h3>{b.autoRest ? 'We saved you a breather' : 'Slot off. Enjoy the rest.'}</h3>
        <p className="meta">The sessions will still be here. We&rsquo;ll send you a 2-minute summary of what you skip.</p>
        <details className="explore">
          <summary>
            <Compass size={16} aria-hidden="true" /> Or explore around CHI
            <ChevronDown size={18} aria-hidden="true" className="chev" />
          </summary>
          <ul>
            <li>
              <a href="#/map/coffee">
                <Coffee size={18} aria-hidden="true" />
                <span>
                  <strong>Grab a coffee and sit a while</strong>
                  <span>Quietest once the sessions have started</span>
                </span>
              </a>
            </li>
            <li>
              <a href="#/map/quiet">
                <Headphones size={18} aria-hidden="true" />
                <span>
                  <strong>Quiet room, Level 3</strong>
                  <span>Low light, no talking, open all day</span>
                </span>
              </a>
            </li>
            <li>
              <a href="#/map/terrace">
                <Sun size={18} aria-hidden="true" />
                <span>
                  <strong>River terrace, Level 4</strong>
                  <span>Fresh air and a view of the bridges</span>
                </span>
              </a>
            </li>
            <li>
              <a href="https://www.google.com/maps/search/?api=1&query=Point+State+Park+Pittsburgh" target="_blank" rel="noopener noreferrer">
                <Trees size={18} aria-hidden="true" />
                <span>
                  <strong>Walk to Point State Park</strong>
                  <span>10 minutes, where the three rivers meet</span>
                </span>
                <span className="sr-only">(opens Google Maps in a new tab)</span>
              </a>
            </li>
          </ul>
        </details>
        <div>
          <button className="btn btn-soft btn-sm" onClick={() => change(b.key, (e) => ({ ...e, rest: false }), `Sessions are back at ${b.block.start}.`)}>
            <Undo2 size={16} aria-hidden="true" /> Show sessions again
          </button>
        </div>
      </div>
    )
  }

  const ids = b.options.map((o) => o.session.id)
  const lockedId = b.options.find((o) => o.locked)?.session.id
  const [first, ...backups] = b.options

  const setOrder = (next: string[], msg: string) => change(b.key, (e) => ({ ...e, order: next }), msg)
  const makeFirst = (id: string, title: string) => setOrder([id, ...ids.filter((x) => x !== id)], `“${title}” is now your 1st choice.`)
  const moveUp = (i: number) => {
    const next = [...ids]
    const [x] = next.splice(i, 1)
    next.splice(i - 1, 0, x)
    setOrder(next, `“${b.options[i].session.title}” is now your ${ordinal(i - 1)} choice.`)
  }
  const remove = (id: string, title: string) =>
    change(b.key, (e) => ({ ...e, order: ids.filter((x) => x !== id), removed: [...(e.removed ?? []), id] }), `Removed “${title}”.`)

  // "Suggest one" fills a gap with the next best session the user has not removed.
  const removed = getState().plan[b.key]?.removed ?? []
  const pool = b.ranked.filter((s) => !ids.includes(s.id))
  const next = pool.find((s) => !removed.includes(s.id)) ?? pool[0]
  const suggest = () => next && setOrder([...ids, next.id], `Added “${next.title}” as ${ids.length ? 'a backup' : 'your 1st choice'}.`)

  const add = (id: string, title: string) => {
    // A session the user picks becomes the 1st choice (2nd if a must-stay session holds 1st). Only 3 picks fit.
    const rest = ids.filter((x) => x !== lockedId)
    const next = (lockedId ? [lockedId, id, ...rest] : [id, ...rest]).slice(0, 3)
    const out = ids.find((x) => !next.includes(x))
    const outTitle = out && b.ranked.find((s) => s.id === out)?.title
    setPicking(false)
    change(b.key, (e) => ({ ...e, order: next, rest: false }), `Added “${title}” as your ${lockedId ? '2nd' : '1st'} choice.${outTitle ? ` “${outTitle}” moved out.` : ''}`)
  }

  return (
    <div className="card plan-card">
      {first ? (
        <div className="option first-opt">
          <div className="opt-head">
            <span className="rank">1st choice</span>
            <Tags s={first.session} />
            {!first.locked && (
              <span className="opt-tools">
                <button className="icon-btn plain" aria-label={`Remove ${first.session.title}`} onClick={() => remove(first.session.id, first.session.title)}>
                  <Trash2 size={18} aria-hidden="true" />
                </button>
              </span>
            )}
          </div>
          <a className="opt-title" href={`#/session/${first.session.id}`}>
            {first.session.title}
          </a>
          <VenueLine s={first.session} />
          <span className="reason">
            {first.locked ? <Lock size={14} aria-hidden="true" /> : <Sparkles size={14} aria-hidden="true" />}
            {first.reason}
          </span>
        </div>
      ) : (
        <div className="no-picks">
          <p>
            <strong>Nothing picked for this slot</strong>
          </p>
          <p className="meta">Get a suggestion, pick a session yourself, or take the slot off.</p>
        </div>
      )}

      {backups.length > 0 && (
        <ul className="backups" aria-label={`Backups at ${b.block.start}`}>
          {backups.map((o, j) => {
            const i = j + 1
            const s = o.session
            const isOpen = open === s.id
            return (
              <li key={s.id} className={`backup${isOpen ? ' open' : ''}`}>
                <button className="backup-row" aria-expanded={isOpen} onClick={() => setOpen(isOpen ? null : s.id)}>
                  <span className="rank">{ordinal(i)} choice</span>
                  <span className="backup-title">{s.title}</span>
                  <ChevronDown size={18} aria-hidden="true" className="chev" />
                </button>
                {isOpen && (
                  <div className="backup-body">
                    <div className="opt-head">
                      <Tags s={s} />
                    </div>
                    <VenueLine s={s} />
                    <span className="reason">
                      <Sparkles size={14} aria-hidden="true" />
                      {o.reason}
                    </span>
                    <div className="menu" role="group" aria-label={`Change ${s.title}`}>
                      {!lockedId && (
                        <button className="btn btn-soft btn-sm" aria-label={`Make ${s.title} your 1st choice`} onClick={() => makeFirst(s.id, s.title)}>
                          Make 1st choice
                        </button>
                      )}
                      {i === 2 && !lockedId && (
                        <button className="icon-btn" aria-label={`Move ${s.title} up to 2nd choice`} onClick={() => moveUp(i)}>
                          <ArrowUp size={18} aria-hidden="true" />
                        </button>
                      )}
                      <a className="link-btn" href={`#/session/${s.id}`}>
                        Details
                      </a>
                      <button className="icon-btn" style={{ marginLeft: 'auto' }} aria-label={`Remove ${s.title}`} onClick={() => remove(s.id, s.title)}>
                        <Trash2 size={18} aria-hidden="true" />
                      </button>
                    </div>
                  </div>
                )}
              </li>
            )
          })}
        </ul>
      )}

      <div className="block-foot">
        {ids.length < 3 && next && (
          <button className="link-btn" onClick={suggest}>
            <Sparkles size={16} aria-hidden="true" /> Suggest one
          </button>
        )}
        <button className="link-btn" onClick={() => setPicking(true)}>
          <Plus size={16} aria-hidden="true" /> Pick from this slot
        </button>
        {!lockedId && (
          <button className="link-btn quiet" onClick={() => change(b.key, (e) => ({ ...e, rest: true }), `${b.block.start} slot is off. Resting is part of CHI.`)}>
            <Moon size={16} aria-hidden="true" /> Take slot off
          </button>
        )}
      </div>

      {picking && <PickSheet b={b} prefs={prefs} ids={ids} onAdd={add} onClose={() => setPicking(false)} />}
    </div>
  )
}

/** Every session running at this time, best fit first, with search. */
function PickSheet({ b, prefs, ids, onAdd, onClose }: { b: PlannedBlock; prefs: Prefs; ids: string[]; onAdd: (id: string, title: string) => void; onClose: () => void }) {
  const [q, setQ] = useState('')
  const needle = q.trim().toLowerCase()
  const list = b.ranked.filter(
    (s) => !needle || [s.title, s.type, s.room, ...s.topics.map(topicName)].join(' ').toLowerCase().includes(needle),
  )
  return (
    <Sheet title="Pick a session" onClose={onClose}>
      <p className="meta">
        {b.day.label}, {b.block.start} to {b.block.end} · {b.ranked.length} sessions
      </p>
      <label className="search-field">
        <span className="sr-only">Search sessions at this time</span>
        <Search size={18} aria-hidden="true" />
        <input className="input" type="search" placeholder="Title, topic or room" value={q} onChange={(e) => setQ(e.target.value)} />
      </label>
      <ul className="pick-list">
        {list.map((s) => {
          const i = ids.indexOf(s.id)
          const { reason } = reasonFor(s, prefs)
          return (
            <li key={s.id}>
              <div className="pick-body">
                <span className="opt-title">{s.title}</span>
                <span className="meta">
                  {s.type} · {s.room} · {s.seats.toLocaleString('en-US')} seats
                </span>
                {/Matches|new here|presenting|Drop in/.test(reason) && <span className="reason">{reason}</span>}
              </div>
              {i >= 0 ? (
                <span className="rank">{i === 0 ? '1st choice' : 'Backup'}</span>
              ) : (
                <button className="btn btn-soft btn-sm" aria-label={`Add ${s.title}`} onClick={() => onAdd(s.id, s.title)}>
                  Add
                </button>
              )}
            </li>
          )
        })}
        {!list.length && <li className="meta">No sessions match. Try another word.</li>}
      </ul>
    </Sheet>
  )
}
