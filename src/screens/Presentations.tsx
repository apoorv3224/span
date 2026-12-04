import { CalendarDays, ChevronLeft, Clock, Mic } from 'lucide-react'
import { dayById } from '../lib/planner'
import { myTalks, OFFICIAL_PROGRAMME } from '../lib/mine'
import { usePage } from '../lib/router'
import { markTask, useStore } from '../lib/store'
import { useEffect } from 'react'
import { prettyDate } from '../lib/time'
import { VenueChips, SmallRoomWarning } from '../components/ui'
import { isSmall } from '../lib/data'
import { External } from './HomeBefore'

export default function Presentations() {
  usePage('My contributions')
  const card = useStore((s) => s.card)
  const talks = myTalks(card.name)
  useEffect(() => {
    if (talks.length) markTask('talks')
  }, [talks.length])

  return (
    <main id="main" className="page">
      <div>
        <a className="back" href="#/">
          <ChevronLeft size={20} aria-hidden="true" /> Home
        </a>
        <h1 tabIndex={-1}>My contributions</h1>
      </div>

      {talks.length === 0 ? (
        <div className="card empty">
          <Mic size={28} aria-hidden="true" />
          <p>
            {card.name
              ? <>We didn&rsquo;t find &ldquo;{card.name}&rdquo; on any paper, poster, demo or panel. Check that your profile name matches the programme.</>
              : 'Add your name to your profile, and we will find your papers, posters, demos and panels.'}
          </p>
          <a className="btn btn-dark" href="#/me">
            Edit my profile
          </a>
        </div>
      ) : (
        talks.map(({ session: s, talk }) => {
          const day = dayById(s.day)
          const block = day.blocks.find((b) => b.id === s.block)!
          return (
            <section key={talk.title} className="card" aria-label={talk.title}>
              <span className="kicker">You present</span>
              <h2>{talk.title}</h2>
              <div className="meta-row">
                <span>
                  <CalendarDays size={16} aria-hidden="true" /> {prettyDate(day.date)}
                </span>
                <span>
                  <Clock size={16} aria-hidden="true" /> {talk.time}
                </span>
              </div>
              <p className="meta">
                In <a href={`#/session/${s.id}`}>{s.title}</a>, {block.start} to {block.end}. With {talk.presenters.filter((p) => p.name !== card.name).map((p) => p.name).join(', ') || 'no co-presenters'}.
              </p>
              <VenueChips s={s} />
              {isSmall(s) && <SmallRoomWarning />}
              <p className="meta">Arrive 15 minutes early to test your slides with the session chair, {s.chair.name}.</p>
              <a className="btn btn-dark" href={`#/session/${s.id}`}>
                Open session
              </a>
            </section>
          )
        })
      )}
      <External href={OFFICIAL_PROGRAMME}>Official CHI programme</External>
    </main>
  )
}
