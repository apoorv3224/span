import { AlertTriangle, Armchair, Briefcase, Footprints, MapPin, Sprout, Star, Mic, UserRound } from 'lucide-react'
import { isSmall, type Session } from '../lib/data'

/** Newcomer marker: colour plus word plus icon, never colour alone. */
export const NewcomerTag = () => (
  <span className="tag tag-new">
    <Sprout size={15} aria-hidden="true" strokeWidth={2.2} />
    For newcomers
  </span>
)

/** Big shared moment marker. */
export const BigTag = () => (
  <span className="tag tag-big">
    <Star size={15} aria-hidden="true" strokeWidth={2.2} />
    Big moment
  </span>
)

export const PresentingTag = () => (
  <span className="tag tag-me">
    <Mic size={15} aria-hidden="true" strokeWidth={2.2} />
    You present
  </span>
)

export function Tags({ s }: { s: Session }) {
  if (!s.newcomer && !s.bigMoment && !s.presenting) return null
  return (
    <div className="chips">
      {s.presenting && <PresentingTag />}
      {s.newcomer && <NewcomerTag />}
      {s.bigMoment && <BigTag />}
    </div>
  )
}

/** Room, walk time and seats. */
export function VenueChips({ s, compact, noWarn }: { s: Session; compact?: boolean; noWarn?: boolean }) {
  const small = isSmall(s) && !noWarn
  return (
    <div className="chips">
      <span className="chip">
        <MapPin size={14} aria-hidden="true" />
        {s.room}
        {!compact && `, ${s.level}`}
      </span>
      <span className="chip">
        <Footprints size={14} aria-hidden="true" />
        {s.walkMin} min walk
      </span>
      <span className={`chip${small ? ' warn' : ''}`}>
        {small ? <AlertTriangle size={14} aria-hidden="true" /> : <Armchair size={14} aria-hidden="true" />}
        {s.seats.toLocaleString('en-US')} seats{small ? ', small room' : ''}
      </span>
    </div>
  )
}

export function SmallRoomWarning() {
  return (
    <p className="warning" role="note">
      <AlertTriangle size={18} aria-hidden="true" />
      <span>Small room, fills fast. Arrive 10 minutes early. If it&rsquo;s full, your 2nd choice is 2 minutes away.</span>
    </p>
  )
}

const avatarColours = ['#4436c9', '#0b6b45', '#9c3215', '#5f6573', '#7a4e00']
export function Avatar({ name, i = 0 }: { name: string; i?: number }) {
  const initials = name
    .split(' ')
    .map((p) => p[0])
    .slice(0, 2)
    .join('')
  return (
    <span className="avatar" style={{ background: avatarColours[i % avatarColours.length] }} aria-hidden="true">
      {initials || <UserRound size={20} />}
    </span>
  )
}

/** One line of venue facts, the same for every choice. Small rooms get a short warning chip. */
export function VenueLine({ s }: { s: Session }) {
  return (
    <span className="venue-facts">
      <span className="meta">
        {s.room} · {s.seats.toLocaleString('en-US')} seats · {s.walkMin} min walk
      </span>
      {isSmall(s) && (
        <span className="chip warn">
          <AlertTriangle size={13} aria-hidden="true" />
          Small room
        </span>
      )}
    </span>
  )
}

/** Open to work badge: icon plus words. */
export const OpenToWork = () => (
  <span className="tag tag-work">
    <Briefcase size={14} aria-hidden="true" strokeWidth={2.2} />
    Open to work
  </span>
)
