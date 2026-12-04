import { useRef, useState, type KeyboardEvent, type PointerEvent } from 'react'
import { RotateCcw, CalendarCheck, CalendarX, X, ArrowDown, ArrowUp, BatteryMedium, Coffee, GripVertical, Lock, MapPin, Moon, ArrowUpDown, Check, Share2, SlidersHorizontal, Sparkles, Trash2, Undo2, Utensils } from 'lucide-react'
import { days, durationLabel, lunch, toMin, type Session } from '../lib/data'
import { dayById, ordinal, planDay, type PlannedBlock } from '../lib/planner'
import { go, usePage } from '../lib/router'
import { editBlock, setState, useStore } from '../lib/store'
import { resolveNow } from '../lib/time'
import { BigTag, Tags, VenueLine } from '../components/ui'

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
  const tabRefs = useRef<(HTMLButtonElement | null)[]>([])

  const onTabKey = (e: KeyboardEvent, i: number) => {
    const dir = e.key === 'ArrowRight' ? 1 : e.key === 'ArrowLeft' ? -1 : 0
    const n = dir ? (i + dir + days.length) % days.length : e.key === 'Home' ? 0 : e.key === 'End' ? days.length - 1 : -1
    if (n < 0) return
    e.preventDefault()
    go(`/agenda/${days[n].id}`)
    tabRefs.current[n]?.focus()
  }

  const energyLabel = { high: 'High', medium: 'Medium', low: 'Low' }[prefs.energy]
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
      <header className="topbar">
        <div className="hello">
          <span className="eyebrow">CHI 2027 · Pittsburgh</span>
          <h1 tabIndex={-1}>My agenda</h1>
        </div>
        <a className="icon-btn" href="#/share" aria-label="Take your plan with you: image, link, WhatsApp, calendar">
          <Share2 size={20} aria-hidden="true" />
        </a>
      </header>

      <div className="toolbar">
        <a className="pref-pill pref-redo" href="#/plan">
          <RotateCcw size={16} aria-hidden="true" />
          Redo my plan
        </a>
        <a className="pref-pill" href="#/plan">
          <SlidersHorizontal size={16} aria-hidden="true" />
          {prefs.topics.length} topics
        </a>
        <a className="pref-pill" href="#/plan">
          <BatteryMedium size={16} aria-hidden="true" />
          {energyLabel}<span className="sr-only"> energy</span>
        </a>
        <a className="pref-pill" href="#/plan">
          <Moon size={16} aria-hidden="true" />
          Breaks {prefs.planBreak ? 'on' : 'off'}
        </a>
      </div>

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
          <Sparkles size={18} aria-hidden="true" />
          <p>
            <strong>Here&rsquo;s your tentative plan.</strong> Reorder, swap or remove anything, or redo it from the top.
          </p>
          <button className="icon-btn" onClick={() => setState((s) => ({ ...s, planFresh: false }))} aria-label="Dismiss">
            <X size={18} aria-hidden="true" />
          </button>
        </div>
      )}

      <section id="day-panel" role="tabpanel" aria-labelledby={`tab-${day.id}`}>
        <h2 className="sr-only">{day.label}</h2>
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
            <Slot key={b.key} b={b} isNow={day.id === todayId && toMin(b.block.start) <= now.minutes && now.minutes < toMin(b.block.end)} onChange={setAnnounce} />
          ))}
        </ol>
        )}
      </section>
      <p className="sr-only" aria-live="polite" role="status">
        {announce}
      </p>
    </main>
  )
}

function Slot({ b, isNow, onChange }: { b: PlannedBlock; isNow: boolean; onChange: (msg: string) => void }) {
  return (
    <li className="slot">
      <p className="slot-time">
        {b.block.start} <span className="to">to {b.block.end}</span>
        {isNow && <span className="now">Now</span>}
      </p>
      {b.block.kind === 'session' ? <SessionBlock b={b} onChange={onChange} /> : <PauseBlock b={b} />}
    </li>
  )
}

