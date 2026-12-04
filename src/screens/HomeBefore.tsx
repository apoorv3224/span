import { useCallback, useState, type ReactNode } from 'react'
import {
  ArrowUpRight, ChevronDown, Bike, Bus, CalendarCheck, CalendarRange, Car, Check, ChevronRight, Clock, Coffee, Footprints, Landmark, MapPin, Mic, Plane, UserRoundPen, Utensils,
} from 'lucide-react'
import { sessions } from '../lib/data'
import { dayById } from '../lib/planner'
import { myTalks, OFFICIAL_ATTENDEES, OFFICIAL_SITE, VENUE } from '../lib/mine'
import { setState, useStore } from '../lib/store'
import { prettyDate } from '../lib/time'
import { Sheet } from '../components/Sheet'

const CHECKLIST = [
  { id: 'id', label: 'Photo ID or passport' },
  { id: 'qr', label: 'Registration QR on your phone' },
  { id: 'badge', label: 'Collect your badge early, from 07:30' },
  { id: 'power', label: 'Charger and power bank' },
  { id: 'jacket', label: 'A light jacket (rooms run cold)' },
]

export const External = ({ href, children, className = 'link-btn' }: { href: string; children: ReactNode; className?: string }) => (
  <a className={className} href={href} target="_blank" rel="noopener noreferrer">
    {children}
    <ArrowUpRight size={16} aria-hidden="true" />
    <span className="sr-only">(opens in a new tab)</span>
  </a>
)

type Drawer = 'venue' | 'food' | 'pgh' | null

export default function BeforeChi() {
  const [drawer, setDrawer] = useState<Drawer>(null)
  const close = useCallback(() => setDrawer(null), [])
  return (
    <>
      <ReadyForDayOne />
      <VenueCard onOpen={() => setDrawer('venue')} />
      <QuickGrid />
      <section className="section" aria-labelledby="good-title">
        <h2 id="good-title">Good to know</h2>
        <div className="info-list card">
          <button className="info-row" onClick={() => setDrawer('food')} aria-haspopup="dialog">
            <span className="tile-icon" aria-hidden="true">
              <Utensils size={20} />
            </span>
            <span className="info-text">
              <strong>Food at CHI</strong>
              <span className="meta">Lunch, snacks and costs</span>
            </span>
            <ChevronRight size={20} aria-hidden="true" />
          </button>
          <button className="info-row" onClick={() => setDrawer('pgh')} aria-haspopup="dialog">
            <span className="tile-icon" aria-hidden="true">
              <Landmark size={20} />
            </span>
            <span className="info-text">
              <strong>Pittsburgh 101</strong>
              <span className="meta">Sights, cafés and getting around</span>
            </span>
            <ChevronRight size={20} aria-hidden="true" />
          </button>
        </div>
      </section>

      {drawer === 'venue' && <VenueSheet onClose={close} />}
      {drawer === 'food' && <FoodSheet onClose={close} />}
      {drawer === 'pgh' && <PittsburghSheet onClose={close} />}
    </>
  )
}

/* ---------- Ready for Day 1 ---------- */

