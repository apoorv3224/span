import { ArmchairIcon, CalendarDays, ChevronLeft, ChevronRight, Clock, Footprints, Lightbulb, Mail, Map, MapPin, Sparkles, Video } from 'lucide-react'
import { isSmall, sessionById, toMin, type Session, type Talk } from '../lib/data'
import { dayById, ordinal, planDay } from '../lib/planner'
import { go, usePage } from '../lib/router'
import { useStore } from '../lib/store'
import { prettyDate, resolveNow } from '../lib/time'
import { mapHref } from '../lib/venue'
import { OFFICIAL_PROGRAMME } from '../lib/mine'
import { External } from './HomeBefore'
import { Avatar, SmallRoomWarning, Tags, VenueChips } from '../components/ui'

const blockOf = (s: Session) => dayById(s.day).blocks.find((b) => b.id === s.block)!

/** Start and end of each talk: a talk runs until the next one starts, the last until the block ends. */
function talkTimes(s: Session) {
  const end = blockOf(s).end
  return s.talks.map((t, i) => ({ start: t.time, end: s.talks[i + 1]?.time ?? end }))
}

/** Demo emails in the shape the public programme uses. Real ones would come from the programme. */
const emailFor = (name: string) =>
  `${name
    .toLowerCase()
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .replace(/[^a-z\s-]/g, '')
    .trim()
    .replace(/\s+/g, '.')}@example.org`

/** A plain hint about the room, built from its size and walk. */
function roomInsight(s: Session) {
  const seats = s.seats.toLocaleString('en-US')
  if (isSmall(s)) return `Small room with ${seats} seats. It fills fast, so arrive 10 minutes early and sit near the door if you plan to leave between talks.`
  if (s.seats >= 400) return `Big room with ${seats} seats. You’ll get a seat even if you arrive a few minutes late. Sit near the front for the clearest captions.`
  return `Medium room with ${seats} seats. Arrive a few minutes early for a seat near the screen.`
}

function useNow() {
  const demoTime = useStore((s) => s.demoTime)
  return resolveNow(demoTime)
}

export default function SessionDetail({ id, talk }: { id?: string; talk?: string }) {
  const s = id ? sessionById(id) : undefined
  if (!s) return <NotFound />
  const i = talk !== undefined ? Number(talk) : NaN
  if (!Number.isNaN(i) && s.talks[i]) return <TalkDetail s={s} i={i} />
  return <SessionView s={s} />
}

function NotFound() {
  usePage('Session not found')
  return (
    <main id="main" className="page">
      <h1 tabIndex={-1}>Session not found</h1>
      <a className="btn btn-dark" href="#/agenda">
        Back to my agenda
      </a>
    </main>
  )
}

function Back({ label = 'Back' }: { label?: string }) {
  return (
    <button className="back" onClick={() => (history.length > 1 ? history.back() : go('/agenda'))}>
      <ChevronLeft size={20} aria-hidden="true" /> {label}
    </button>
  )
}

function SessionView({ s }: { s: Session }) {
  usePage(s.title)
  const now = useNow()
  const prefs = useStore((st) => st.prefs)
  const plan = useStore((st) => st.plan)
  const day = dayById(s.day)
  const block = blockOf(s)
  const times = talkTimes(s)
  const today = now.phase === 'during' && now.date === day.date
  const started = today && now.minutes >= toMin(block.start)
  const nowIdx = today ? times.findIndex((t) => toMin(t.start) <= now.minutes && now.minutes < toMin(t.end)) : -1
  const nextIdx = today && !started ? 0 : -1
  const rank = planDay(day, prefs, plan)
    .find((b) => b.block.id === s.block)
    ?.options.findIndex((o) => o.session.id === s.id)
  const count = s.talks.length

  return (
    <main id="main" className="page">
      <div className="detail-head">
        <Back />
        <span className="kicker">
          {s.type}
          {count > 1 ? ` · ${count} talks` : ''}
        </span>
        <h1 tabIndex={-1}>{s.title}</h1>
        <div className="meta-row">
          <span>
            <CalendarDays size={16} aria-hidden="true" /> {prettyDate(day.date)}
          </span>
          <span>
            <Clock size={16} aria-hidden="true" /> {block.start} to {block.end}
          </span>
        </div>
        <div className="chips">
          {rank !== undefined && rank >= 0 && (
            <span className="tag tag-rank">
              <Sparkles size={14} aria-hidden="true" /> Your {ordinal(rank)} choice
            </span>
          )}
          <Tags s={s} />
        </div>
      </div>

      <section className="card" aria-labelledby="where-h">
        <h2 id="where-h" className="kicker">
          Where
        </h2>
        <VenueChips s={s} noWarn={isSmall(s)} />
        {isSmall(s) && <SmallRoomWarning />}
        <a className="link-btn" href={mapHref(s.room)}>
          <Map size={16} aria-hidden="true" /> See it on the site map
        </a>
      </section>

      <section className="card" aria-labelledby="about-h">
        <h2 id="about-h" className="kicker">
          <Sparkles size={14} aria-hidden="true" /> AI summary
        </h2>
        <p>{s.summary}</p>
      </section>

      {count > 0 && (
        <section className="section" aria-labelledby="talks-h">
          <h2 id="talks-h">{count === 1 ? 'The talk' : 'Talks in this session'}</h2>
          <ol className="talk-list card">
            {s.talks.map((t, i) => {
              const live = i === nowIdx
              const done = today && nowIdx >= 0 && i < nowIdx
              return (
                <li key={t.title}>
                  <a className={`talk-row${live ? ' live' : ''}`} href={`#/session/${s.id}/${i}`}>
                    <span className="talk-time">
                      {t.time}
                      {live && <span className="now">Now</span>}
                      {i === nextIdx && <span className="next-tag">First up</span>}
                    </span>
                    <span className="talk-main">
                      <strong className={done ? 'talk-done' : undefined}>{t.title}</strong>
                      <span className="meta">
                        {t.presenters.map((p) => p.name).join(', ')}
                        {t.video && (
                          <>
                            {' · '}
                            <Video size={13} aria-hidden="true" /> by video
                          </>
                        )}
                        {done && ' · finished'}
                      </span>
                    </span>
                    <ChevronRight size={18} aria-hidden="true" />
                  </a>
                </li>
              )
            })}
          </ol>
        </section>
      )}

      <section className="card" aria-labelledby="chair-h">
        <h2 id="chair-h" className="kicker">
          Session chair
        </h2>
        <div className="person-row">
          <Avatar name={s.chair.name} i={2} />
          <span style={{ flex: 1, minWidth: 0 }}>
            <strong style={{ display: 'block' }}>{s.chair.name}</strong>
            <a href={`mailto:${s.chair.email}`} className="email-link">
              <Mail size={14} aria-hidden="true" /> {s.chair.email}
            </a>
          </span>
        </div>
      </section>

      <External href={OFFICIAL_PROGRAMME}>Official CHI programme</External>
      <p className="footnote">Demo data. Names and emails are placeholders until the CHI 2027 programme is out.</p>
    </main>
  )
}

