import { RotateCcw, UserRound, UsersRound, ScanLine, QrCode, ArrowRight, Coffee, Sparkles, Utensils, ChevronRight } from 'lucide-react'
import { days, isSmall, lunch, sessions, type Session, type Day } from '../lib/data'
import { dayById, firstChoice, planDay } from '../lib/planner'
import { usePage } from '../lib/router'
import { resetAll, setState, useStore } from '../lib/store'
import { useCallback, useState } from 'react'
import { Sheet } from '../components/Sheet'
import { inLabel, prettyDate, resolveNow, type Now } from '../lib/time'
import { DemoClock } from '../components/DemoClock'
import BeforeChi from './HomeBefore'
import { Stories } from '../components/Stories'
import { Avatar, BigTag, NewcomerTag, SmallRoomWarning, Tags, VenueChips } from '../components/ui'

const blockOf = (s: Session) => dayById(s.day).blocks.find((b) => b.id === s.block)!

export const blockOfSession = blockOf

export default function Home() {
  usePage('Home')
  const demoTime = useStore((s) => s.demoTime)
  const card = useStore((s) => s.card)
  const photo = useStore((s) => s.photo)
  const now = resolveNow(demoTime)
  const firstName = card.name.trim().split(' ')[0] || 'there'

  return (
    <main id="main" className="page">
      <p className="brand" aria-label="Span">
        <span className="brand-mark" aria-hidden="true" />
        Span
      </p>
      <header className="home-head">
        <a className="me-link" href="#/me" aria-label={card.name ? `My profile, ${card.name}` : 'My profile'}>
          {photo ? (
            <img className="me-icon me-photo" src={photo} alt="" />
          ) : (
            <span className="me-icon" aria-hidden="true">
              <UserRound size={20} />
            </span>
          )}
        </a>
        <h1 tabIndex={-1} className="me-text">
          Hello {firstName}
        </h1>
        <span className="state-chip">
          <DemoClock now={now} />
        </span>
      </header>

      {now.phase === 'during' && <Stories />}
      {now.phase !== 'before' && <ScanHero />}
      {now.phase === 'during' && <BadgeAlert />}

      {now.phase === 'before' && <BeforeChi />}
      {now.phase === 'during' && <DuringChi now={now} />}
      {now.phase === 'after' && (
        <section className="card">
          <h2>Thanks for coming to CHI 2027</h2>
          <p className="meta">Your saved people and notes stay on this phone.</p>
        </section>
      )}
      <ResetDemo />
      <p className="footnote">Demo data. The CHI 2027 programme is not out yet.</p>
    </main>
  )
}

function ScanHero() {
  return (
    <section className="scan-hero dark" aria-labelledby="scan-title">
      <h2 id="scan-title" className="scan-title">
        <span className="scan-icon" aria-hidden="true">
          <UsersRound size={20} />
        </span>
        Scan to network
      </h2>
      <nav className="scanner-switch home-switch" aria-label="Scan to network">
        <a href="#/scan/camera" className="on">
          <ScanLine size={18} aria-hidden="true" /> Scan
        </a>
        <a href="#/scan/code">
          <QrCode size={18} aria-hidden="true" /> My code
        </a>
      </nav>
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
      <p>3 people scanned your badge. Take a look</p>
      <ChevronRight size={20} aria-hidden="true" />
    </a>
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
          <VenueChips s={nextSession} noWarn={isSmall(nextSession)} />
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
              Today, {blockOf(big).start}
            </span>
            <BigTag />
          </div>
          <a className="opt-title" href={`#/session/${big.id}`} style={{ fontSize: '1.125rem' }}>
            {big.title}
          </a>
          <p className="meta">{big.room}</p>
        </section>
      )}

      {newcomer && (
        <section className="card card-new" aria-labelledby="new-title">
          <div className="card-head">
            <span className="kicker" id="new-title">
              {newcomer.s.day === day.id ? 'Today' : dayById(newcomer.s.day).short}, {blockOf(newcomer.s).start}
            </span>
            <NewcomerTag />
          </div>
          <a className="opt-title" href={`#/session/${newcomer.s.id}`} style={{ fontSize: '1.125rem' }}>
            {newcomer.s.title}
          </a>
          <p className="meta">{newcomer.s.room}. {newcomer.s.summary}</p>
        </section>
      )}

      {showLunch && (
        <section className="card" aria-labelledby="lunch-title">
          <div className="card-head">
            <span className="kicker" id="lunch-title">
              Lunch, 12:45
            </span>
            <Utensils size={20} aria-hidden="true" color="var(--ink-3)" />
          </div>
          <p className="opt-title" style={{ fontSize: '1.125rem' }}>
            Lunch boxes at the {lunch.where}
          </p>
          <p className="meta">Buy one there on the day.</p>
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

/** Clears everything and goes back to an empty Day 0, for demos. */
function ResetDemo() {
  const [open, setOpen] = useState(false)
  const close = useCallback(() => setOpen(false), [])
  return (
    <>
      <button className="btn btn-soft btn-block reset-btn" onClick={() => setOpen(true)} aria-haspopup="dialog">
        <RotateCcw size={18} aria-hidden="true" /> Reset and start over
      </button>
      {open && (
        <Sheet title="Start over?" onClose={close}>
          <p className="meta">This clears your profile, photo, plan, contributions, checklist and saved people on this phone, and takes you back to Day 0.</p>
          <div className="sheet-actions">
            <button className="btn btn-soft" onClick={close}>
              Cancel
            </button>
            <button
              className="btn btn-dark"
              onClick={() => {
                resetAll()
                setState((s) => ({ ...s, demoTime: 'before' }))
                close()
                window.scrollTo(0, 0)
                document.querySelector<HTMLElement>('main h1')?.focus()
              }}
            >
              Reset
            </button>
          </div>
        </Sheet>
      )}
    </>
  )
}