function ReadyForDayOne() {
  const done = useStore((s) => s.checklist)
  const ready = useStore((s) => s.ready)
  const count = CHECKLIST.filter((c) => done.includes(c.id)).length
  const all = count === CHECKLIST.length
  const [open, setOpen] = useState(true)
  const toggle = (id: string) =>
    setState((s) => ({ ...s, checklist: s.checklist.includes(id) ? s.checklist.filter((x) => x !== id) : [...s.checklist, id] }))

  return (
    <section className="section" aria-labelledby="ready-title">
      <div className="section-head">
        <h2 id="ready-title">Ready for Day 1?</h2>
        <External href={OFFICIAL_SITE}>View official site</External>
      </div>

      {ready ? (
        <div className="card ready-done">
          <span className="done-circle" aria-hidden="true">
            <Check size={20} strokeWidth={3} />
          </span>
          <p style={{ flex: 1 }}>
            <strong>You&rsquo;re all set</strong>
            <span className="meta" style={{ display: 'block', fontSize: '0.875rem' }}>
              All {CHECKLIST.length} things packed
            </span>
          </p>
          <button className="link-btn" onClick={() => setState((s) => ({ ...s, ready: false }))}>
            Show list
          </button>
        </div>
      ) : (
        <div className="card">
          <button className="accordion-btn" aria-expanded={open} aria-controls="ready-panel" onClick={() => setOpen(!open)}>
            <span aria-live="polite">
              {count} of {CHECKLIST.length} done
            </span>
            <span className="acc-label">{open ? 'Hide' : 'Show'} list</span>
            <ChevronDown size={20} aria-hidden="true" className="acc-chev" />
          </button>
          <div className="progress" aria-hidden="true">
            <i style={{ width: `${(count / CHECKLIST.length) * 100}%` }} />
          </div>
          <div id="ready-panel" hidden={!open}>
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
          </div>
          {all && (
            <button className="btn btn-dark btn-block" onClick={() => setState((s) => ({ ...s, ready: true }))}>
              <Check size={18} aria-hidden="true" /> I&rsquo;m ready
            </button>
          )}
        </div>
      )}
    </section>
  )
}

/* ---------- Venue ---------- */

function VenueCard({ onOpen }: { onOpen: () => void }) {
  return (
    <section className="card venue-row" aria-labelledby="venue-title">
      <div className="venue-info">
        <span className="kicker">Venue</span>
        <h2 id="venue-title">{VENUE.name}</h2>
        <p className="venue-line">
          <MapPin size={15} aria-hidden="true" /> 1000 Fort Duquesne Blvd
        </p>
        <p className="venue-line">
          <Clock size={15} aria-hidden="true" /> Badges Mon, 07:30
        </p>
        <button className="link-btn" onClick={onOpen} aria-haspopup="dialog">
          View directions <ChevronRight size={16} aria-hidden="true" />
        </button>
      </div>
      <figure className="venue-thumb">
        <img src="./img/venue.jpg" alt="The convention center beside the river" width={1000} height={750} loading="lazy" />
        <figcaption className="credit">
          Photo:{' '}
          <a href="https://www.pittsburghcc.com/" target="_blank" rel="noopener noreferrer">
            pittsburghcc.com
          </a>
        </figcaption>
      </figure>
    </section>
  )
}

function Row({ icon, title, children }: { icon: ReactNode; title: string; children: ReactNode }) {
  return (
    <li className="how-row">
      <span className="tile-icon" aria-hidden="true">
        {icon}
      </span>
      <span>
        <strong>{title}</strong>
        <span className="meta" style={{ display: 'block' }}>
          {children}
        </span>
      </span>
    </li>
  )
}

function VenueSheet({ onClose }: { onClose: () => void }) {
  return (
    <Sheet title="Getting to the venue" onClose={onClose}>
      <p>
        <strong>{VENUE.name}</strong>
        <span className="meta" style={{ display: 'block' }}>
          {VENUE.address}
        </span>
      </p>
      <div className="timebox">
        <p>
          <strong>Mon 10 May</strong>
        </p>
        <p className="meta-row">
          <span>07:30 badges open, Hall A</span>
          <span>09:00 opening keynote</span>
        </p>
      </div>
      <ul className="how-list">
        <Row icon={<Footprints size={20} />} title="Walk">
          About 10 minutes from most downtown hotels.
        </Row>
        <Row icon={<Plane size={20} />} title="From the airport">
          28X Airport Flyer bus to downtown, about 45 minutes. A taxi takes about 25.
        </Row>
        <Row icon={<Bus size={20} />} title="Bus and light rail">
          The T light rail is free downtown. Get off at Gateway or Wood Street.
        </Row>
        <Row icon={<Bike size={20} />} title="Bike">
          A riverside trail runs right past the venue.
        </Row>
        <Row icon={<Car size={20} />} title="Car">
          Parking under the venue fills early. Public transport is easier.
        </Row>
      </ul>
      <p className="footnote" style={{ textAlign: 'left' }}>
        Travel times are estimates. Check the official site before you go.
      </p>
      <div className="sheet-actions">
        <External href={VENUE.maps} className="btn btn-dark">
          Open in Maps
        </External>
        <External href={OFFICIAL_ATTENDEES} className="btn btn-soft">
          Official site
        </External>
      </div>
    </Sheet>
  )
}