function TalkDetail({ s, i }: { s: Session; i: number }) {
  const t: Talk = s.talks[i]
  usePage(t.title)
  const now = useNow()
  const day = dayById(s.day)
  const time = talkTimes(s)[i]
  const live = now.phase === 'during' && now.date === day.date && toMin(time.start) <= now.minutes && now.minutes < toMin(time.end)

  return (
    <main id="main" className="page">
      <div className="detail-head">
        <Back label={s.title.length > 28 ? 'Session' : s.title} />
        <span className="kicker">
          {s.type.replace(/s$/, '')} · talk {i + 1} of {s.talks.length}
        </span>
        <h1 tabIndex={-1}>{t.title}</h1>
        <div className="meta-row">
          <span>
            <CalendarDays size={16} aria-hidden="true" /> {prettyDate(day.date)}
          </span>
          <span>
            <Clock size={16} aria-hidden="true" /> {time.start} to {time.end}
          </span>
          {live && <span className="now">Now</span>}
        </div>
        <p className="meta">
          Part of <a href={`#/session/${s.id}`}>{s.title}</a>
        </p>
      </div>

      <section className="card" aria-labelledby="abs-h">
        <h2 id="abs-h" className="kicker">
          About this talk
        </h2>
        <p>{t.abstract}</p>
        {t.video && (
          <p className="meta" style={{ display: 'flex', gap: 6, alignItems: 'center' }}>
            <Video size={16} aria-hidden="true" /> Presented by video
          </p>
        )}
      </section>

      <section className="card" aria-labelledby="room-h">
        <h2 id="room-h" className="kicker">
          The room
        </h2>
        <div className="fact-grid">
          <span>
            <MapPin size={18} aria-hidden="true" />
            <strong>{s.room}</strong>
            <span className="meta">{s.level}</span>
          </span>
          <span>
            <ArmchairIcon size={18} aria-hidden="true" />
            <strong>{s.seats.toLocaleString('en-US')} seats</strong>
            <span className="meta">{isSmall(s) ? 'Small room' : s.seats >= 400 ? 'Big room' : 'Medium room'}</span>
          </span>
          <span>
            <Footprints size={18} aria-hidden="true" />
            <strong>{s.walkMin} min</strong>
            <span className="meta">walk</span>
          </span>
        </div>
        <p className="insight">
          <Lightbulb size={18} aria-hidden="true" />
          <span>
            <strong>Room tip.</strong> {roomInsight(s)}
          </span>
        </p>
        <a className="btn btn-soft btn-block" href={mapHref(s.room)}>
          <Map size={18} aria-hidden="true" /> See {s.room} on the site map
        </a>
      </section>

      <section className="section" aria-labelledby="who-h">
        <h2 id="who-h">{t.presenters.length === 1 ? 'Presenter' : 'Presenters'}</h2>
        <ul className="info-list card">
          {t.presenters.map((p, n) => {
            const email = emailFor(p.name)
            return (
              <li key={p.name} className="person-row">
                <Avatar name={p.name} i={n} />
                <span style={{ flex: 1, minWidth: 0 }}>
                  <strong style={{ display: 'block' }}>{p.name}</strong>
                  <span className="meta" style={{ display: 'block' }}>
                    {p.org}
                  </span>
                  <a href={`mailto:${email}`} className="email-link">
                    <Mail size={14} aria-hidden="true" /> {email}
                  </a>
                </span>
              </li>
            )
          })}
        </ul>
      </section>

      <p className="footnote">Demo data. Names and emails are placeholders until the CHI 2027 programme is out.</p>
    </main>
  )
}
