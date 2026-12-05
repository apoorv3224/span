/**
 * Span's mascot: a little bridge with a face.
 * One body, always two arms (they come out from behind the body) with round hands, always the same face: closed happy eyes, smile, cheeks. Only the arm angles and the expression change.
 * No outline on the arch, as in the original. On dark backgrounds pass halo for a white edge round the navy parts.
 * The mascot is decorative (aria-hidden); its navy face, arms and deck carry the shape on light backgrounds.
 */
export type Pose = 'idle' | 'wave' | 'cheer' | 'sleep' | 'write' | 'talk' | 'think' | 'search' | 'mic' | 'sign' | 'gift'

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
  // Holds a pencil up, ready to write something down.
  write: { l: 'M25 58 Q14 57 7 64', r: 'M95 58 Q108 58 110 46', lh: [7, 64], rh: [110, 46] },
  // Telling you something: an open hand out to the side, with a speech bubble.
  talk: { l: 'M25 58 Q14 57 7 64', r: 'M95 58 Q107 60 114 54', lh: [7, 64], rh: [114, 54] },
  // Hand on the cheek, a question mark above.
  think: { l: 'M25 58 Q14 57 7 64', r: 'M95 58 Q108 54 100 42', lh: [7, 64], rh: [100, 42] },
  // Looking through a magnifying glass.
  search: { l: 'M25 58 Q14 57 7 64', r: 'M95 58 Q106 58 108 50', lh: [7, 64], rh: [108, 50] },
  // Holding a wrapped present up.
  gift: { l: 'M25 58 Q14 57 7 64', r: 'M95 58 Q108 59 110 47', lh: [7, 64], rh: [110, 47] },
  // Cheering with a little signboard.
  sign: { l: 'M25 58 Q12 52 10 36', r: 'M95 58 Q107 58 108 46', lh: [10, 36], rh: [108, 46] },
  // Holding a microphone up.
  mic: { l: 'M25 58 Q14 57 7 64', r: 'M95 58 Q108 58 109 48', lh: [7, 64], rh: [109, 48] },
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
              {pose === 'cheer' || pose === 'sign' || pose === 'gift' ? (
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
      {pose === 'write' && (
        <g className="m-prop" strokeLinejoin="round">
          {/* pencil, tip up */}
          <path d="M105.5 49 L105.5 24 L110.5 15 L115.5 24 L115.5 49 Z" fill={YELLOW} stroke={NAVY} strokeWidth="2.2" />
          <path d="M105.5 24 L115.5 24" stroke={NAVY} strokeWidth="2.2" />
          <path d="M110.5 26 L110.5 45" stroke="#e9a800" strokeWidth="2" />
          <path d="M108.6 18.5 L110.5 15 L112.4 18.5 Z" fill={NAVY} />
          <rect x="105.5" y="47" width="10" height="7" rx="2" fill={BLUSH} stroke={NAVY} strokeWidth="2.2" />
          <circle cx="110" cy="46" r="4.5" fill={NAVY} />
        </g>
      )}
      {pose === 'talk' && (
        <g className="m-prop">
          <path d="M84 6 h30 a6 6 0 0 1 6 6 v10 a6 6 0 0 1 -6 6 h-18 l-7 6 l1 -6 h-6 a6 6 0 0 1 -6 -6 v-10 a6 6 0 0 1 6 -6 Z" fill="#fff" stroke={NAVY} strokeWidth="2.5" strokeLinejoin="round" />
          <circle cx="92" cy="17" r="2.4" fill={NAVY} />
          <circle cx="99" cy="17" r="2.4" fill={NAVY} />
          <circle cx="106" cy="17" r="2.4" fill={NAVY} />
        </g>
      )}
      {pose === 'think' && (
        <text className="m-prop" x="104" y="30" fontSize="22" fontWeight="800" fill={NAVY} fontFamily="inherit">
          ?
        </text>
      )}
      {pose === 'search' && (
        <g className="m-prop">
          <path d="M108 50 L111 42" stroke={NAVY} strokeWidth="4" strokeLinecap="round" />
          <circle cx="114" cy="33" r="9" fill="#fff" fillOpacity=".7" stroke={NAVY} strokeWidth="3" />
          <path d="M110 30 q2 -3 5 -3" stroke={NAVY} strokeWidth="1.6" fill="none" strokeLinecap="round" opacity=".5" />
          <circle cx="108" cy="50" r="4" fill={NAVY} />
        </g>
      )}
      {pose === 'gift' && (
        <g className="m-prop" stroke={NAVY} strokeWidth="2.2" strokeLinejoin="round">
          <path d="M110 22 C100 8 94 20 110 22 C126 20 120 8 110 22 Z" fill={BLUSH} />
          <rect x="97" y="27" width="26" height="19" rx="2" fill="#6a55e0" />
          <rect x="95" y="21" width="30" height="8" rx="2" fill="#6a55e0" />
          <rect x="107" y="21" width="6" height="25" fill={BLUSH} />
          <circle cx="110" cy="47" r="4.5" fill={NAVY} stroke="none" />
        </g>
      )}
      {pose === 'sign' && (
        <g className="m-prop">
          <path d="M108 46 L108 26" stroke={NAVY} strokeWidth="3.5" strokeLinecap="round" />
          <rect x="88" y="4" width="36" height="22" rx="5" fill="#fff" stroke={NAVY} strokeWidth="2.5" />
          <text x="106" y="19" textAnchor="middle" fontSize="10" fontWeight="800" fill={NAVY} fontFamily="inherit">
            2028
          </text>
          <circle cx="108" cy="46" r="4" fill={NAVY} />
        </g>
      )}
      {pose === 'mic' && (
        <g className="m-prop">
          <path d="M109 48 L110 36" stroke={NAVY} strokeWidth="4" strokeLinecap="round" />
          <circle cx="110.5" cy="30" r="6.5" fill={BLUSH} stroke={NAVY} strokeWidth="2.5" />
          <path d="M106 30 h9" stroke={NAVY} strokeWidth="1.5" opacity=".6" />
          <circle cx="109" cy="48" r="4" fill={NAVY} />
        </g>
      )}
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