/* ---------- 2x2 grid ---------- */

function QuickGrid() {
  const card = useStore((s) => s.card)
  const prefs = useStore((s) => s.prefs)
  const talks = myTalks(card.name)
  const first = talks[0]
  const firstBlock = first && dayById(first.session.day).blocks.find((b) => b.id === first.session.block)
  return (
    <nav aria-label="Get ready" className="grid-2">
      <a className="tile" href="#/me">
        <span className="tile-icon" aria-hidden="true">
          <UserRoundPen size={20} />
        </span>
        <strong>Fill your profile</strong>
        <span className="meta">Shared when people scan you</span>
      </a>
      <a className="tile" href="#/plan">
        <span className="tile-icon" aria-hidden="true">
          <CalendarCheck size={20} />
        </span>
        <strong>Plan your agenda</strong>
        <span className="meta">{prefs.topics.length} topics picked</span>
      </a>
      <a className="tile" href="#/schedule">
        <span className="tile-icon" aria-hidden="true">
          <CalendarRange size={20} />
        </span>
        <strong>See full schedule</strong>
        <span className="meta">{sessions.length} items, 5 days</span>
      </a>
      <a className="tile" href="#/presentations">
        <span className="tile-icon" aria-hidden="true">
          <Mic size={20} />
        </span>
        <strong>My presentations</strong>
        <span className="meta">{first ? `${prettyDate(dayById(first.session.day).date)}, ${first.talk.time ?? firstBlock?.start}` : 'None listed'}</span>
      </a>
    </nav>
  )
}

/* ---------- Food and Pittsburgh ---------- */

function FoodSheet({ onClose }: { onClose: () => void }) {
  return (
    <Sheet title="Food at CHI" onClose={onClose}>
      <ul className="how-list">
        <Row icon={<Coffee size={20} />} title="Coffee and snacks: included">
          At every break, 10:30 and 15:45, in the halls.
        </Row>
        <Row icon={<Utensils size={20} />} title="Lunch: not included">
          Lunch boxes are sold at the Hall A desk, about $18. Buy one in the morning. Vegetarian, vegan, halal and gluten-free.
        </Row>
        <Row icon={<Footprints size={20} />} title="Or eat out">
          Market Square, 8 min walk. Strip District food stalls, 10 min walk.
        </Row>
        <Row icon={<Check size={20} />} title="Receptions">
          Food is served at the welcome and poster receptions.
        </Row>
      </ul>
      <p className="footnote" style={{ textAlign: 'left' }}>
        Demo info. Prices and menus will be confirmed on the official site.
      </p>
      <External href={OFFICIAL_ATTENDEES} className="btn btn-soft">
        Official attendee info
      </External>
    </Sheet>
  )
}

function PittsburghSheet({ onClose }: { onClose: () => void }) {
  return (
    <Sheet title="Pittsburgh 101" onClose={onClose}>
      <p className="meta">A city of rivers, hills and 446 bridges. The yellow ones inspired CHI 2027&rsquo;s theme.</p>
      <ul className="how-list">
        <Row icon={<Landmark size={20} />} title="See">
          Duquesne Incline for the view. Point State Park where the rivers meet.
        </Row>
        <Row icon={<Coffee size={20} />} title="Eat and drink">
          The Strip District for coffee, markets and snacks. Try pierogies.
        </Row>
        <Row icon={<Bus size={20} />} title="Get around">
          Downtown is walkable. The T light rail is free downtown.
        </Row>
      </ul>
      <External href={OFFICIAL_SITE} className="btn btn-dark">
        More on the CHI 2027 site
      </External>
    </Sheet>
  )
}
