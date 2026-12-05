import { useState } from 'react'
import { Mascot } from '../components/Mascot'
import { ChevronLeft } from 'lucide-react'
import { sessions, type Session } from '../lib/data'
import { dayById } from '../lib/planner'
import { go, usePage } from '../lib/router'
import { DayTabs } from '../components/DayTabs'
import { Tags } from '../components/ui'

/** Filter groups, following the CHI 2027 tracks (papers, journals, panels, posters, interactive demos, meet-ups...). */
const FILTERS: { id: string; label: string; test: (s: Session) => boolean }[] = [
  { id: 'papers', label: 'Papers', test: (s) => s.type === 'Papers' },
  { id: 'journals', label: 'Journals', test: (s) => s.type === 'Journals' },
  { id: 'panels', label: 'Panels', test: (s) => s.type === 'Panel' },
  { id: 'demos', label: 'Interactive demos', test: (s) => s.type === 'Interactive demos' },
  { id: 'posters', label: 'Posters', test: (s) => s.type === 'Posters' },
  { id: 'keynotes', label: 'Keynotes and awards', test: (s) => s.type === 'Keynote' || s.type === 'Awards' },
  { id: 'new', label: 'For newcomers', test: (s) => s.newcomer },
  { id: 'meetups', label: 'Meet-ups', test: (s) => s.type === 'Meet-up' },
  { id: 'social', label: 'Receptions', test: (s) => s.type === 'Reception' || s.type === 'Posters' },
  { id: 'src', label: 'Student research', test: (s) => s.type === 'Student research competition' },
]

export default function Schedule({ dayId }: { dayId?: string }) {
  const day = dayById(dayId ?? 'mon')
  usePage(`Full schedule, ${day.label}`)
  const [on, setOn] = useState<string[]>([])

  const start = (s: Session) => day.blocks.find((b) => b.id === s.block)?.start ?? ''
  const list = sessions
    .filter((s) => s.day === day.id)
    .filter((s) => !on.length || FILTERS.some((f) => on.includes(f.id) && f.test(s)))
    .sort((a, b) => start(a).localeCompare(start(b)))

  const toggle = (id: string) => setOn((x) => (x.includes(id) ? x.filter((y) => y !== id) : [...x, id]))

  return (
    <main id="main" className="page">
      <div>
        <a className="back" href="#/">
          <ChevronLeft size={20} aria-hidden="true" /> Home
        </a>
        <h1 tabIndex={-1}>Full schedule</h1>
      </div>

      <DayTabs current={day.id} onPick={(id) => go(`/schedule/${id}`)} panelId="sched-panel" />

      <div className="filter-row" role="group" aria-label="Filter by type">
        <span className="filter-wrap">
          <button className="filter" aria-pressed={!on.length} onClick={() => setOn([])}>
            All
          </button>
        </span>
        {FILTERS.map((f) => (
          <span className="filter-wrap" key={f.id}>
            <button className="filter" aria-pressed={on.includes(f.id)} onClick={() => toggle(f.id)}>
              {f.label}
            </button>
          </span>
        ))}
      </div>

      <section id="sched-panel" role="tabpanel" aria-labelledby={`tab-${day.id}`} className="section">
        <p className="meta" aria-live="polite">
          {list.length} {list.length === 1 ? 'item' : 'items'} on {day.label}
        </p>
        {list.length === 0 ? (
          <div className="card empty">
            <Mascot pose="search" size={124} className="empty-mascot" />
            <p>Nothing of this type on {day.short}. Try another day or filter.</p>
          </div>
        ) : (
          <ul className="sched-list">
            {list.map((s) => (
              <li key={s.id} className="sched-item">
                <span className="sched-time">{start(s)}</span>
                <span className="sched-body">
                  <Tags s={s} />
                  <a className="opt-title" href={`#/session/${s.id}`}>
                    {s.title}
                  </a>
                  <span className="meta" style={{ fontSize: '0.875rem' }}>
                    {s.type} · {s.room}
                  </span>
                </span>
              </li>
            ))}
          </ul>
        )}
      </section>
      <p className="footnote">Demo data. The CHI 2027 programme is not out yet.</p>
    </main>
  )
}
