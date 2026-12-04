import { useRef, useState, type KeyboardEvent, type PointerEvent } from 'react'
import { ArrowDown, ArrowUp, BatteryMedium, Coffee, GripVertical, Lock, MoreHorizontal, Moon, Share2, SlidersHorizontal, Sparkles, Trash2, Undo2, Utensils, X } from 'lucide-react'
import { days, durationLabel, lunch, toMin, type Session } from '../lib/data'
import { dayById, ordinal, planDay, type PlannedBlock } from '../lib/planner'
import { go, usePage } from '../lib/router'
import { editBlock, useStore } from '../lib/store'
import { resolveNow } from '../lib/time'
import { BigTag, Tags, VenueChips } from '../components/ui'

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
        <a className="pref-pill" href="#/plan">
          <SlidersHorizontal size={16} aria-hidden="true" />
          {prefs.topics.length} topics
        </a>
        <a className="pref-pill" href="#/plan">
          <BatteryMedium size={16} aria-hidden="true" />
          {energyLabel} energy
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
              {d.short}
              <strong>{d.date.slice(8)}</strong>
              {d.id === todayId && <span className="today-dot" aria-label="today" />}
            </button>
          )
        })}
      </div>

      <section id="day-panel" role="tabpanel" aria-labelledby={`tab-${day.id}`}>
        <h2 className="sr-only">{day.label}</h2>
        <ol className="timeline">
          {blocks.map((b) => (
            <Slot key={b.key} b={b} isNow={day.id === todayId && toMin(b.block.start) <= now.minutes && now.minutes < toMin(b.block.end)} onChange={setAnnounce} />
          ))}
        </ol>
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
            {isLunch && (
              <span className="meta" style={{ display: 'block', fontSize: '0.875rem' }}>
                Lunch boxes at {lunch.where}, or eat out
              </span>
            )}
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
    <div className={`card ${s.bigMoment ? 'card-big' : 'card-new'}`}>
      <div className="card-head">
        <Tags s={s} />
        <span className="meta" style={{ display: 'inline-flex', gap: 4, alignItems: 'center', fontSize: '0.8125rem' }}>
          <Lock size={13} aria-hidden="true" /> Stays in your plan
        </span>
      </div>
      <a className="opt-title" href={`#/session/${s.id}`}>
        {s.title}
      </a>
      <VenueChips s={s} compact />
    </div>
  )
}

function SessionBlock({ b, onChange }: { b: PlannedBlock; onChange: (msg: string) => void }) {
  const [menu, setMenu] = useState<string | null>(null)
  const [drag, setDrag] = useState<{ from: number; over: number } | null>(null)
  const listRef = useRef<HTMLUListElement>(null)

  if (b.plenary) {
    const s = b.plenary
    return (
      <div className="card card-big">
        <div className="card-head">
          <BigTag />
          <span className="meta" style={{ display: 'inline-flex', gap: 4, alignItems: 'center', fontSize: '0.8125rem' }}>
            <Lock size={13} aria-hidden="true" /> Stays in your plan
          </span>
        </div>
        <a className="opt-title" href={`#/session/${s.id}`} style={{ fontSize: '1.125rem' }}>
          {s.title}
        </a>
        <p className="meta">{s.type} · everyone together</p>
        <VenueChips s={s} compact />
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
    setMenu(null)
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
          const open = menu === s.id
          return (
            <li
              key={s.id}
              className={`option${drag?.from === i ? ' dragging' : ''}${drag && drag.over === i && drag.from !== i ? ' drop-target' : ''}`}
            >
              <div className="opt-head">
                <span className="rank">{ordinal(i)} choice</span>
                <Tags s={s} />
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
                  <button
                    className="icon-btn plain"
                    aria-expanded={open}
                    aria-label={open ? `Close options for ${s.title}` : `Reorder or remove ${s.title}`}
                    onClick={() => setMenu(open ? null : s.id)}
                  >
                    {open ? <X size={20} aria-hidden="true" /> : <MoreHorizontal size={20} aria-hidden="true" />}
                  </button>
                </span>
              </div>
              <a className="opt-title" href={`#/session/${s.id}`}>
                {s.title}
              </a>
              {i === 0 ? (
                <VenueChips s={s} compact />
              ) : (
                <span className="meta" style={{ fontSize: '0.875rem' }}>
                  {s.room} · {s.seats} seats · {s.walkMin} min walk
                </span>
              )}
              <span className="reason">
                {o.locked ? <Lock size={14} aria-hidden="true" /> : <Sparkles size={14} aria-hidden="true" />}
                {o.reason}
              </span>
              {open && (
                <div className="menu" role="group" aria-label={`Change ${s.title}`}>
                  <button className="btn btn-soft btn-sm" disabled={i === 0} onClick={() => move(i, i - 1)}>
                    <ArrowUp size={16} aria-hidden="true" /> Move up
                  </button>
                  <button className="btn btn-soft btn-sm" disabled={i === b.options.length - 1} onClick={() => move(i, i + 1)}>
                    <ArrowDown size={16} aria-hidden="true" /> Move down
                  </button>
                  {o.locked ? (
                    <span className="meta" style={{ fontSize: '0.875rem', alignSelf: 'center' }}>This one stays in your plan</span>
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
      {!mustStay && (
        <div className="block-foot">
          <span className="meta" style={{ fontSize: '0.875rem' }}>
            {b.options.length} options
          </span>
          <button
            className="link-btn"
            onClick={() => {
              editBlock(b.key, (e) => ({ ...e, rest: true }))
              onChange(`${b.block.start} is now a break. Resting is part of CHI.`)
            }}
          >
            <Moon size={16} aria-hidden="true" /> Make it a break
          </button>
        </div>
      )}
    </div>
  )
}
