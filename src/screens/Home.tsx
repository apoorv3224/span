import { Compass, Sprout, Star, X, Award, CalendarRange, Map, MessagesSquare, RotateCcw, UserRound, UsersRound, ScanLine, QrCode, ArrowRight, Coffee, Sparkles, ChevronRight } from 'lucide-react'
import { days, isSmall, sessions, type Highlight, type Session } from '../lib/data'
import { dayById, firstChoice, planDay } from '../lib/planner'
import { usePage } from '../lib/router'
import { KENJI, resetAll, setState, useStore } from '../lib/store'
import { useCallback, useState, type ReactNode } from 'react'
import { Sheet } from '../components/Sheet'
import { Mascot } from '../components/Mascot'
import { inLabel, prettyDate, resolveNow, type Now } from '../lib/time'
import { DemoClock } from '../components/DemoClock'
import { BeforeYouGo, LastDayHello } from '../components/LastDay'
import { AfterTips, BridgeTo2028, SeeYou2028, ThanksRecap, WhatsNext } from '../components/AfterChi'
import BeforeChi, { DiscordSheet, SurpriseUnlocked, useRewardTasks } from './HomeBefore'
import { Stories } from '../components/Stories'
import { usePendingScans } from './Saved'
import { directoryCounts } from './Attendees'
import { bigLabel, Avatar, SmallRoomWarning, Tags, VenueChips } from '../components/ui'

const blockOf = (s: Session) => dayById(s.day).blocks.find((b) => b.id === s.block)!

export const blockOfSession = blockOf