function PauseBlock({ b }: { b: PlannedBlock }) {
  const isLunch = b.block.kind === 'lunch'
  const isEvening = b.block.kind === 'evening'
  return (
    <>
      {!isEvening && (
        <div className="pause">
          {isLunch ? <Utensils size={18} aria-hidden="true" /> : <Coffee size={18} aria-hidden="true" />}
          <span style={{ flex: 1 }}>
            <span className="pause-title">{b.block.title}</span>
            <span className="meta" style={{ display: 'block', fontSize: '0.875rem' }}>
              {isLunch ? `Lunch boxes at ${lunch.where}, or eat out` : 'Coffee and snacks in every hall'}
            </span>
            <a className="pause-link" href={isLunch ? '#/map/lunch' : '#/map/coffee'}>
              <MapPin size={14} aria-hidden="true" /> {isLunch ? 'Find the lunch desk' : 'Find coffee'} on the site map
            </a>
          </span>
          <span className="chip">{durationLabel(b.block)}</span>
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
        <span className="meta" style={{ display: 'inline-flex', gap: 4, alignItems: 'center', fontSize: '0.8125rem' }}>
          <Lock size={13} aria-hidden="true" /> Stays in your plan
        </span>
      </div>
      <a className="opt-title" href={`#/session/${s.id}`}>
        {s.title}
      </a>
      <VenueLine s={s} />
    </div>
  )
}

function SessionBlock({ b, onChange }: { b: PlannedBlock; onChange: (msg: string) => void }) {
  const [editing, setEditing] = useState(false)
  const [drag, setDrag] = useState<{ from: number; over: number } | null>(null)
  const listRef = useRef<HTMLUListElement>(null)

  if (b.plenary) {
    const s = b.plenary
    return (
      <div className="card card-big tap-card">
        <div className="card-head">
          <BigTag s={s} />
          <span className="meta" style={{ display: 'inline-flex', gap: 4, alignItems: 'center', fontSize: '0.8125rem' }}>
            <Lock size={13} aria-hidden="true" /> Stays in your plan
          </span>
        </div>
        <a className="opt-title" href={`#/session/${s.id}`} style={{ fontSize: '1.125rem' }}>
          {s.title}
        </a>
        <p className="meta">{s.type} · everyone together</p>
        <VenueLine s={s} />
      </div>
    )
  }

  if (b.rest) {
    return (
      <div className="rest-card">
        <div className="card-head">
          <span className="icon-circle" aria-hidden="true">
            <Moon size={20} />
          </span>
        </div>
        <h3>{b.autoRest ? 'A break, planned for you' : 'Time to rest'}</h3>
        <p className="meta">Resting is part of CHI. We&rsquo;ll send you a 2-minute summary of what you skip.</p>
        <div>
          <button
            className="btn btn-soft btn-sm"
            onClick={() => {
              editBlock(b.key, (e) => ({ ...e, rest: false }))
              onChange(`Sessions are back at ${b.block.start}.`)
            }}
          >
            <Undo2 size={16} aria-hidden="true" /> Show sessions again
          </button>
        </div>
      </div>
    )
  }

  const ids = b.options.map((o) => o.session.id)
  const mustStay = b.options.some((o) => o.locked)

  const move = (from: number, to: number) => {
    if (to < 0 || to >= ids.length || from === to) return
    const next = [...ids]
    const [x] = next.splice(from, 1)
    next.splice(to, 0, x)
    editBlock(b.key, (e) => ({ ...e, order: next }))
    onChange(`${b.options[from].session.title} is now your ${ordinal(to)} choice.`)
  }
  const remove = (i: number) => {
    const s = b.options[i].session
    editBlock(b.key, (e) => ({ ...e, removed: [...(e.removed ?? []), s.id], order: (e.order ?? ids).filter((x) => x !== s.id) }))
    onChange(`Removed ${s.title}. The next best option moved up.`)
  }

  // Pointer drag on the handle. Buttons in the menu do the same without dragging.
  const onDown = (e: PointerEvent, i: number) => {
    ;(e.target as HTMLElement).setPointerCapture(e.pointerId)
    setDrag({ from: i, over: i })
  }
  const onMove = (e: PointerEvent) => {
    if (!drag || !listRef.current) return
    const items = [...listRef.current.children] as HTMLElement[]
    let over = items.length - 1
    for (let i = 0; i < items.length; i++) {
      const r = items[i].getBoundingClientRect()
      if (e.clientY < r.top + r.height / 2) {
        over = i
        break
      }
    }
    if (over !== drag.over) setDrag({ ...drag, over })
  }
  const onUp = () => {
    if (drag) move(drag.from, drag.over)
    setDrag(null)
  }

  return (
    <div className="card">
      <ul className="option-list" ref={listRef} aria-label={`Options at ${b.block.start}`}>
        {b.options.map((o, i) => {
          const s = o.session
          return (
            <li
              key={s.id}
              className={`option tap-card${drag?.from === i ? ' dragging' : ''}${drag && drag.over === i && drag.from !== i ? ' drop-target' : ''}`}
            >
              <div className="opt-head">
                <span className="rank">{ordinal(i)} choice</span>
                <Tags s={s} />
                {editing && (
                  <span className="opt-tools">
                    <span
                      className="icon-btn plain handle"
                      aria-hidden="true"
                      title="Drag to reorder"
                      onPointerDown={(e) => onDown(e, i)}
                      onPointerMove={onMove}
                      onPointerUp={onUp}
                      onPointerCancel={() => setDrag(null)}
                    >
                      <GripVertical size={20} />
                    </span>
                  </span>
                )}
              </div>
              <a className="opt-title" href={`#/session/${s.id}`}>
                {s.title}
              </a>
              <VenueLine s={s} />
              <span className="reason">
                {o.locked ? <Lock size={14} aria-hidden="true" /> : <Sparkles size={14} aria-hidden="true" />}
                {o.reason}
              </span>
              {editing && (
                <div className="menu" role="group" aria-label={`Change ${s.title}`}>
                  <button className="btn btn-soft btn-sm" disabled={i === 0} onClick={() => move(i, i - 1)}>
                    <ArrowUp size={16} aria-hidden="true" /> Up
                  </button>
                  <button className="btn btn-soft btn-sm" disabled={i === b.options.length - 1} onClick={() => move(i, i + 1)}>
                    <ArrowDown size={16} aria-hidden="true" /> Down
                  </button>
                  {o.locked ? (
                    <span className="meta" style={{ fontSize: '0.875rem', alignSelf: 'center' }}>Stays in your plan</span>
                  ) : (
                    <button className="btn btn-soft btn-sm" onClick={() => remove(i)}>
                      <Trash2 size={16} aria-hidden="true" /> Remove
                    </button>
                  )}
                </div>
              )}
            </li>
          )
        })}
      </ul>
      <div className="block-foot">
        <button className="link-btn" aria-expanded={editing} aria-label={editing ? `Done reordering ${b.block.start}` : `Reorder options at ${b.block.start}`} onClick={() => setEditing(!editing)}>
          {editing ? <Check size={16} aria-hidden="true" /> : <ArrowUpDown size={16} aria-hidden="true" />}
          {editing ? 'Done' : 'Reorder'}
        </button>
        {!mustStay && !editing && (
          <button
            className="link-btn"
            onClick={() => {
              editBlock(b.key, (e) => ({ ...e, rest: true }))
              onChange(`${b.block.start} is now a break. Resting is part of CHI.`)
            }}
          >
            <Moon size={16} aria-hidden="true" /> Make it a break
          </button>
        )}
      </div>
    </div>
  )
}
