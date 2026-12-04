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
              <svg viewBox="0 0 320 180" width="100%" height="100%" preserveAspectRatio="xMidYMid slice">
                <defs>
                  <radialGradient id="tz" cx="80%" cy="0%" r="110%">
                    <stop offset="0" stopColor="#4436c9" />
                    <stop offset="0.6" stopColor="#15161c" />
                  </radialGradient>
                </defs>
                <rect width="320" height="180" fill="url(#tz)" />
                <path d="M0 150 H320" stroke="#e9b949" strokeWidth="5" />
                <path d="M20 150 Q160 20 300 150" fill="none" stroke="#e9b949" strokeWidth="4" />
                <g stroke="#e9b949" strokeWidth="1.6" opacity="0.8">
                  {[60, 100, 140, 180, 220, 260].map((x) => (
                    <line key={x} x1={x} x2={x} y1={150 - 260 * ((x - 20) / 280) * (1 - (x - 20) / 280)} y2="150" />
                  ))}
                </g>
                <text x="22" y="44" fill="#fff" fontFamily="Geist Variable, sans-serif" fontWeight="700" fontSize="30" letterSpacing="-1">CHI 2027</text>
                <text x="22" y="66" fill="#c4c7d1" fontFamily="Geist Variable, sans-serif" fontSize="13">Pittsburgh · 10 to 14 May</text>
              </svg>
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
