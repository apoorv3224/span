import { Bookmark, CalendarDays, Home, QrCode, UserRound } from 'lucide-react'

const items = [
  { id: '', label: 'Home', Icon: Home },
  { id: 'agenda', label: 'Agenda', Icon: CalendarDays },
  { id: 'scan/camera', label: 'Scan', Icon: QrCode },
  { id: 'saved', label: 'Saved', Icon: Bookmark },
  { id: 'me', label: 'Me', Icon: UserRound },
]

export function Nav({ current }: { current: string }) {
  return (
    <nav className="nav" aria-label="Main">
      <ul>
        {items.map(({ id, label, Icon }) => (
          <li key={label}>
            <a href={`#/${id}`} aria-current={current === id ? 'page' : undefined}>
              <Icon size={22} aria-hidden="true" strokeWidth={current === id ? 2.3 : 1.9} />
              {label}
            </a>
          </li>
        ))}
      </ul>
    </nav>
  )
}
