import { useCallback, useEffect, useRef, useState } from 'react'
import { ArrowLeft, ArrowRight, BookOpen, CalendarClock, Globe, HeartHandshake, Lightbulb, Check, ChevronRight, ExternalLink, MessageCircle, NotebookPen, Play, X } from 'lucide-react'
import { Mascot, type Pose } from './Mascot'
import { days, topics } from '../lib/data'
import { firstChoice, planDay } from '../lib/planner'
import { myTalks, OFFICIAL_PROGRAMME } from '../lib/mine'
import { setState, useStore } from '../lib/store'
import type { Session } from '../lib/data'

export const CHI_2028 = 'https://chi2028.acm.org/'
const SIGCHI_UPCOMING = 'https://sigchi.org/conferences/upcoming'

const NewTab = () => <span className="sr-only"> (opens in a new tab)</span>

/** Page title of the post-CHI home. */
export function SeeYou2028() {
  return (
    <div className="see-you">
      <h2>See you at CHI 2028</h2>
      <p className="meta">Cape Town, South Africa · 8 to 12 May 2028</p>
    </div>
  )
}

/** What the week added up to, worked out from what is saved on this phone. */
function useWeek() {
  const prefs = useStore((s) => s.prefs)
  const plan = useStore((s) => s.plan)
  const people = useStore((s) => s.people)
  const card = useStore((s) => s.card)
  const contribs = useStore((s) => s.contribs)
  const words = useStore((s) => s.words) ?? {}
  const thanked = useStore((s) => s.thanked) ?? []

  const myDays = days.filter((d) => prefs.days.includes(d.id))
  const went = new Map<string, Session>()
  for (const d of myDays)
    for (const b of planDay(d, prefs, plan)) {
      if (b.block.kind !== 'session') continue
      const s = b.plenary ?? firstChoice(b)
      if (s) went.set(s.id, s)
    }
  const count = new Map<string, number>()
  for (const s of went.values()) for (const t of s.topics) count.set(t, (count.get(t) ?? 0) + 1)
  const topTopics = [...count.entries()]
    .sort((a, b) => b[1] - a[1])
    .map(([id]) => topics.find((t) => t.id === id))
    .filter((t) => t && !t.hidden)
    .slice(0, 2)
    .map((t) => t!.name)
  const talks = [...myTalks(card.name).filter((f) => contribs.confirmed.includes(f.talk.title)).map((f) => f.talk.title), ...contribs.manual.map((m) => m.title)]
  const lines = myDays.map((d) => ({ day: d, text: (words[d.id] ?? '').trim() })).filter((w) => w.text)
  return { daysThere: myDays.length, sessions: went.size, topTopics, talks, people, lines, thanked }
}

/** Thanks for coming: the week in numbers, and a button that plays it as colourful cards. */
export function ThanksRecap() {
  const w = useWeek()
  const [open, setOpen] = useState(false)
  const close = useCallback(() => setOpen(false), [])
  return (
    <section className="recap-hero" aria-labelledby="recap-h">
      <div className="recap-head">
        <div>
          <span className="kicker">Thanks for coming</span>
          <h2 id="recap-h">Your week, in a minute</h2>
        </div>
        <Mascot pose="wave" size={92} halo className="recap-hero-mascot" />
      </div>
      <ul className="recap-stats">
        <li>
          <strong>{w.daysThere}</strong> {w.daysThere === 1 ? 'day' : 'days'}
        </li>
        <li>
          <strong>{w.sessions}</strong> sessions
        </li>
        <li>
          <strong>{w.people.length}</strong> {w.people.length === 1 ? 'person' : 'people'}
        </li>
        {w.talks.length > 0 && (
          <li>
            <strong>{w.talks.length}</strong> {w.talks.length === 1 ? 'talk given' : 'talks given'}
          </li>
        )}
      </ul>
      <button className="btn btn-light btn-block" onClick={() => setOpen(true)} aria-haspopup="dialog">
        <Play size={18} aria-hidden="true" /> Play my recap
      </button>
      {open && <RecapPlayer onClose={close} />}
    </section>
  )
}

type Slide = { tone: string; pose: Pose; big: string; line: string; sub?: string; long?: boolean }

const list = (xs: string[]) => (xs.length <= 1 ? xs.join('') : `${xs.slice(0, -1).join(', ')} and ${xs[xs.length - 1]}`)

