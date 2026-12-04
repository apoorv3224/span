import { ArrowRight, Check, Clock, Coffee, ScanLine, QrCode, Sparkles, Train, Utensils, ChevronRight } from 'lucide-react'
import { days, isSmall, lunch, sessions, type Session, type Day } from '../lib/data'
import { dayById, firstChoice, planDay } from '../lib/planner'
import { usePage } from '../lib/router'
import { setState, useStore } from '../lib/store'
import { greeting, inLabel, prettyDate, resolveNow, type Now } from '../lib/time'
import { DemoClock } from '../components/DemoClock'
import { Avatar, BigTag, NewcomerTag, SmallRoomWarning, Tags, VenueChips } from '../components/ui'

const blockOf = (s: Session) => dayById(s.day).blocks.find((b) => b.id === s.block)!

export default function Home() {
  usePage('Home')
  const demoTime = useStore((s) => s.demoTime)
  const card = useStore((s) => s.card)
  const now = resolveNow(demoTime)
  const firstName = card.name.split(' ')[0]

  return (
    <main id="main" className="page">
      <header className="topbar">
        <div className="hello">
          <DemoClock now={now} />
          <h1 tabIndex={-1}>
            {greeting(now.minutes)}, {firstName}
          </h1>
        </div>
      </header>

      <ScanHero />
      <BadgeAlert />

      {now.phase === 'before' && <BeforeChi />}
      {now.phase === 'during' && <DuringChi now={now} />}
      {now.phase === 'after' && (
        <section className="card">
          <h2>Thanks for coming to CHI 2027</h2>
          <p className="meta">Your saved people and notes stay on this phone.</p>
        </section>
      )}
      <p className="footnote">Demo data. The CHI 2027 programme is not out yet.</p>
    </main>
  )
}

function ScanHero() {
  return (
    <section className="scan-hero dark" aria-labelledby="scan-title">
      <div className="scan-row">
        <div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: 6 }}>
          <h2 id="scan-title">Scan to network</h2>
          <p>Swap cards in one scan. Nothing leaves your phone.</p>
        </div>
        <div className="qr-tile" aria-hidden="true">
          <QrCode size={60} strokeWidth={1.6} />
        </div>
      </div>
      <div className="scan-actions">
        <a className="btn btn-light" href="#/scan/code">
          <QrCode size={18} aria-hidden="true" />
          My code
        </a>
        <a className="btn btn-ghost-dark" href="#/scan/camera">
          <ScanLine size={18} aria-hidden="true" />
          Scan
        </a>
      </div>
    </section>
  )
}

function BadgeAlert() {
  const names = ['Amara Okafor', 'Lukas Becker', 'Mei Chen']
  return (
    <a className="alert" href="#/saved" style={{ textDecoration: 'none' }}>
      <span className="avatars">
        {names.map((n, i) => (
          <Avatar key={n} name={n} i={i} />
        ))}
      </span>
      <p>3 people scanned your badge. Save them?</p>
      <ChevronRight size={20} aria-hidden="true" />
    </a>
  )
}

/* ---------------- The day before CHI ---------------- */

const CHECKLIST = [
  { id: 'id', label: 'Photo ID or passport' },
  { id: 'qr', label: 'Registration QR on your phone' },
  { id: 'badge', label: 'Collect your badge early, from 07:30' },
  { id: 'power', label: 'Charger and power bank' },
  { id: 'jacket', label: 'A light jacket (rooms run cold)' },
]

