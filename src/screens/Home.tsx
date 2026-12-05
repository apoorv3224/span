import { Award, CalendarRange, Map, MessagesSquare, RotateCcw, UserRound, UsersRound, ScanLine, QrCode, ArrowRight, Coffee, AlertTriangle, X } from 'lucide-react'
import { days, isSmall, sessions, type Session } from '../lib/data'
import { dayById, firstChoice, planDay } from '../lib/planner'
import { usePage } from '../lib/router'
import { resetAll, setState, useStore } from '../lib/store'
import { useCallback, useState } from 'react'
import { Sheet } from '../components/Sheet'
import { inLabel, prettyDate, resolveNow, type Now } from '../lib/time'
import { DemoClock } from '../components/DemoClock'
import BeforeChi, { DiscordSheet } from './HomeBefore'
import { Stories } from '../components/Stories'
import { usePendingScans } from './Saved'
import { directoryCounts } from './Attendees'
import { bigLabel, Avatar } from '../components/ui'
import { Button, Card, List, ListRow, PageHeader, Section, Tag } from '../components/kit'

const blockOf = (s: Session) => dayById(s.day).blocks.find((b) => b.id === s.block)!

export const blockOfSession = blockOf

export default function Home() {
  usePage('Home')
  const demoTime = useStore((s) => s.demoTime)
  const now = resolveNow(demoTime)
  if (now.phase === 'during') return <ConferenceDay now={now} />
  return <OtherDays now={now} />
}

/* ---------------- Conference days (Day 1 to 5), built from the shared components ---------------- */

function ConferenceDay({ now }: { now: Now }) {
  return (
    <main id="main" className="page">
      <PageHeader title={`Day ${now.dayIndex + 1}`} back={false} />
      <Stories />
      <div className="scan-pair" role="group" aria-label="Scan to network">
        <Button href="#/scan/camera" icon={<ScanLine size={20} />}>
          Scan
        </Button>
        <Button href="#/scan/code" icon={<QrCode size={20} />}>
          My code
        </Button>
      </div>
      <BadgeAlert />
      <DuringChi now={now} />
      <Section title="Demo">
        <div className="demo-tools">
          <DemoClock now={now} />
          <ResetDemo />
        </div>
        <p className="footnote">Demo data. The CHI 2027 programme isn&rsquo;t out yet.</p>
      </Section>
    </main>
  )
}

function BadgeAlert() {
  const closed = useStore((s) => s.badgeAlertClosed)
  const pending = usePendingScans()
  if (closed || pending.length === 0) return null
  return (
    <Card className="badge-alert">
      <a className="badge-alert-main" href="#/saved">
        <span className="avatars" aria-hidden="true">
          {pending.map((c, i) => (
            <Avatar key={c.name} name={c.name} i={i} />
          ))}
        </span>
        <span>
          {pending.length} {pending.length === 1 ? 'person' : 'people'} scanned your badge
        </span>
      </a>
      <button type="button" className="icon-btn plain" onClick={() => setState((s) => ({ ...s, badgeAlertClosed: true }))} aria-label="Dismiss. They stay in Saved">
        <X size={20} aria-hidden="true" />
      </button>
    </Card>
  )
}

type Mini = 'awards' | 'discord' | null

/** Shortcuts: attendees, site map, awards, full agenda, Discord. */
function AroundChi() {
  const [open, setOpen] = useState<Mini>(null)
  const counts = directoryCounts()
  const close = useCallback(() => setOpen(null), [])
  return (
    <Section title="Around CHI" id="around">
      <List inCard>
        <ListRow href="#/attendees" lead={<UsersRound size={20} />} title="Attendees" meta={`${counts.people} people, ${counts.orgs} organisations`} />
        <ListRow href="#/map" lead={<Map size={20} />} title="Site map" />
        <ListRow onClick={() => setOpen('awards')} lead={<Award size={20} />} title="Awards" />
        <ListRow href="#/schedule" lead={<CalendarRange size={20} />} title="Full agenda" />
        <ListRow onClick={() => setOpen('discord')} lead={<MessagesSquare size={20} />} title="Discord community" />
      </List>
      {open === 'awards' && <AwardsSheet onClose={close} />}
      {open === 'discord' && <DiscordSheet onClose={close} />}
    </Section>
  )
}

