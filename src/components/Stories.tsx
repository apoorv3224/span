import { useCallback, useEffect, useRef, useState, type ReactNode } from 'react'
import { ArrowRight, Coffee, Landmark, Megaphone, Mic, Pause, Play, Sparkles, UsersRound, X } from 'lucide-react'
import { createPortal } from 'react-dom'
import { setState, useStore } from '../lib/store'

type Story = { kicker: string; title: string; body: string; cta?: { label: string; href: string } }
type Group = { id: string; name: string; icon: ReactNode; bg: string; darkText?: boolean; stories: Story[] }

/** Demo stories from the organisers. A real version would come from the CHI team each morning. */
const GROUPS: Group[] = [
  {
    id: 'news',
    name: 'Updates',
    icon: <Megaphone size={26} />,
    bg: 'linear-gradient(160deg, #fdd65c 0%, #fdc52c 100%)',
    darkText: true,
    stories: [
      { kicker: 'Room change', title: 'Haptics papers move to Room 315', body: 'The 14:00 session moves one floor up. Same time, more seats.' },
      { kicker: 'Lunch', title: 'Lunch boxes sell out by 11:00', body: 'Buy one at the Hall A desk in the morning. Vegetarian, vegan, halal and gluten-free.' },
      { kicker: 'Reminder', title: 'Badges open at 07:30', body: 'Bring a photo ID. Lines are shortest before 08:30.' },
    ],
  },
  {
    id: 'keynote',
    name: 'Keynote',
    icon: <Mic size={26} />,
    bg: 'linear-gradient(160deg, #4436c9 0%, #1d1670 100%)',
    stories: [
      { kicker: 'Today, 09:00', title: 'Opening keynote in the Ballroom', body: 'Doors open 08:30. Live captions on the big screens and in the app.', cta: { label: 'See today’s plan', href: '#/agenda' } },
      { kicker: 'Tip', title: 'Sit near the front left', body: 'That side has the reserved seats for wheelchair users and the sign language interpreters.' },
    ],
  },
  {
    id: 'highlights',
    name: 'Highlights',
    icon: <Sparkles size={26} />,
    bg: 'linear-gradient(160deg, #0b6b45 0%, #06402a 100%)',
    stories: [
      { kicker: 'Yesterday', title: '3,200 people at the welcome reception', body: 'The river terrace was full until late. Photos go up on the CHI site.' },
      { kicker: 'Best paper', title: 'Talking maps for blind travellers', body: 'An honourable mention for route previews in busy stations. Talk on Wednesday at 14:34.' },
      { kicker: 'Demos', title: 'Try the haptic jacket at booth D12', body: 'Feel a map through vibration. Demo hall, all day.' },
    ],
  },
  {
    id: 'meet',
    name: 'Networking',
    icon: <UsersRound size={26} />,
    bg: 'linear-gradient(160deg, #c2410c 0%, #7c2d12 100%)',
    stories: [
      { kicker: 'Today, 12:45', title: 'Newcomer lunch meet-up', body: 'Room 306. Sit with a mentor and five other first-timers.' },
      { kicker: 'Scan to network', title: 'Met someone? Scan their badge', body: 'Save their card in a second and add a note so you remember them.', cta: { label: 'Open the scanner', href: '#/scan/camera' } },
    ],
  },
  {
    id: 'break',
    name: 'Breaks',
    icon: <Coffee size={26} />,
    bg: 'linear-gradient(160deg, #6b4f3a 0%, #3b2a1e 100%)',
    stories: [
      { kicker: '10:30 and 15:45', title: 'Coffee in every hall', body: 'Quiet room on Level 3 if you need a break from the crowd.' },
    ],
  },
  {
    id: 'pgh',
    name: 'Pittsburgh',
    icon: <Landmark size={26} />,
    bg: 'linear-gradient(160deg, #14161b 0%, #3a3d47 100%)',
    stories: [
      { kicker: 'Tonight', title: 'Ride the Duquesne Incline at sunset', body: 'The best view of the three rivers. A 15 minute ride from the venue.' },
      { kicker: 'Photo walk', title: 'Share your CHI photos', body: 'Tag them #CHI2027. The best ones go in the closing slideshow.' },
    ],
  },
]

const DURATION = 5000

/** A row of circles at the top of Home, one per kind of story. Tapping one opens the viewer. */
export function Stories() {
  const seen = useStore((s) => s.storiesSeen)
  const [open, setOpen] = useState<number | null>(null)
  const close = useCallback(() => setOpen(null), [])
  // Unseen groups first, like most story rows.
  const order = [...GROUPS].sort((a, b) => Number(seen.includes(a.id)) - Number(seen.includes(b.id)))

  return (
    <>
      <nav className="stories" aria-label="Stories from CHI">
        <ul>
          {order.map((g) => {
            const isSeen = seen.includes(g.id)
            return (
              <li key={g.id}>
                <button className={`story-dot${isSeen ? ' seen' : ''}`} onClick={() => setOpen(GROUPS.indexOf(g))} aria-haspopup="dialog">
                  <span className="story-ring" aria-hidden="true">
                    <span className="story-face" style={{ background: g.bg, color: g.darkText ? '#14161b' : '#fff' }}>
                      {g.icon}
                    </span>
                  </span>
                  <span className="story-name">{g.name}</span>
                  <span className="sr-only">
                    , {g.stories.length} {g.stories.length === 1 ? 'story' : 'stories'}
                    {isSeen ? ', seen' : ', new'}
                  </span>
                </button>
              </li>
            )
          })}
        </ul>
      </nav>
      {open !== null && createPortal(<Viewer start={open} onClose={close} />, document.body)}
    </>
  )
}