function BeforeChi() {
  const done = useStore((s) => s.checklist)
  const count = CHECKLIST.filter((c) => done.includes(c.id)).length
  const toggle = (id: string) =>
    setState((s) => ({ ...s, checklist: s.checklist.includes(id) ? s.checklist.filter((x) => x !== id) : [...s.checklist, id] }))
  const newcomer = sessions
    .filter((s) => s.newcomer)
    .sort((a, b) => days.findIndex((d) => d.id === a.day) - days.findIndex((d) => d.id === b.day) || blockOf(a).start.localeCompare(blockOf(b).start))

  return (
    <>
      <section className="card" aria-labelledby="pack-title">
        <div className="card-head">
          <h2 id="pack-title">Ready for tomorrow?</h2>
          <span className="meta" aria-live="polite">
            {count} of {CHECKLIST.length}
          </span>
        </div>
        <div className="progress" aria-hidden="true">
          <i style={{ width: `${(count / CHECKLIST.length) * 100}%` }} />
        </div>
        <ul className="check-list">
          {CHECKLIST.map((c) => {
            const on = done.includes(c.id)
            return (
              <li key={c.id}>
                <button className="check" aria-pressed={on} onClick={() => toggle(c.id)}>
                  <span className="box" aria-hidden="true">
                    {on && <Check size={16} strokeWidth={3} />}
                  </span>
                  <span className="label">{c.label}</span>
                </button>
              </li>
            )
          })}
        </ul>
      </section>

      <section className="card" aria-labelledby="getthere-title">
        <div className="card-head">
          <h2 id="getthere-title">Getting there tomorrow</h2>
          <Train size={22} aria-hidden="true" color="var(--ink-3)" />
        </div>
        <p>
          <strong>David L. Lawrence Convention Center</strong>
          <br />
          <span className="meta">1000 Fort Duquesne Blvd, Pittsburgh</span>
        </p>
        <div className="meta-row">
          <span>
            <Clock size={16} aria-hidden="true" /> Badges from 07:30, Hall A
          </span>
          <span>Keynote 09:00</span>
        </div>
        <p className="meta">From downtown hotels it&rsquo;s about a 10 minute walk. From the airport, take the 28X bus (about 45 min).</p>
      </section>

      <section className="section" aria-labelledby="newweek-title">
        <div className="section-head">
          <h2 id="newweek-title">For newcomers this week</h2>
          <NewcomerTag />
        </div>
        <div className="card">
        <ul className="hl-list">
          {newcomer.map((s) => {
            const b = blockOf(s)
            return (
              <li key={s.id}>
                <span style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: 4 }}>
                  <a className="opt-title" href={`#/session/${s.id}`}>
                    {s.title}
                  </a>
                  <span className="meta" style={{ fontSize: '0.875rem' }}>
                    {dayById(s.day).short} {b.start}, {s.room}
                  </span>
                </span>
              </li>
            )
          })}
        </ul>
        </div>
      </section>
    </>
  )
}

/* ---------------- During CHI ---------------- */

