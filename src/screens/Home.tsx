import { CalendarCheck, Moon, Sprout, Star, X, Award, CalendarRange, Map, MessagesSquare, RotateCcw, UserRound, UsersRound, ScanLine, QrCode, ArrowRight, Coffee, Sparkles, Utensils, ChevronRight } from 'lucide-react'
import { days, isSmall, lunch, sessions, type Session } from '../lib/data'
import { dayById, firstChoice, planDay } from '../lib/planner'
import { usePage } from '../lib/router'
import { resetAll, setState, useStore } from '../lib/store'
import { useCallback, useState, type ReactNode } from 'react'
import { Sheet } from '../components/Sheet'
import { inLabel, prettyDate, resolveNow, type Now } from '../lib/time'
import { DemoClock } from '../components/DemoClock'
import BeforeChi, { DiscordSheet } from './HomeBefore'
import { Stories } from '../components/Stories'
import { SCANNED_ME } from './Saved'
import { Avatar, SmallRoomWarning, Tags, VenueChips } from '../components/ui'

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

      {now.phase === 'during' && <DayTitle now={now} />}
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
  const closed = useStore((s) => s.badgeAlertClosed)
  const people = useStore((s) => s.people)
  const pending = SCANNED_ME.filter((c) => !people.some((p) => p.name === c.name))
  if (closed || pending.length === 0) return null
  return (
    <div className="alert">
      <a className="alert-main" href="#/saved">
        <span className="avatars">
          {pending.map((c, i) => (
            <Avatar key={c.name} name={c.name} i={i} />
          ))}
        </span>
        <p>
          {pending.length} {pending.length === 1 ? 'person' : 'people'} scanned your badge. Take a look
        </p>
        <ChevronRight size={20} aria-hidden="true" />
      </a>
      <button className="alert-x" onClick={() => setState((s) => ({ ...s, badgeAlertClosed: true }))} aria-label="Dismiss. You can still find them in Saved">
        <X size={18} aria-hidden="true" />
      </button>
    </div>
  )
}

/* ---------------- During CHI ---------------- */

/** "Day 2 of CHI", in the same style as the countdown before CHI. */
function DayTitle({ now }: { now: Now }) {
  const n = now.dayIndex + 1
  const day = days[now.dayIndex]
  const left = days.length - n
  return (
    <section className="countdown" aria-label={`Day ${n} of CHI 2027, ${prettyDate(day.date)}`}>
      <div className="countdown-main" aria-hidden="true">
        <span className="countdown-num countdown-day">
          <small>Day</small>
          {n}
        </span>
        <span className="countdown-label">
          <strong>of CHI 2027</strong>
          <span>{left === 0 ? 'Last day. Make it count' : `${left} ${left === 1 ? 'day' : 'days'} to go after today`}</span>
        </span>
      </div>
      <div className="chips countdown-chips" aria-hidden="true">
        <span className="chip">{prettyDate(day.date)}</span>
        <span className="chip">Pittsburgh, USA</span>
      </div>
    </section>
  )
}

type Mini = 'awards' | 'discord' | null

/** Small shortcut cards: site map, awards, full agenda, Discord. */
function MiniCards() {
  const [open, setOpen] = useState<Mini>(null)
  const close = useCallback(() => setOpen(null), [])
  return (
    <section className="section" aria-labelledby="mini-h">
      <h2 id="mini-h">Around CHI</h2>
      <ul className="grid-2 mini-grid">
        <li>
          <a className="tile tile-sm" href="#/map">
            <span className="tile-icon" aria-hidden="true">
              <Map size={20} />
            </span>
            <strong>Site map</strong>
            <span className="meta">Rooms and floors</span>
          </a>
        </li>
        <li>
          <button className="tile tile-sm" onClick={() => setOpen('awards')} aria-haspopup="dialog">
            <span className="tile-icon" aria-hidden="true">
              <Award size={20} />
            </span>
            <strong>Awards</strong>
            <span className="meta">When and where</span>
          </button>
        </li>
        <li>
          <a className="tile tile-sm" href="#/schedule">
            <span className="tile-icon" aria-hidden="true">
              <CalendarRange size={20} />
            </span>
            <strong>Full agenda</strong>
            <span className="meta">Every session</span>
          </a>
        </li>
        <li>
          <button className="tile tile-sm" onClick={() => setOpen('discord')} aria-haspopup="dialog">
            <span className="tile-icon" aria-hidden="true">
              <MessagesSquare size={20} />
            </span>
            <strong>Discord community</strong>
            <span className="meta">Chat with attendees</span>
          </button>
        </li>
      </ul>
      {open === 'awards' && <AwardsSheet onClose={close} />}
      {open === 'discord' && <DiscordSheet onClose={close} />}
    </section>
  )
}

function AwardsSheet({ onClose }: { onClose: () => void }) {
  const awards = sessions.filter((s) => s.type === 'Awards')
  return (
    <Sheet title="Awards at CHI" onClose={onClose}>
      <p className="meta">CHI honours the year&rsquo;s best papers and the people who shaped the field.</p>
      <ul className="info-list card">
        {awards.map((s) => {
          const b = blockOf(s)
          return (
            <li key={s.id}>
              <a className="info-row" href={`#/session/${s.id}`} onClick={onClose}>
                <span className="tile-icon" aria-hidden="true">
                  <Award size={20} />
                </span>
                <span className="info-text">
                  <strong>{s.title}</strong>
                  <span className="meta">
                    {prettyDate(dayById(s.day).date)}, {b.start} · {s.room}
                  </span>
                </span>
                <ChevronRight size={20} aria-hidden="true" />
              </a>
            </li>
          )
        })}
      </ul>
    </Sheet>
  )
}