function Viewer({ start, onClose }: { start: number; onClose: () => void }) {
  const reduce = typeof window !== 'undefined' && window.matchMedia?.('(prefers-reduced-motion: reduce)').matches
  const [g, setG] = useState(start)
  const [i, setI] = useState(0)
  const [paused, setPaused] = useState(reduce)
  const [progress, setProgress] = useState(0)
  const ref = useRef<HTMLDivElement>(null)
  const group = GROUPS[g]
  const story = group.stories[i]

  // Mark a group as seen when it opens.
  useEffect(() => {
    setState((s) => (s.storiesSeen.includes(group.id) ? s : { ...s, storiesSeen: [...s.storiesSeen, group.id] }))
  }, [group.id])

  const next = useCallback(() => {
    setProgress(0)
    if (i < group.stories.length - 1) setI(i + 1)
    else if (g < GROUPS.length - 1) {
      setG(g + 1)
      setI(0)
    } else onClose()
  }, [g, i, group.stories.length, onClose])

  const prev = useCallback(() => {
    setProgress(0)
    if (i > 0) setI(i - 1)
    else if (g > 0) {
      setG(g - 1)
      setI(GROUPS[g - 1].stories.length - 1)
    }
  }, [g, i])

  // Auto-advance. Paused while held, and off when the phone asks for less motion.
  useEffect(() => {
    if (paused) return
    const t0 = performance.now() - progress * DURATION
    let raf = 0
    const tick = (t: number) => {
      const p = Math.min(1, (t - t0) / DURATION)
      setProgress(p)
      if (p >= 1) next()
      else raf = requestAnimationFrame(tick)
    }
    raf = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(raf)
    // progress is read only when the timer (re)starts
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [paused, next])

  // Keyboard, focus and page scroll.
  useEffect(() => {
    const opener = document.activeElement as HTMLElement | null
    ref.current?.focus()
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose()
      else if (e.key === 'ArrowRight') next()
      else if (e.key === 'ArrowLeft') prev()
    }
    window.addEventListener('keydown', onKey)
    document.body.style.overflow = 'hidden'
    return () => {
      window.removeEventListener('keydown', onKey)
      document.body.style.overflow = ''
      opener?.focus()
    }
  }, [onClose, next, prev])

  return (
    <div className="story-backdrop">
    <div className={`story-viewer${group.darkText ? ' on-light' : ''}`} role="dialog" aria-modal="true" aria-label={`${group.name} stories`} style={{ background: group.bg }} ref={ref} tabIndex={-1}>
      <div className="story-bars" aria-hidden="true">
        {group.stories.map((_, n) => (
          <span key={n} className="story-bar">
            <i style={{ width: `${n < i ? 100 : n === i ? progress * 100 : 0}%` }} />
          </span>
        ))}
      </div>
      <div className="story-top">
        <span className="story-mini" aria-hidden="true">
          {group.icon}
        </span>
        <strong>{group.name}</strong>
        <span className="story-count">
          {i + 1} of {group.stories.length}
        </span>
        <button className="story-btn" onClick={() => setPaused(!paused)} aria-label={paused ? 'Play' : 'Pause'}>
          {paused ? <Play size={20} aria-hidden="true" /> : <Pause size={20} aria-hidden="true" />}
        </button>
        <button className="story-btn" onClick={onClose} aria-label="Close stories">
          <X size={22} aria-hidden="true" />
        </button>
      </div>

      {/* Tap left to go back, right to go on. Hold to pause. Buttons below do the same for screen readers. */}
      <div
        className="story-tap"
        aria-hidden="true"
        onPointerDown={() => !reduce && setPaused(true)}
        onPointerUp={(e) => {
          if (!reduce) setPaused(false)
          const r = (e.currentTarget as HTMLElement).getBoundingClientRect()
          if (e.clientX - r.left < r.width / 3) prev()
          else next()
        }}
        onPointerLeave={() => !reduce && paused && setPaused(false)}
      />

      <div className="story-body" aria-live="polite">
        <span className="story-art" aria-hidden="true">
          {group.icon}
        </span>
        <span className="story-kicker">{story.kicker}</span>
        <h2>{story.title}</h2>
        <p>{story.body}</p>
        {story.cta && (
          <a className="btn btn-light story-cta" href={story.cta.href} onClick={onClose}>
            {story.cta.label} <ArrowRight size={18} aria-hidden="true" />
          </a>
        )}
      </div>

      <div className="story-foot">
        <button className="story-nav" onClick={prev} disabled={g === 0 && i === 0}>
          Previous
        </button>
        <span className="story-demo">
          Demo stories
        </span>
        <button className="story-nav" onClick={next}>
          Next
        </button>
      </div>
    </div>
    </div>
  )
}