function AwardsSheet({ onClose }: { onClose: () => void }) {
  const awards = sessions.filter((s) => s.type === 'Awards')
  return (
    <Sheet title="Awards at CHI" onClose={onClose}>
      <List inCard>
        {awards.map((s) => (
          <ListRow key={s.id} href={`#/session/${s.id}`} title={s.title} meta={`${prettyDate(dayById(s.day).date)}, ${blockOf(s).start} · ${s.room}`} />
        ))}
      </List>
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

  // The day's highlights only: plenaries, special events and newcomer events. No breaks, at most 4.
  type Row = { key: string; time: string; title: string; href: string; tag: 'special' | 'newcomer' | 'neutral'; label: string }
  const rows: Row[] = []
  for (const s of sessions) {
    if (s.day !== day.id || heroSession?.id === s.id) continue
    const blk = blockOf(s)
    if (toMin(blk.end) <= now.minutes) continue
    if (s.bigMoment) {
      const label = bigLabel(s)
      rows.push({ key: s.id, time: blk.start, title: s.title, href: `#/session/${s.id}`, tag: label === 'Special event' ? 'special' : 'neutral', label })
    } else if (s.newcomer && prefs.firstChi) rows.push({ key: s.id, time: blk.start, title: s.title, href: `#/session/${s.id}`, tag: 'newcomer', label: 'For newcomers' })
  }
  rows.sort((x, y) => toMin(x.time) - toMin(y.time))
  rows.splice(4)

  return (
    <>
      {hero && heroSession && (
        <Section title={onNow ? 'On now' : 'Up next'} id="next">
          <Card>
            <p className="hero-when">
              {onNow && <Tag kind="now" />}
              <span>
                {hero.block.start} to {hero.block.end}
                {!onNow && ` · ${inLabel(toMin(hero.block.start) - now.minutes)}`}
              </span>
            </p>
            <h3 className="hero-name">
              <a href={`#/session/${heroSession.id}`}>{heroSession.title}</a>
            </h3>
            <p className="small-meta">
              {heroSession.room} · {heroSession.seats.toLocaleString('en-US')} seats · Your 1st choice
            </p>
            {(heroSession.newcomer || heroSession.bigMoment) && (
              <div className="tag-row">
                {heroSession.newcomer && <Tag kind="newcomer" />}
                {heroSession.bigMoment && (bigLabel(heroSession) === 'Special event' ? <Tag kind="special" /> : <Tag>Plenary</Tag>)}
              </div>
            )}
            {isSmall(heroSession) && (
              <p className="small-meta with-icon">
                <AlertTriangle size={16} aria-hidden="true" /> Small room. Arrive early.
              </p>
            )}
            <div className="hero-buttons">
              <Button variant="main" href={`#/session/${heroSession.id}`} icon={<ArrowRight size={20} />}>
                Open session
              </Button>
              <Button variant="link" href={`#/agenda/${day.id}`}>
                My plan
              </Button>
            </div>
          </Card>
        </Section>
      )}

      {hero && !heroSession && (
        <Section title={`Free block at ${hero.block.start}`} id="free">
          <p className="small-meta">Rest up. You&rsquo;ll get a short summary of what you skip.</p>
        </Section>
      )}

      {rows.length > 0 && (
        <Section title="Today&rsquo;s highlights" id="today">
          <List inCard>
            {rows.map((r) => (
              <ListRow
                key={r.key}
                href={r.href}
                title={r.title}
                meta={
                  <span className="meta-with-tag">
                    {toMin(r.time) <= now.minutes ? 'On now' : r.time}
                    <Tag kind={r.tag}>{r.label}</Tag>
                  </span>
                }
              />
            ))}
          </List>
        </Section>
      )}

      {!hero && rows.length === 0 && (
        <Section title="That&rsquo;s it for today" id="done">
          <p className="small-meta with-icon">
            <Coffee size={16} aria-hidden="true" /> Tomorrow is in your agenda.
          </p>
        </Section>
      )}

      <AroundChi />

      {yesterday && yesterday.highlights.length > 0 && (
        <Section title="Yesterday&rsquo;s highlights" id="yday">
          <Card>
            <ol className="plain-numbered">
              {yesterday.highlights.map((h) => (
                <li key={h}>{h}</li>
              ))}
            </ol>
          </Card>
        </Section>
      )}
    </>
  )
}

function toMin(hhmm: string) {
  const [h, m] = hhmm.split(':').map(Number)
  return h * 60 + m
}

/* ---------------- Day 0 and after CHI: unchanged for now ---------------- */

function OtherDays({ now }: { now: Now }) {
  const card = useStore((s) => s.card)
  const photo = useStore((s) => s.photo)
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
      {now.phase === 'after' && <ScanHero />}
      {now.phase === 'before' && <BeforeChi />}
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

/** Clears everything and goes back to an empty Day 0, for demos. */
function ResetDemo() {
  const [open, setOpen] = useState(false)
  const close = useCallback(() => setOpen(false), [])
  return (
    <>
      <Button block onClick={() => setOpen(true)} aria-haspopup="dialog" icon={<RotateCcw size={20} />}>
        Reset and start over
      </Button>
      {open && (
        <Sheet title="Start over?" onClose={close}>
          <p className="small-meta">Clears everything on this phone and goes back to Day 0.</p>
          <div className="sheet-actions">
            <Button onClick={close}>Cancel</Button>
            <Button
              variant="main"
              onClick={() => {
                resetAll()
                setState((s) => ({ ...s, demoTime: 'before' }))
                close()
                window.scrollTo(0, 0)
                document.querySelector<HTMLElement>('main h1')?.focus()
              }}
            >
              Reset
            </Button>
          </div>
        </Sheet>
      )}
    </>
  )
}