export default function Home() {
  usePage('Home')
  const demoTime = useStore((s) => s.demoTime)
  const card = useStore((s) => s.card)
  const photo = useStore((s) => s.photo)
  const now = resolveNow(demoTime)
  const firstName = card.name.trim().split(' ')[0] || KENJI.name.split(' ')[0]

  return (
    <main id="main" className="page">
      <header className="home-head">
        <p className="brand" aria-label="Span">
          <Mascot pose="idle" size={40} className="brand-mascot" />
          <span aria-hidden="true">Span</span>
        </p>
        <span className="state-chip">
          <DemoClock now={now} />
        </span>
        <a className="me-link" href="#/me" aria-label={card.name ? `My profile, ${card.name}` : 'My profile'}>
          <h1 tabIndex={-1} className="me-text">
            Hello {firstName}
          </h1>
          {photo ? (
            <img className="me-icon me-photo" src={photo} alt="" />
          ) : (
            <span className="me-icon" aria-hidden="true">
              <UserRound size={18} />
            </span>
          )}
        </a>
      </header>

      {now.phase === 'during' && <DayTitle now={now} />}
      {now.phase === 'during' && <Stories />}
      {now.phase === 'during' && <ScanHero />}
      {now.phase === 'during' && <BadgeAlert />}
      {now.phase === 'during' && <UnlockedOnDay />}

      {now.phase === 'before' && <BeforeChi />}
      {now.phase === 'during' && <DuringChi now={now} />}
      {now.phase === 'after' && (
        <>
          <SeeYou2028 />
          <ThanksRecap />
          <AfterTips />
          <MiniCards after />
          <WhatsNext />
          <BridgeTo2028 />
        </>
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
  const pending = usePendingScans()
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

/** On conference days, remind people who finished all 4 tasks to collect their surprise. */
function UnlockedOnDay() {
  const { all } = useRewardTasks()
  return all ? <SurpriseUnlocked /> : null
}

/* ---------------- During CHI ---------------- */

/** A plain welcome title for each conference day. */
function DayTitle({ now }: { now: Now }) {
  return (
    <h2 className="day-title">
      <span className="day-title-big">Day {now.dayIndex + 1}</span>
    </h2>
  )
}

type Mini = 'awards' | 'discord' | null

/** Small shortcut cards: site map, awards, full agenda, Discord. */
function MiniCards({ after = false }: { after?: boolean }) {
  const [open, setOpen] = useState<Mini>(null)
  const counts = directoryCounts()
  const close = useCallback(() => setOpen(null), [])
  return (
    <section className="section" aria-labelledby="mini-h">
      <h2 id="mini-h" className={after ? 'h-ico' : undefined}>
        {after && (
          <span className="h-ico-badge green" aria-hidden="true">
            <Compass size={18} />
          </span>
        )}
        {after ? 'Keep exploring' : 'Around CHI'}
      </h2>
      <ul className="grid-2 mini-grid">
        <li className="mini-wide">
          <a className="tile tile-sm tile-row" href="#/attendees">
            <span className="tile-icon" aria-hidden="true">
              <UsersRound size={20} />
            </span>
            <span className="info-text">
              <strong>Attendees</strong>
              <span className="meta">
                {counts.people} people from {counts.orgs} organisations
              </span>
            </span>
            <ChevronRight size={20} aria-hidden="true" />
          </a>
        </li>
        {!after && <li>
          <a className="tile tile-sm" href="#/map">
            <span className="tile-icon" aria-hidden="true">
              <Map size={20} />
            </span>
            <strong>Site map</strong>
            <span className="meta">Rooms and floors</span>
          </a>
        </li>}
        <li>
          <button className="tile tile-sm" onClick={() => setOpen('awards')} aria-haspopup="dialog">
            <span className="tile-icon" aria-hidden="true">
              <Award size={20} />
            </span>
            <strong>Awards</strong>
            <span className="meta">{after ? 'This year’s winners' : 'When and where'}</span>
          </button>
        </li>
        <li>
          <a className="tile tile-sm" href="#/schedule">
            <span className="tile-icon" aria-hidden="true">
              <CalendarRange size={20} />
            </span>
            <strong>Full agenda</strong>
            <span className="meta">{after ? 'Look back at every session' : 'Every session'}</span>
          </a>
        </li>
        {after ? (
          <li className="mini-wide">
            <button className="tile tile-sm tile-row" onClick={() => setOpen('discord')} aria-haspopup="dialog">
              <span className="tile-icon" aria-hidden="true">
                <MessagesSquare size={20} />
              </span>
              <span className="info-text">
                <strong>Your communities carry on</strong>
                <span className="meta">Keep chatting with people on Discord</span>
              </span>
              <ChevronRight size={20} aria-hidden="true" />
            </button>
          </li>
        ) : (
          <li>
            <button className="tile tile-sm" onClick={() => setOpen('discord')} aria-haspopup="dialog">
              <span className="tile-icon" aria-hidden="true">
                <MessagesSquare size={20} />
              </span>
              <strong>Discord community</strong>
              <span className="meta">Chat with attendees</span>
            </button>
          </li>
        )}
      </ul>
      {open === 'awards' && <AwardsSheet onClose={close} />}
      {open === 'discord' && <DiscordSheet onClose={close} after={after} />}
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
  const isLast = now.dayIndex === days.length - 1
  const [hl, setHl] = useState<Highlight | null>(null)
  const closeHl = useCallback(() => setHl(null), [])

  // The day's highlights only: plenaries, special events and newcomer events. No breaks, at most 4.
  type Row = { key: string; time: string; title: string; href: string; icon: ReactNode; label: string }
  const rows: Row[] = []
  for (const s of sessions) {
    if (s.day !== day.id || heroSession?.id === s.id) continue
    const blk = blockOf(s)
    if (toMin(blk.end) <= now.minutes) continue
    if (s.bigMoment) rows.push({ key: s.id, time: blk.start, title: s.title, href: `#/session/${s.id}`, icon: <Star size={18} />, label: bigLabel(s) })
    else if (s.newcomer && prefs.firstChi) rows.push({ key: s.id, time: blk.start, title: s.title, href: `#/session/${s.id}`, icon: <Sprout size={18} />, label: 'For newcomers' })
  }
  rows.sort((x, y) => toMin(x.time) - toMin(y.time))
  rows.splice(4)

  return (
    <>
      {hero && heroSession && (
        <section className="section" aria-labelledby="soon-title">
          <h2 id="soon-title" className="hero-label">
            {onNow ? `On now, until ${hero.block.end}` : `Up next, ${inLabel(toMin(hero.block.start) - now.minutes)}`}
          </h2>
          <div className="card hero-next">
            <div className="card-head">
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
          </div>
        </section>
      )}

      {hero && !heroSession && (
        <section className="rest-card">
          <h2>Free block at {hero.block.start}</h2>
          <p className="meta">Resting is part of CHI. We&rsquo;ll send you a 2-minute summary of what you skip.</p>
        </section>
      )}

      {isLast && <LastDayHello now={now} />}
      {isLast && <BeforeYouGo now={now} />}

      {!isLast && rows.length > 0 && (
        <section className="section" aria-labelledby="today-h">
          <h2 id="today-h">Today&rsquo;s highlights</h2>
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
                      {toMin(r.time) <= now.minutes ? 'On now' : r.time} · {r.label}
                    </span>
                  </span>
                  <ChevronRight size={20} aria-hidden="true" />
                </a>
              </li>
            ))}
          </ul>
        </section>
      )}

      {!isLast && !hero && rows.length === 0 && (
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
          <ul className="card hl-cards">
            {yesterday.highlights.map((h) => (
              <li key={h.title}>
                <button className="hl-card" onClick={() => setHl(h)} aria-haspopup="dialog">
                  <span className="hl-text">
                    <strong>{h.title}</strong>
                    <span className="hl-body">{h.body}</span>
                  </span>
                  <ChevronRight size={18} aria-hidden="true" />
                </button>
              </li>
            ))}
          </ul>
          {hl && (
            <Sheet title={hl.title} onClose={closeHl}>
              {hl.where && <p className="meta">{hl.where}</p>}
              <p className="hl-full">{hl.body}</p>
            </Sheet>
          )}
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
          <p className="meta">This clears your profile, photo, plan, presentations, checklist and saved people on this phone, and takes you back to Day 0.</p>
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
                document.querySelector('.shell')?.scrollTo(0, 0)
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
