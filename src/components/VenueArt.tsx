/** Our own illustration of the venue: the convention center's swooping roof by the river, with a yellow bridge. */
export function VenueArt() {
  return (
    <svg viewBox="0 0 400 170" width="100%" role="img" aria-label="Illustration of the David L. Lawrence Convention Center by the river, with a yellow bridge" preserveAspectRatio="xMidYMid slice" style={{ display: 'block', height: '100%' }}>
      <defs>
        <linearGradient id="sky" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#dcd7fb" />
          <stop offset="1" stopColor="#f6efe0" />
        </linearGradient>
        <linearGradient id="water" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#8f97b8" />
          <stop offset="1" stopColor="#5d6690" />
        </linearGradient>
      </defs>
      <rect width="400" height="170" fill="url(#sky)" />
      <circle cx="330" cy="42" r="18" fill="#fbd46d" opacity="0.9" />
      {/* hills */}
      <path d="M0 108 C60 80 120 92 170 100 S290 78 400 96 V130 H0Z" fill="#b9c2a6" />
      {/* skyline */}
      <g fill="#7b7f95">
        <rect x="28" y="70" width="16" height="44" />
        <rect x="48" y="58" width="12" height="56" />
        <rect x="64" y="76" width="18" height="38" />
        <rect x="300" y="66" width="14" height="48" />
        <rect x="318" y="54" width="18" height="60" />
        <rect x="340" y="72" width="12" height="42" />
      </g>
      {/* convention center: stepped roof with cables */}
      <path d="M96 118 L96 96 Q170 52 262 70 L262 118 Z" fill="#f4f3ef" stroke="#14161b" strokeWidth="2" />
      <g stroke="#14161b" strokeWidth="1.2" opacity="0.7">
        <line x1="120" y1="84" x2="120" y2="118" />
        <line x1="150" y1="72" x2="150" y2="118" />
        <line x1="180" y1="65" x2="180" y2="118" />
        <line x1="210" y1="63" x2="210" y2="118" />
        <line x1="240" y1="66" x2="240" y2="118" />
      </g>
      <rect x="96" y="104" width="166" height="14" fill="#4436c9" opacity="0.85" />
      {/* river */}
      <rect y="118" width="400" height="52" fill="url(#water)" />
      <g stroke="#c9cde0" strokeWidth="2" strokeLinecap="round" opacity="0.6">
        <line x1="30" y1="140" x2="70" y2="140" />
        <line x1="130" y1="152" x2="180" y2="152" />
        <line x1="250" y1="142" x2="300" y2="142" />
      </g>
      {/* yellow bridge */}
      <path d="M262 124 H400" stroke="#e9b949" strokeWidth="6" />
      <path d="M270 124 Q330 70 390 124" fill="none" stroke="#e9b949" strokeWidth="5" />
      <g stroke="#e9b949" strokeWidth="2">
        <line x1="290" y1="102" x2="290" y2="124" />
        <line x1="310" y1="91" x2="310" y2="124" />
        <line x1="330" y1="88" x2="330" y2="124" />
        <line x1="350" y1="91" x2="350" y2="124" />
        <line x1="370" y1="102" x2="370" y2="124" />
      </g>
    </svg>
  )
}
