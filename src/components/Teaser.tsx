import { useState } from 'react'
import { Play } from 'lucide-react'

const VIDEO_ID = 'ZyKljdJ3CJ4'

/**
 * The official CHI 2027 teaser (ACM SIGCHI on YouTube).
 * Privacy: nothing loads from YouTube until the user taps play, and then we use the
 * privacy-enhanced youtube-nocookie.com player.
 */
export function Teaser() {
  const [playing, setPlaying] = useState(false)
  return (
    <section className="card teaser" aria-labelledby="teaser-title">
      <div className="teaser-media">
        {playing ? (
          <iframe
            src={`https://www.youtube-nocookie.com/embed/${VIDEO_ID}?autoplay=1&rel=0`}
            title="CHI 2027 teaser video"
            allow="autoplay; encrypted-media; picture-in-picture; fullscreen"
            referrerPolicy="strict-origin-when-cross-origin"
            allowFullScreen
          />
        ) : (
          <button className="teaser-play" onClick={() => setPlaying(true)} aria-label="Play the CHI 2027 teaser video">
            <span className="teaser-art" aria-hidden="true">
              <img src="./img/teaser.jpg" alt="" width={597} height={335} loading="lazy" />
            </span>
            <span className="teaser-overlay" aria-hidden="true">
              <span className="play-dot">
                <Play size={26} fill="currentColor" />
              </span>
            </span>
          </button>
        )}
      </div>
      <div className="venue-body">
        <span className="kicker">Watch</span>
        <h2 id="teaser-title">CHI 2027: Bridges</h2>
        <p className="meta">The official teaser from ACM SIGCHI.</p>
        {!playing && <p className="meta" style={{ fontSize: '0.8125rem' }}>Plays from YouTube when you tap.</p>}
      </div>
    </section>
  )
}
