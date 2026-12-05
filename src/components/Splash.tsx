import { useEffect, useRef, useState, type TouchEvent } from 'react'
import { ArrowRight, Users, CalendarCheck, QrCode } from 'lucide-react'
import { Mascot } from './Mascot'

/** Logo screen: the mascot pops up and waves, then the name, then the tagline. Stays 3 seconds; a tap skips it. */
export function LogoScreen({ onDone }: { onDone: () => void }) {
  useEffect(() => {
    const t = setTimeout(onDone, 3000)
    return () => clearTimeout(t)
  }, [onDone])
  return (
    <div className="logo-screen" role="button" tabIndex={0} aria-label="Span. Your bridge through CHI 2027. Tap to continue." onClick={onDone} onKeyDown={(e) => (e.key === 'Enter' || e.key === ' ') && onDone()}>
      <div className="logo-glow" aria-hidden="true" />
      <div className="logo-stack" aria-hidden="true">
        <Mascot pose="wave" size={200} className="logo-mascot" />
        <p className="logo-name">Span</p>
        <p className="logo-tag">Your bridge through CHI 2027</p>
      </div>
      <p className="logo-foot" aria-hidden="true">
        10 to 14 May · Pittsburgh
      </p>
    </div>
  )
}

const CARDS = [
  {
    id: 'agenda',
    title: 'An agenda planned around you',
    body: 'Pick what you care about. Span plans every slot with a 1st choice and 2 backups, and you can change anything.',
    art: <AgendaArt />,
  },
  {
    id: 'people',
    title: 'Meet the right people',
    body: 'Scan a badge to save someone in a second. Span suggests who to meet, based on your profile.',
    art: <PeopleArt />,
  },
  {
    id: 'week',
    title: 'Before, during and after CHI',
    body: 'Get ready before you fly, find your way each day, and follow up once you are home.',
    art: <WeekArt />,
  },
]

/** Three intro screens, shown once on first open. */
export function Intro({ onDone }: { onDone: () => void }) {
  const [i, setI] = useState(0)
  const startX = useRef<number | null>(null)
  const headRef = useRef<HTMLHeadingElement>(null)
  const last = i === CARDS.length - 1
  const card = CARDS[i]

  useEffect(() => {
    headRef.current?.focus()
  }, [i])

  const go = (n: number) => setI(Math.max(0, Math.min(CARDS.length - 1, n)))
  const onTouchStart = (e: TouchEvent) => (startX.current = e.touches[0].clientX)
  const onTouchEnd = (e: TouchEvent) => {
    if (startX.current === null) return
    const dx = e.changedTouches[0].clientX - startX.current
    if (dx < -40) go(i + 1)
    if (dx > 40) go(i - 1)
    startX.current = null
  }

  return (
    <div className="intro" role="dialog" aria-modal="true" aria-labelledby="intro-title" onTouchStart={onTouchStart} onTouchEnd={onTouchEnd}>
      <div className="intro-top">
        <span className="intro-brand" aria-hidden="true">
          <Mascot pose="idle" size={36} /> Span
        </span>
        <button className="intro-skip" onClick={onDone}>
          Skip
        </button>
      </div>
      <div className="intro-art" key={card.id} aria-hidden="true">
        {card.art}
      </div>
      <div className="intro-copy" key={`c-${card.id}`}>
        <p className="intro-step">
          {i + 1} of {CARDS.length}
        </p>
        <h1 id="intro-title" ref={headRef} tabIndex={-1}>
          {card.title}
        </h1>
        <p className="intro-body">{card.body}</p>
      </div>
      <div className="intro-foot">
        <div className="intro-dots" role="group" aria-label="Intro screens">
          {CARDS.map((c, n) => (
            <button key={c.id} className="intro-dot" aria-label={`Screen ${n + 1}: ${c.title}`} aria-current={n === i ? 'step' : undefined} onClick={() => go(n)}>
              <i />
            </button>
          ))}
        </div>
        <button className="btn btn-dark intro-next" onClick={() => (last ? onDone() : go(i + 1))}>
          {last ? 'Get started' : 'Next'} <ArrowRight size={18} aria-hidden="true" />
        </button>
      </div>
    </div>
  )
}

function AgendaArt() {
  return (
    <div className="art art-agenda">
      <div className="art-icon">
        <CalendarCheck size={22} />
      </div>
      <div className="art-card a1">
        <span className="art-time">11:15</span>
        <span className="art-tag">1st choice</span>
        <b>Blind and low-vision navigation</b>
        <span className="art-reason">Matches your topic: Accessibility</span>
      </div>
      <div className="art-card a2">
        <b>2 backups</b>
        <span>Data stories · Research through design</span>
      </div>
    </div>
  )
}

function PeopleArt() {
  return (
    <div className="art art-people">
      <div className="art-icon">
        <QrCode size={22} />
      </div>
      <div className="art-card p1">
        <span className="art-avatar">AO</span>
        <span>
          <b>Amara Okafor</b>
          <span>Care robots · Lagos</span>
          <span className="art-pill">
            <Users size={14} /> Suggested for you
          </span>
        </span>
      </div>
      <div className="art-card p2">
        <span className="art-avatar b">PN</span>
        <span>
          <b>Priya Nair</b>
          <span>Saved from a badge scan</span>
        </span>
      </div>
    </div>
  )
}

function WeekArt() {
  return (
    <div className="art art-week">
      <ol className="art-steps">
        <li>
          <b>Before</b>
          <span>Profile, plan, badge</span>
        </li>
        <li className="on">
          <b>During</b>
          <span>Up next, map, people</span>
        </li>
        <li>
          <b>After</b>
          <span>Recap, follow-ups</span>
        </li>
      </ol>
      <Mascot pose="cheer" size={110} className="art-mascot" />
    </div>
  )
}
