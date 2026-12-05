/** Span's mascot: a little bridge with a face. Drawn in SVG so it stays crisp and can move. */
export function Mascot({ pose = 'wave', size = 120, className = '' }: { pose?: 'wave' | 'sleep' | 'cheer'; size?: number; className?: string }) {
  if (pose === 'sleep')
    return (
      <svg className={`mascot ${className}`} width={size} height={size * 0.75} viewBox="-4 0 128 96" aria-hidden="true" focusable="false">
        <line x1="10" y1="34" x2="10" y2="88" stroke="#10173a" strokeWidth="5" strokeLinecap="round" />
        <line x1="110" y1="34" x2="110" y2="88" stroke="#10173a" strokeWidth="5" strokeLinecap="round" />
        {/* Navy outline under the yellow keeps the shape at 15:1 contrast on light backgrounds. */}
        <path d="M10 40 Q60 96 110 40" fill="none" stroke="#10173a" strokeWidth="24" strokeLinecap="round" />
        <path d="M10 40 Q60 96 110 40" fill="none" stroke="#fdc52c" strokeWidth="18" strokeLinecap="round" />
        <path d="M50 66 q4 3 8 0" stroke="#10173a" strokeWidth="2.8" fill="none" strokeLinecap="round" />
        <path d="M64 66 q4 3 8 0" stroke="#10173a" strokeWidth="2.8" fill="none" strokeLinecap="round" />
        <circle cx="45" cy="70" r="3" fill="#f28ab8" opacity=".85" />
        <circle cx="77" cy="70" r="3" fill="#f28ab8" opacity=".85" />
      </svg>
    )
  return (
    <svg className={`mascot ${className}`} width={size} height={size * 0.75} viewBox="-4 0 128 96" aria-hidden="true" focusable="false">
      {pose === 'cheer' && <path className="m-arm m-arm-l" d="M18 62 q-12 -8 -10 -24" stroke="#10173a" strokeWidth="4" fill="none" strokeLinecap="round" />}
      <path className="m-arm m-arm-r" d="M102 62 q12 -8 10 -24" stroke="#10173a" strokeWidth="4" fill="none" strokeLinecap="round" />
      <g className="m-body">
        {/* Navy outline: yellow alone is 1.4:1 on the page, the outline is 15:1. */}
        <path d="M12 78 Q60 -6 108 78 L88 78 Q60 34 32 78 Z" fill="#fdc52c" stroke="#10173a" strokeWidth="3" strokeLinejoin="round" />
        <path d="M32 78 Q60 34 88 78" fill="none" stroke="#e9a800" strokeWidth="3" opacity=".55" />
        <g className="m-face">
          <path d="M47 40 q4 -5 8 0" stroke="#10173a" strokeWidth="3" fill="none" strokeLinecap="round" />
          <path d="M65 40 q4 -5 8 0" stroke="#10173a" strokeWidth="3" fill="none" strokeLinecap="round" />
          <path d="M54 47 q6 5 12 0" stroke="#10173a" strokeWidth="3" fill="none" strokeLinecap="round" />
          <circle className="m-blush" cx="43" cy="47" r="3.5" fill="#f28ab8" opacity=".85" />
          <circle className="m-blush" cx="77" cy="47" r="3.5" fill="#f28ab8" opacity=".85" />
        </g>
      </g>
      <rect className="m-deck" x="4" y="76" width="112" height="9" rx="4.5" fill="#10173a" />
    </svg>
  )
}