/** Full-screen recap cards. Moves only when you tap: no auto-advance, so everyone can read at their own pace. */
function RecapPlayer({ onClose }: { onClose: () => void }) {
  const w = useWeek()
  const slides: Slide[] = [
    { tone: 'berry', pose: 'cheer', big: String(w.daysThere), line: w.daysThere === 1 ? 'day at CHI 2027' : 'days at CHI 2027', sub: 'Pittsburgh, 10 to 14 May' },
    {
      tone: 'lilac',
      pose: 'think',
      big: String(w.sessions),
      line: 'sessions you went to',
      sub: w.topTopics.length ? `Top topics: ${w.topTopics.join(' · ')}` : 'A bit of everything',
    },
  ]
  if (w.talks.length)
    slides.push({
      tone: 'navy',
      pose: 'mic',
      big: String(w.talks.length),
      line: w.talks.length === 1 ? 'talk you gave' : 'talks you gave',
      sub: w.talks.length === 1 ? `“${w.talks[0]}”` : 'You shared your work with CHI. That takes courage.',
    })
  slides.push({
    tone: 'pink',
    pose: 'wave',
    big: String(w.people.length),
    line: w.people.length === 1 ? 'person you connected with' : 'people you connected with',
    sub: w.people.length ? list(w.people.slice(0, 3).map((p) => p.name)) + (w.people.length > 3 ? ` and ${w.people.length - 3} more` : '') : 'Next year, a badge scan takes one second.',
  })
  if (w.thanked.length) slides.push({ tone: 'mint', pose: 'talk', big: String(w.thanked.length), line: w.thanked.length === 1 ? 'speaker you thanked' : 'speakers you thanked', sub: list(w.thanked.slice(0, 3)) })
  if (w.lines.length)
    slides.push({
      tone: 'mint',
      pose: 'write',
      big: w.lines[0].text,
      long: w.lines[0].text.length > 6,
      line: 'what stuck with you',
      sub: w.lines
        .slice(1, 4)
        .map((l) => `${l.day.short}: ${l.text}`)
        .join(' · '),
    })
  slides.push({ tone: 'purple', pose: 'wave', big: 'See you in Cape Town', long: true, line: 'CHI 2028, 8 to 12 May 2028', sub: 'Thanks for being part of CHI this year.' })

  const [i, setI] = useState(0)
  const ref = useRef<HTMLDivElement>(null)
  const s = slides[i]
  const last = i === slides.length - 1
  const next = () => (last ? onClose() : setI(i + 1))
  const back = () => setI(Math.max(0, i - 1))

  useEffect(() => {
    const before = document.activeElement as HTMLElement | null
    ref.current?.querySelector<HTMLElement>('.recap-close')?.focus()
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose()
    }
    window.addEventListener('keydown', onKey)
    document.body.style.overflow = 'hidden'
    return () => {
      window.removeEventListener('keydown', onKey)
      document.body.style.overflow = ''
      before?.focus()
    }
  }, [onClose])

  return (
    <div ref={ref} className={`recap-player tone-${s.tone}`} role="dialog" aria-modal="true" aria-label="Your week, in a minute">
      <div className="recap-bars" aria-hidden="true">
        {slides.map((_, n) => (
          <i key={n} className={n <= i ? 'on' : ''} />
        ))}
      </div>
      <div className="recap-top">
        <span className="recap-brand" aria-hidden="true">
          Span · CHI 2027
        </span>
        <button className="recap-close" onClick={onClose} aria-label="Close recap">
          <X size={22} aria-hidden="true" />
        </button>
      </div>
      {/* Tap left to go back, right to go on, like stories. The buttons below do the same for keyboards and screen readers. */}
      <button className="recap-tap left" onClick={back} tabIndex={-1} aria-hidden="true" />
      <button className="recap-tap right" onClick={next} tabIndex={-1} aria-hidden="true" />
      <div className="recap-slide" key={i} aria-live="polite">
        <Mascot pose={s.pose} size={150} halo={['berry', 'navy', 'purple'].includes(s.tone)} className="recap-mascot" />
        <p className={`recap-big${s.long ? ' long' : ''}`}>{s.big}</p>
        <p className="recap-line">{s.line}</p>
        {s.sub && <p className="recap-sub">{s.sub}</p>}
        <p className="sr-only">
          Card {i + 1} of {slides.length}
        </p>
      </div>
      <div className="recap-actions">
        <button className="btn recap-btn-soft" onClick={back} disabled={i === 0}>
          <ArrowLeft size={18} aria-hidden="true" /> Back
        </button>
        <button className="btn recap-btn" onClick={next}>
          {last ? 'Done' : 'Next'} {!last && <ArrowRight size={18} aria-hidden="true" />}
        </button>
      </div>
    </div>
  )
}

/** The mascot's tips for the weeks after CHI. Each tip is a real action. */
export function AfterTips() {
  const people = useStore((s) => s.people)
  const first = people[0]
  return (
    <section className="section" aria-labelledby="tips-h">
      <h2 id="tips-h" className="h-ico">
        <span className="h-ico-badge yellow" aria-hidden="true">
          <Lightbulb size={18} />
        </span>
        A few tips for after CHI
      </h2>
      <ul className="card bye-list">
        <li>
          <a className="bye-row" href="#/saved">
            <span className="tile-icon" aria-hidden="true">
              <MessageCircle size={18} />
            </span>
            <span className="bye-text">
              <strong>Follow up with the people you met</strong>
              <span className="meta">{first ? `One message a day is enough. Start with ${first.name.split(' ')[0]}.` : 'One message a day is enough.'}</span>
            </span>
            <ChevronRight size={20} aria-hidden="true" />
          </a>
        </li>
        <li>
          <a className="bye-row" href="#/saved/summaries">
            <span className="tile-icon" aria-hidden="true">
              <NotebookPen size={18} />
            </span>
            <span className="bye-text">
              <strong>Catch up on what you missed</strong>
              <span className="meta">Your 2nd and 3rd choices are summed up in Saved</span>
            </span>
            <ChevronRight size={20} aria-hidden="true" />
          </a>
        </li>
        <li>
          <a className="bye-row" href={OFFICIAL_PROGRAMME} target="_blank" rel="noopener noreferrer">
            <span className="tile-icon" aria-hidden="true">
              <BookOpen size={18} />
            </span>
            <span className="bye-text">
              <strong>Read the papers you liked</strong>
              <span className="meta">Papers and talk videos stay online</span>
            </span>
            <ExternalLink size={18} aria-hidden="true" />
            <NewTab />
          </a>
        </li>
      </ul>
    </section>
  )
}

