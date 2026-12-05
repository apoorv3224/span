import { AlertTriangle, Armchair, Briefcase, MapPin, Sprout, Star, Mic, UserRound } from 'lucide-react'
import { isSmall, type Session } from '../lib/data'
import { useStore } from '../lib/store'

/** Newcomer marker: colour plus word plus icon, never colour alone. */
export const NewcomerTag = () => (
  <span className="tag tag-new">
    <Sprout size={15} aria-hidden="true" strokeWidth={2.2} />
    For newcomers
  </span>
)

/** What CHI calls its shared moments: keynotes and awards are plenaries, receptions and parties are special events. */
export const bigLabel = (s?: Session) => (s && (s.type === 'Reception' || s.type === 'Posters') ? 'Special event' : 'Plenary')

/** Shared moment marker. */
export const BigTag = ({ s }: { s?: Session }) => (
  <span className="tag tag-big">
    <Star size={15} aria-hidden="true" strokeWidth={2.2} />
    {bigLabel(s)}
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
      {s.bigMoment && <BigTag s={s} />}
    </div>
  )
}

/** Room and seats. */
export function VenueChips({ s, compact, noWarn }: { s: Session; compact?: boolean; noWarn?: boolean }) {
  const small = isSmall(s) && !noWarn
  return (
    <div className="chips">
      <span className="chip">
        <MapPin size={14} aria-hidden="true" />
        {s.room}
        {!compact && `, ${s.level}`}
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
      <span>Small room, fills fast. Arrive 10 minutes early. If it&rsquo;s full, head to your 2nd choice.</span>
    </p>
  )
}

const avatarColours = ['var(--accent)', 'var(--green)', 'var(--text)', 'var(--text-2)', 'var(--gold)']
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
        {s.room} · {s.seats.toLocaleString('en-US')} seats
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

/** My own avatar: my photo if I added one, else my initials. */
export function MyAvatar() {
  const photo = useStore((s) => s.photo)
  const name = useStore((s) => s.card.name)
  if (photo) return <img className="avatar avatar-photo" src={photo} alt="" />
  return <Avatar name={name} />
}

/** Shrink a picked image to a square 256 px JPEG, so it fits in local storage. */
export function shrinkPhoto(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const url = URL.createObjectURL(file)
    const img = new Image()
    img.onload = () => {
      const size = 256
      const c = document.createElement('canvas')
      c.width = c.height = size
      const side = Math.min(img.width, img.height)
      c.getContext('2d')!.drawImage(img, (img.width - side) / 2, (img.height - side) / 2, side, side, 0, 0, size, size)
      URL.revokeObjectURL(url)
      resolve(c.toDataURL('image/jpeg', 0.82))
    }
    img.onerror = () => {
      URL.revokeObjectURL(url)
      reject(new Error('bad image'))
    }
    img.src = url
  })
}
