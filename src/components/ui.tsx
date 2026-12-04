import { AlertTriangle, Armchair, Footprints, MapPin, Sprout, Star, Mic } from 'lucide-react'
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
export function VenueChips({ s, compact }: { s: Session; compact?: boolean }) {
  const small = isSmall(s)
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
      {initials}
    </span>
  )
}