/** The road to CHI 2028, month by month. Dates past the official ones are estimates from earlier years. */
const ROAD = [
  { when: 'Now', what: 'The CHI 2028 website is up', sub: 'Volunteer calls and news start here' },
  { when: 'Mid Sep 2027', what: 'Paper deadline', sub: 'Usually mid September. CHI 2027’s was 10 September' },
  { when: 'Dec 2027', what: 'Paper decisions', sub: 'Accepted papers hear back before the holidays' },
  { when: 'Jan 2028', what: 'Posters, demos and short formats', sub: 'Late-breaking work and demos are due around January' },
  { when: 'Early 2028', what: 'Registration opens', sub: 'Student volunteer and travel grant calls come out too' },
  { when: '8 to 12 May 2028', what: 'CHI 2028 in Cape Town', sub: 'The first CHI in Africa', main: true },
]

const MORE = [
  { name: 'DIS 2027', where: 'Stockholm', when: '28 Jun to 2 Jul 2027', href: 'https://dis.acm.org/2027/' },
  { name: 'UIST 2027', where: 'Vienna', when: '27 to 29 Oct 2027', href: 'https://uist.acm.org/' },
]

export function WhatsNext() {
  return (
    <section className="section" aria-labelledby="next-h">
      <h2 id="next-h" className="h-ico">
        <span className="h-ico-badge violet" aria-hidden="true">
          <CalendarClock size={18} />
        </span>
        What happens next
      </h2>
      <div className="card road-card">
        <ol className="road">
          {ROAD.map((r) => (
            <li key={r.when} className={r.main ? 'main' : undefined}>
              <span className="road-dot" aria-hidden="true" />
              <span className="road-when">{r.when}</span>
              <strong>{r.what}</strong>
              <span className="meta">{r.sub}</span>
            </li>
          ))}
        </ol>
        <p className="meta road-note">Dates after May 2027 are estimates from past years. The official site has the real ones.</p>
        <a className="btn btn-dark btn-block" href={CHI_2028} target="_blank" rel="noopener noreferrer">
          Visit the CHI 2028 website <ExternalLink size={16} aria-hidden="true" />
          <NewTab />
        </a>
      </div>
      <h3 className="more-h h-ico">
        <span className="h-ico-badge pink" aria-hidden="true">
          <Globe size={18} />
        </span>
        More conferences this year
      </h3>
      <ul className="card bye-list">
        {MORE.map((c) => (
          <li key={c.name}>
            <a className="bye-row" href={c.href} target="_blank" rel="noopener noreferrer">
              <span className="bye-text">
                <strong>{c.name}</strong>
                <span className="meta">
                  {c.where} · {c.when}
                </span>
              </span>
              <ExternalLink size={18} aria-hidden="true" />
              <NewTab />
            </a>
          </li>
        ))}
        <li>
          <a className="bye-row" href={SIGCHI_UPCOMING} target="_blank" rel="noopener noreferrer">
            <span className="bye-text">
              <strong>All SIGCHI conferences</strong>
              <span className="meta">Dates and places for the year ahead</span>
            </span>
            <ExternalLink size={18} aria-hidden="true" />
            <NewTab />
          </a>
        </li>
      </ul>
    </section>
  )
}

/** Bridge to 2028: offer to welcome a first-timer next year. Nothing is shared now. */
export function BridgeTo2028() {
  const on = useStore((s) => s.bridge) ?? false
  const wasNew = useStore((s) => s.prefs.firstChi)
  return (
    <section className="card bridge-card" aria-labelledby="bridge-h">
      <span className="kicker">
        <HeartHandshake size={16} aria-hidden="true" /> Bridge to 2028
      </span>
      <Mascot pose="sign" size={112} className="bridge-mascot" />
      <h2 id="bridge-h">{wasNew ? 'You were new once. Be someone’s first friend?' : 'Be a first-timer’s first friend?'}</h2>
      <p className="meta">Next year, Span can ask you to meet one newcomer for coffee. Nothing is shared until you say yes then.</p>
      <button className={`btn btn-block ${on ? 'btn-soft' : 'btn-dark'}`} aria-pressed={on} onClick={() => setState((s) => ({ ...s, bridge: !on }))}>
        {on ? (
          <>
            <Check size={18} aria-hidden="true" /> You’re in. We’ll ask next year
          </>
        ) : (
          'Yes, ask me next year'
        )}
      </button>
    </section>
  )
}