function DuringChi({ now }: { now: Now }) {
  const prefs = useStore((s) => s.prefs)
  const plan = useStore((s) => s.plan)
  const day = days[now.dayIndex]
  const blocks = planDay(day, prefs, plan)
  const sessionBlocks = blocks.filter((b) => b.block.kind === 'session')

  // The hero: the block on now, or else the next one. Skip blocks that are almost over.
  const hero = sessionBlocks.find((b) => toMin(b.block.end) - 10 > now.minutes)
  const heroSession = hero && firstChoice(hero)
  const onNow = hero && toMin(hero.block.start) <= now.minutes
  const yesterday = now.dayIndex > 0 ? day : undefined

  // Everything else worth knowing today, as short rows.
  type Row = { key: string; time: string; title: string; href: string; icon: ReactNode; label?: string }
  const rows: Row[] = []
  for (const b of sessionBlocks) {
    if (b === hero || toMin(b.block.end) <= now.minutes) continue
    const s = firstChoice(b)
    if (s) rows.push({ key: b.key, time: b.block.start, title: s.title, href: `#/session/${s.id}`, icon: s.bigMoment ? <Star size={18} /> : <CalendarCheck size={18} />, label: s.bigMoment ? 'Big moment' : 'Your 1st choice' })
    else if (b.rest) rows.push({ key: b.key, time: b.block.start, title: 'Free block, time to rest', href: `#/agenda/${day.id}`, icon: <Moon size={18} />, label: 'Rest' })
  }
  for (const s of sessions) {
    if (s.day !== day.id) continue
    const blk = blockOf(s)
    if (toMin(blk.end) <= now.minutes || rows.some((r) => r.href === `#/session/${s.id}`) || heroSession?.id === s.id) continue
    if (s.bigMoment || (s.newcomer && prefs.firstChi) || blk.kind === 'evening')
      rows.push({ key: s.id, time: blk.start, title: s.title, href: `#/session/${s.id}`, icon: s.newcomer ? <Sprout size={18} /> : <Star size={18} />, label: s.newcomer ? 'For newcomers' : 'Big moment' })
  }
  for (const b of blocks) {
    if (toMin(b.block.end) <= now.minutes) continue
    if (b.block.kind === 'lunch') rows.push({ key: b.key, time: b.block.start, title: `Lunch at the ${lunch.where.split(',')[0]}`, href: '#/map/lunch', icon: <Utensils size={18} />, label: 'Lunch' })
    if (b.block.kind === 'break') rows.push({ key: b.key, time: b.block.start, title: 'Coffee break', href: '#/map/coffee', icon: <Coffee size={18} />, label: 'Break' })
  }
  rows.sort((x, y) => toMin(x.time) - toMin(y.time))

  return (
    <>
      {hero && heroSession && (
        <section className="card hero-next" aria-labelledby="soon-title">
          <div className="card-head">
            <span className={`kicker${onNow ? ' kicker-now' : ''}`} id="soon-title">
              {onNow ? `On now, until ${hero.block.end}` : `Up next, ${inLabel(toMin(hero.block.start) - now.minutes)}`}
            </span>
            <span className="meta" style={{ fontWeight: 600, color: 'var(--ink)' }}>
              {hero.block.start} to {hero.block.end}
            </span>
          </div>
          <Tags s={heroSession} />
          <a className="opt-title hero-title" href={`#/session/${heroSession.id}`}>
            {heroSession.title}
          </a>
          <VenueChips s={heroSession} noWarn={isSmall(heroSession)} />
          {isSmall(heroSession) && <SmallRoomWarning />}
          {hero.options[0] && (
            <p className="reason">
              <Sparkles size={15} aria-hidden="true" /> Your 1st choice. {hero.options[0].reason}
            </p>
          )}
          <div className="hero-actions">
            <a className="btn btn-dark" href={`#/session/${heroSession.id}`}>
              Open session <ArrowRight size={18} aria-hidden="true" />
            </a>
            <a className="btn btn-soft" href={`#/agenda/${day.id}`}>
              My plan
            </a>
          </div>
        </section>
      )}

      {hero && !heroSession && (
        <section className="rest-card">
          <h2>Free block at {hero.block.start}</h2>
          <p className="meta">Resting is part of CHI. We&rsquo;ll send you a 2-minute summary of what you skip.</p>
        </section>
      )}

      {rows.length > 0 && (
        <section className="section" aria-labelledby="today-h">
          <h2 id="today-h">Also today</h2>
          <ul className="info-list card">
            {rows.map((r) => (
              <li key={r.key}>
                <a className="info-row" href={r.href}>
                  <span className="tile-icon" aria-hidden="true">
                    {r.icon}
                  </span>
                  <span className="info-text">
                    <strong>{r.title}</strong>
                    <span className="meta">
                      {toMin(r.time) <= now.minutes ? 'On now' : r.time}
                      {r.label && ` · ${r.label}`}
                    </span>
                  </span>
                  <ChevronRight size={20} aria-hidden="true" />
                </a>
              </li>
            ))}
          </ul>
        </section>
      )}

      {!hero && rows.length === 0 && (
        <section className="card">
          <Coffee size={22} aria-hidden="true" />
          <h2>That&rsquo;s it for today</h2>
          <p className="meta">See tomorrow in your agenda, {prettyDate(day.date)}.</p>
        </section>
      )}

      <MiniCards />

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
    </>
  )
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
