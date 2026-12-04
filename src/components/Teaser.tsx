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
    <section className="teaser" aria-label="CHI 2027 teaser video">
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
          <button className="teaser-play" onClick={() => setPlaying(true)}>
            <img className="teaser-img" src="./img/teaser.jpg" alt="" width={597} height={335} loading="lazy" />
            <span className="glass-bar">
              <span className="glass-text"><span className="sr-only">Play the </span>CHI 2027 teaser</span>
              <span className="play-dot" aria-hidden="true">
                <Play size={18} fill="currentColor" />
              </span>
            </span>
          </button>
        )}
      </div>
    </section>
  )
}
