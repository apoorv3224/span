/**
 * Span's mascot: a little bridge with a face.
 * One body, always two arms (they come out from behind the body) with round hands, always the same face: closed happy eyes, smile, cheeks. Only the arm angles and the expression change.
 * No outline on the arch, as in the original. On dark backgrounds pass halo for a white edge round the navy parts.
 * The mascot is decorative (aria-hidden); its navy face, arms and deck carry the shape on light backgrounds.
 */
export type Pose = 'idle' | 'wave' | 'cheer' | 'sleep'

const NAVY = '#10173a'
const YELLOW = '#fdc52c'
const BLUSH = '#f28ab8'
const BODY = 'M12 78 Q60 -6 108 78 L88 78 Q60 34 32 78 Z'

// Shoulders sit on the outer edge of the arch, where it meets y = 58.
const ARMS: Record<Pose, { l: string; r: string; lh: [number, number]; rh: [number, number] }> = {
  idle: { l: 'M25 58 Q14 57 7 64', r: 'M95 58 Q106 57 113 64', lh: [7, 64], rh: [113, 64] },
  wave: { l: 'M25 58 Q14 57 7 64', r: 'M95 58 Q108 52 110 36', lh: [7, 64], rh: [110, 36] },
  cheer: { l: 'M25 58 Q12 52 10 36', r: 'M95 58 Q108 52 110 36', lh: [10, 36], rh: [110, 36] },
  sleep: { l: 'M25 58 Q13 60 9 69', r: 'M95 58 Q107 60 111 69', lh: [9, 69], rh: [111, 69] },
}

/** halo: a white edge for dark backgrounds. Off on light ones, to keep the original look. */
export function Mascot({ pose = 'wave', size = 120, className = '', halo = false }: { pose?: Pose; size?: number; className?: string; halo?: boolean }) {
  const a = ARMS[pose]
  const asleep = pose === 'sleep'
  return (
    <svg className={`mascot pose-${pose} ${className}`} width={size} height={size * 0.75} viewBox="-4 0 128 96" aria-hidden="true" focusable="false">
      {/* White halo under everything: keeps the mascot visible on dark backgrounds too. */}
      {halo && (
      <g className="m-halo" fill="#fff" stroke="#fff" strokeLinejoin="round">
        <path d={BODY} strokeWidth="6" />
        <rect x="4" y="76" width="112" height="9" rx="4.5" strokeWidth="6" />
      </g>
      )}
      <g className="m-arm m-arm-l">
        {halo && <path d={a.l} stroke="#fff" strokeWidth="10" fill="none" strokeLinecap="round" />}
        {halo && <circle cx={a.lh[0]} cy={a.lh[1]} r="7" fill="#fff" />}
        <path d={a.l} stroke={NAVY} strokeWidth="4" fill="none" strokeLinecap="round" />
        <circle cx={a.lh[0]} cy={a.lh[1]} r="4" fill={NAVY} />
      </g>
      <g className="m-arm m-arm-r">
        {halo && <path d={a.r} stroke="#fff" strokeWidth="10" fill="none" strokeLinecap="round" />}
        {halo && <circle cx={a.rh[0]} cy={a.rh[1]} r="7" fill="#fff" />}
        <path d={a.r} stroke={NAVY} strokeWidth="4" fill="none" strokeLinecap="round" />
        <circle cx={a.rh[0]} cy={a.rh[1]} r="4" fill={NAVY} />
      </g>
      <g className="m-body">
        <path d={BODY} fill={YELLOW} />
        <path d="M32 78 Q60 34 88 78" fill="none" stroke="#e9a800" strokeWidth="3" opacity=".55" />
        <g className="m-face">
          {asleep ? (
            <>
              <path d="M46 44 q4 3 8 0" stroke={NAVY} strokeWidth="2.8" fill="none" strokeLinecap="round" />
              <path d="M66 44 q4 3 8 0" stroke={NAVY} strokeWidth="2.8" fill="none" strokeLinecap="round" />
              <path d="M57 51 q3 2 6 0" stroke={NAVY} strokeWidth="2.6" fill="none" strokeLinecap="round" />
            </>
          ) : (
            <>
              {/* Closed, happy eyes: the original look. */}
              <path d="M47 40 q4 -5 8 0" stroke={NAVY} strokeWidth="3" fill="none" strokeLinecap="round" />
              <path d="M65 40 q4 -5 8 0" stroke={NAVY} strokeWidth="3" fill="none" strokeLinecap="round" />
              {pose === 'cheer' ? (
                <path d="M54 47 q6 7 12 0 Z" fill={NAVY} stroke={NAVY} strokeWidth="2" strokeLinejoin="round" />
              ) : (
                <path d="M54 47 q6 5 12 0" stroke={NAVY} strokeWidth="3" fill="none" strokeLinecap="round" />
              )}
            </>
          )}
          <circle className="m-blush" cx="43" cy="47" r="3.5" fill={BLUSH} opacity=".85" />
          <circle className="m-blush" cx="77" cy="47" r="3.5" fill={BLUSH} opacity=".85" />
        </g>
      </g>
      <rect className="m-deck" x="4" y="76" width="112" height="9" rx="4.5" fill={NAVY} />
      {asleep && (
        <g fill={NAVY} stroke={halo ? '#fff' : 'none'} strokeWidth="3" paintOrder="stroke" strokeLinejoin="round" fontWeight="800" fontFamily="inherit" className="m-z">
          <text x="84" y="30" fontSize="13">z</text>
          <text x="95" y="19" fontSize="10">z</text>
          <text x="103" y="10" fontSize="8">z</text>
        </g>
      )}
    </svg>
  )
}