function DuringChi({ now }: { now: Now }) {
  const prefs = useStore((s) => s.prefs)
  const plan = useStore((s) => s.plan)
  const day = days[now.dayIndex]
  const blocks = planDay(day, prefs, plan)

  // Next session block that hasn't started, with something in it
  const next = blocks.find((b) => b.block.kind === 'session' && toMin(b.block.start) > now.minutes - 5 && firstChoice(b))
  const nextSession = next && firstChoice(next)
  const restNext = blocks.find((b) => b.block.kind === 'session' && toMin(b.block.start) > now.minutes - 5)

  const big = sessions.find((s) => s.day === day.id && s.bigMoment && toMin(blockOf(s).end) > now.minutes)
  const newcomer = findNewcomer(day, now)
  const showLunch = now.minutes < toMin('14:15')
  // Each day's highlights describe the day before
  const yesterday = now.dayIndex > 0 ? day : undefined

  return (
    <>
      {restNext?.rest && restNext !== next && (
        <section className="rest-card">
          <h2>Free block at {restNext.block.start}</h2>
          <p className="meta">Resting is part of CHI. We&rsquo;ll send you a 2-minute summary of what you skip.</p>
        </section>
      )}

      {next && nextSession && (
        <section className="card" aria-labelledby="soon-title">
          <div className="card-head">
            <span className="kicker" id="soon-title">
              Starts {inLabel(toMin(next.block.start) - now.minutes)}
            </span>
            <span className="meta" style={{ fontWeight: 600, color: 'var(--ink)' }}>
              {next.block.start} to {next.block.end}
            </span>
          </div>
          <Tags s={nextSession} />
          <a className="opt-title" href={`#/session/${nextSession.id}`} style={{ fontSize: '1.25rem', letterSpacing: '-0.015em' }}>
            {nextSession.title}
          </a>
          <VenueChips s={nextSession} />
          {isSmall(nextSession) && <SmallRoomWarning />}
          {next.options[0] && (
            <p className="reason">
              <Sparkles size={15} aria-hidden="true" /> Your 1st choice. {next.options[0].reason}
            </p>
          )}
          <a className="btn btn-dark btn-block" href={`#/agenda/${day.id}`}>
            See today&rsquo;s plan <ArrowRight size={18} aria-hidden="true" />
          </a>
        </section>
      )}

      {big && (
        <section className="card card-big" aria-labelledby="big-title">
          <div className="card-head">
            <span className="kicker" id="big-title">
              Today&rsquo;s big moment
            </span>
            <BigTag />
          </div>
          <a className="opt-title" href={`#/session/${big.id}`} style={{ fontSize: '1.125rem' }}>
            {big.title}
          </a>
          <div className="meta-row">
            <span>
              <Clock size={16} aria-hidden="true" /> {blockOf(big).start}
            </span>
            <span>{big.room}</span>
          </div>
        </section>
      )}

      {newcomer && (
        <section className="card card-new" aria-labelledby="new-title">
          <div className="card-head">
            <span className="kicker" id="new-title">
              {newcomer.s.day === day.id ? 'Today for newcomers' : `${dayById(newcomer.s.day).short} for newcomers`}
            </span>
            <NewcomerTag />
          </div>
          <a className="opt-title" href={`#/session/${newcomer.s.id}`} style={{ fontSize: '1.125rem' }}>
            {newcomer.s.title}
          </a>
          <div className="meta-row">
            <span>
              <Clock size={16} aria-hidden="true" /> {blockOf(newcomer.s).start}
            </span>
            <span>{newcomer.s.room}</span>
          </div>
          <p className="meta">{newcomer.s.summary}</p>
        </section>
      )}

      {showLunch && (
        <section className="card" aria-labelledby="lunch-title">
          <div className="card-head">
            <h2 id="lunch-title">Lunch, 12:45</h2>
            <Utensils size={22} aria-hidden="true" color="var(--ink-3)" />
          </div>
          <p>
            <strong>Lunch boxes</strong> at the {lunch.where}. Buy one there on the day.
          </p>
          <p className="meta">Or eat out: {lunch.nearby.join(', or ')}.</p>
        </section>
      )}

      {yesterday && yesterday.highlights.length > 0 && (
        <section className="section" aria-labelledby="hl-title">
          <h2 id="hl-title">Yesterday&rsquo;s highlights</h2>
          <div className="card">
          <ol className="hl-list">
            {yesterday.highlights.map((h, i) => (
              <li key={h}>
                <span className="hl-num" aria-hidden="true">
                  {i + 1}
                </span>
                <span>{h}</span>
              </li>
            ))}
          </ol>
          </div>
        </section>
      )}

      {!next && !big && (
        <section className="card">
          <Coffee size={22} aria-hidden="true" />
          <h2>That&rsquo;s it for today</h2>
          <p className="meta">See tomorrow in your agenda, {prettyDate(day.date)}.</p>
        </section>
      )}
    </>
  )
}

function findNewcomer(day: Day, now: Now) {
  const later = sessions
    .filter((s) => s.newcomer)
    .map((s) => ({ s, di: days.findIndex((d) => d.id === s.day), t: toMin(blockOf(s).start) }))
    .filter((x) => x.di > now.dayIndex || (x.di === now.dayIndex && x.t > now.minutes - 10))
    .sort((a, b) => a.di - b.di || a.t - b.t)
  void day
  return later[0]
}

function toMin(hhmm: string) {
  const [h, m] = hhmm.split(':').map(Number)
  return h * 60 + m
}
