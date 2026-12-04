import { useCallback, useState, type ReactNode } from 'react'
import {
  ArrowUpRight, Bus, CalendarCheck, CalendarDays, CalendarRange, Check, ChevronRight, Coffee, Footprints, Gift, Info, Landmark, ListChecks, Lock, MapPin, MessagesSquare, Mic, Sprout, UsersRound, UserRoundPen, Utensils,
} from 'lucide-react'
import { OFFICIAL_ATTENDEES, OFFICIAL_SITE, VENUE } from '../lib/mine'
import { useStore, type State } from '../lib/store'
import { Sheet } from '../components/Sheet'
import { Teaser } from '../components/Teaser'

export const CHECKLIST = [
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

type Drawer = 'venue' | 'discord' | 'about' | 'food' | 'pgh' | null

export default function BeforeChi() {
  const [drawer, setDrawer] = useState<Drawer>(null)
  const close = useCallback(() => setDrawer(null), [])
  return (
    <>
      <Countdown />
      <Teaser />
      <QuickLinks onVenue={() => setDrawer('venue')} onDiscord={() => setDrawer('discord')} />
      <RewardTasks />
      <section className="section" aria-labelledby="good-title">
        <h2 id="good-title">Good to know</h2>
        <div className="info-list card">
          <button className="info-row" onClick={() => setDrawer('about')} aria-haspopup="dialog">
            <span className="tile-icon" aria-hidden="true">
              <Info size={20} />
            </span>
            <span className="info-text">
              <strong>Know more about CHI</strong>
              <span className="meta">What it is and who runs it</span>
            </span>
            <ChevronRight size={20} aria-hidden="true" />
          </button>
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
      {drawer === 'discord' && <DiscordSheet onClose={close} />}
      {drawer === 'about' && <AboutSheet onClose={close} />}
      {drawer === 'food' && <FoodSheet onClose={close} />}
      {drawer === 'pgh' && <PittsburghSheet onClose={close} />}
    </>
  )
}

/* ---------- Countdown ---------- */

/** Days until CHI opens, from the real date. In CHI week the app switches to the live Home. */
export function daysLeft(today = new Date()) {
  const start = new Date(2027, 4, 10)
  const t = new Date(today.getFullYear(), today.getMonth(), today.getDate())
  return Math.max(1, Math.round((start.getTime() - t.getTime()) / 86400000))
}

function Countdown() {
  const n = daysLeft()
  return (
    <section className="countdown" aria-label={`${n} ${n === 1 ? 'day' : 'days'} to go until CHI 2027, 10 to 14 May 2027 in Pittsburgh`}>
      <div className="countdown-main" aria-hidden="true">
        <span className="countdown-num">{n}</span>
        <span className="countdown-label">
          <strong>{n === 1 ? 'day' : 'days'} to go</strong>
          <span>until CHI 2027</span>
        </span>
      </div>
      <div className="chips countdown-chips" aria-hidden="true">
        <span className="chip">
          <CalendarDays size={14} /> 10 to 14 May 2027
        </span>
        <span className="chip">
          <MapPin size={14} /> Pittsburgh, USA
        </span>
      </div>
    </section>
  )
}

/* ---------- Three quick links ---------- */

function QuickLinks({ onVenue, onDiscord }: { onVenue: () => void; onDiscord: () => void }) {
  return (
    <nav aria-label="Conference basics" className="grid-3">
      <button className="tile tile-sm" onClick={onVenue} aria-haspopup="dialog">
        <span className="tile-icon" aria-hidden="true">
          <MapPin size={20} />
        </span>
        <strong>View Venue</strong>
      </button>
      <button className="tile tile-sm" onClick={onDiscord} aria-haspopup="dialog">
        <span className="tile-icon" aria-hidden="true">
          <MessagesSquare size={20} />
        </span>
        <strong>Discord groups</strong>
      </button>
      <a className="tile tile-sm" href="#/schedule">
        <span className="tile-icon" aria-hidden="true">
          <CalendarRange size={20} />
        </span>
        <strong>Full agenda</strong>
      </a>
    </nav>
  )
}

/* ---------- Four tasks for a surprise ---------- */

/** How many of the 4 before-CHI tasks are done. */
export function tasksDone(s: State) {
  return [
    s.tasks.includes('profile'),
    s.tasks.includes('plan'),
    s.tasks.includes('talks'),
    s.ready || CHECKLIST.every((c) => s.checklist.includes(c.id)),
  ].filter(Boolean).length
}

function RewardTasks() {
  const tasks = useStore((s) => s.tasks)
  const checklist = useStore((s) => s.checklist)
  const ready = useStore((s) => s.ready)
  const items = [
    { id: 'profile', href: '#/setup', icon: <UserRoundPen size={20} />, title: 'Fill your profile', done: tasks.includes('profile') },
    { id: 'plan', href: tasks.includes('plan') ? '#/agenda/mon' : '#/plan', icon: <CalendarCheck size={20} />, title: 'Plan your agenda', done: tasks.includes('plan') },
    { id: 'talks', href: '#/presentations', icon: <Mic size={20} />, title: 'Add your contributions', done: tasks.includes('talks') },
    {
      id: 'check',
      href: '#/checklist',
      icon: <ListChecks size={20} />,
      title: 'Checklist for Day 1',
      done: ready || CHECKLIST.every((c) => checklist.includes(c.id)),
    },
  ]
  const count = items.filter((i) => i.done).length
  const all = count === items.length

  return (
    <section className="section reward-panel" aria-labelledby="reward-title">
      <div className="reward-head">
        <span className="reward-icon" aria-hidden="true">
          <Gift size={22} />
        </span>
        <div>
          <h2 id="reward-title">Unlock a surprise at CHI</h2>
          <p className="meta">Finish these 4 in order before the conference starts.</p>
        </div>
      </div>
      <div className="progress" aria-hidden="true">
        <i style={{ width: `${(count / items.length) * 100}%` }} />
      </div>
      <p className="meta reward-count" aria-live="polite">
        {all ? 'All done. Your surprise is waiting at CHI.' : `${count} of ${items.length} done`}
      </p>
      <ol className="grid-2 reward-grid">
        {items.map((i, n) => {
          const locked = !i.done && items.slice(0, n).some((x) => !x.done)
          const top = (
            <span className="tile-top">
              <span className="tile-num" aria-hidden="true">
                {n + 1}
              </span>
              {i.done ? (
                <span className="done-badge">
                  <Check size={14} strokeWidth={3} aria-hidden="true" /> Done
                </span>
              ) : locked ? (
                <span className="lock-badge">
                  <Lock size={13} aria-hidden="true" /> Locked
                </span>
              ) : (
                <span className="todo-badge">Pending</span>
              )}
            </span>
          )
          return (
            <li key={i.id}>
              {locked ? (
                <div className="tile tile-locked" aria-disabled="true">
                  {top}
                  <span className="tile-icon" aria-hidden="true">
                    {i.icon}
                  </span>
                  <strong>
                    <span className="sr-only">Step {n + 1}, locked. </span>
                    {i.title}
                  </strong>
                  <span className="tile-hint">Finish step {n} first</span>
                </div>
              ) : (
                <a className={`tile${i.done ? ' tile-done' : ''}`} href={i.href}>
                  {top}
                  <span className="tile-icon" aria-hidden="true">
                    {i.icon}
                  </span>
                  <strong>
                    <span className="sr-only">Step {n + 1}{i.done ? ', done' : ', pending'}. </span>
                    {i.title}
                  </strong>
                </a>
              )}
            </li>
          )
        })}
      </ol>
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

export function VenueSheet({ onClose }: { onClose: () => void }) {
  return (
    <Sheet title="Venue" onClose={onClose}>
      <figure className="venue-hero">
        <img src="./img/venue.jpg" alt="The convention center beside the river" width={1000} height={750} />
        <figcaption className="credit">
          Photo:{' '}
          <a href="https://www.pittsburghcc.com/" target="_blank" rel="noopener noreferrer">
            pittsburghcc.com
          </a>
        </figcaption>
      </figure>
      <div className="venue-name">
        <strong>{VENUE.name}</strong>
        <p className="venue-line">
          <MapPin size={16} aria-hidden="true" /> {VENUE.address}
        </p>
      </div>
      <div className="venue-when">
        <div className="venue-date" aria-label="Monday 10 May 2027">
          <span className="venue-month" aria-hidden="true">May</span>
          <span className="venue-day" aria-hidden="true">10</span>
          <span className="venue-wd" aria-hidden="true">Mon</span>
        </div>
        <ul className="venue-times">
          <li>
            <span className="venue-time">07:30</span> Badges open, Hall A
          </li>
          <li>
            <span className="venue-time">09:00</span> Opening keynote
          </li>
          <li className="meta">Conference runs Mon 10 to Fri 14 May</li>
        </ul>
      </div>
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

/* ---------- Discord and About CHI ---------- */

export function DiscordSheet({ onClose }: { onClose: () => void }) {
  return (
    <Sheet title="Discord groups to join" onClose={onClose}>
      <p className="meta">Meet people before you land. Most CHI chat happens on the conference Discord.</p>
      <ul className="how-list">
        <Row icon={<MessagesSquare size={20} />} title="CHI 2027 conference server">
          Announcements, room changes and a channel for every track.
        </Row>
        <Row icon={<Sprout size={20} />} title="Newcomers">
          First-time attendees, meet-ups and questions you might feel shy to ask.
        </Row>
        <Row icon={<UsersRound size={20} />} title="Your topic channels">
          Accessibility, AI, health, games and more. Find people who work on what you do.
        </Row>
        <Row icon={<MapPin size={20} />} title="Pittsburgh locals and roommates">
          Share rides from the airport, find roommates and dinner plans.
        </Row>
      </ul>
      <p className="footnote" style={{ textAlign: 'left' }}>
        Demo info. Invite links come from the organisers closer to May, on the official site.
      </p>
      <External href={OFFICIAL_SITE} className="btn btn-dark">
        Get invite links on the CHI site
      </External>
    </Sheet>
  )
}

function AboutSheet({ onClose }: { onClose: () => void }) {
  return (
    <Sheet title="About CHI" onClose={onClose}>
      <p className="meta">
        CHI is the ACM Conference on Human Factors in Computing Systems: the biggest yearly meeting on how people and technology work together.
      </p>
      <ul className="how-list">
        <Row icon={<UsersRound size={20} />} title="Who comes">
          Researchers, designers, students and industry teams from around the world, several thousand each year.
        </Row>
        <Row icon={<Mic size={20} />} title="What happens">
          Papers, posters, demos, panels, workshops and receptions across five days.
        </Row>
        <Row icon={<Landmark size={20} />} title="Who runs it">
          ACM SIGCHI, the special interest group on computer and human interaction. Volunteers organise each year.
        </Row>
      </ul>
      <div className="sheet-actions">
        <External href={OFFICIAL_SITE} className="btn btn-dark">
          CHI 2027 site
        </External>
        <External href="https://sigchi.org/" className="btn btn-soft">
          About SIGCHI
        </External>
      </div>
    </Sheet>
  )
}
