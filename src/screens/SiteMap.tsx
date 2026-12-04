import { useState } from 'react'
import { Accessibility, Bus, ChevronLeft, Coffee, DoorOpen, MapPin, Presentation, Utensils } from 'lucide-react'
import { go, usePage } from '../lib/router'
import { FLOORS, findArea, type Area } from '../lib/venue'
import { External } from './HomeBefore'
import { VENUE } from '../lib/mine'

const KIND_ICON = {
  room: <Presentation size={18} />,
  food: <Coffee size={18} />,
  service: <Accessibility size={18} />,
  way: <DoorOpen size={18} />,
}

/** Site map: one floor at a time, with the picked area highlighted. */
export default function SiteMap({ areaId }: { areaId?: string }) {
  const hit = areaId ? findArea(areaId) : undefined
  const [floorId, setFloorId] = useState(hit?.floor.id ?? 'l1')
  const [sel, setSel] = useState<string | undefined>(hit?.area.id)
  const floor = FLOORS.find((f) => f.id === floorId)!
  const picked = floor.areas.find((a) => a.id === sel)
  usePage('Site map')

  return (
    <main id="main" className="page">
      <div>
        <button className="back" onClick={() => (history.length > 1 ? history.back() : go('/'))}>
          <ChevronLeft size={20} aria-hidden="true" /> Back
        </button>
        <h1 tabIndex={-1}>Site map</h1>
        <p className="meta">{VENUE.name}</p>
      </div>

      <div className="floor-tabs" role="group" aria-label="Floors">
        {FLOORS.map((f) => (
          <button key={f.id} className="filter" aria-pressed={f.id === floorId} onClick={() => setFloorId(f.id)}>
            {f.name}
          </button>
        ))}
      </div>

      <section className="card map-card" aria-label={`${floor.name} map`}>
        {floor.id === 'off' ? (
          <div className="offsite">
            <Bus size={28} aria-hidden="true" />
            <strong>Carnegie Science Center</strong>
            <p className="meta">{floor.note}</p>
          </div>
        ) : (
          <FloorPlan areas={floor.areas} sel={sel} onPick={setSel} label={`${floor.name} plan${picked ? `, ${picked.name} highlighted` : ''}`} />
        )}
        {picked && (
          <p className="map-picked" role="status">
            <MapPin size={18} aria-hidden="true" />
            <span>
              <strong>{picked.name}</strong>, {floor.name}
              {picked.note && <span className="meta" style={{ display: 'block' }}>{picked.note}</span>}
            </span>
          </p>
        )}
        <p className="footnote" style={{ textAlign: 'left', margin: 0 }}>
          Demo map, not to scale. The venue&rsquo;s own floor plans come closer to May.
        </p>
      </section>

      <section className="section" aria-labelledby="areas-h">
        <h2 id="areas-h">On {floor.name}</h2>
        <ul className="info-list card">
          {floor.areas
            .filter((a) => a.id !== 'corridor-3')
            .map((a) => (
              <li key={a.id}>
                <button className="info-row" aria-pressed={a.id === sel} onClick={() => setSel(a.id)}>
                  <span className="tile-icon" aria-hidden="true">
                    {a.id.startsWith('lunch') ? <Utensils size={18} /> : KIND_ICON[a.kind]}
                  </span>
                  <span className="info-text">
                    <strong>{a.name}</strong>
                    {a.note && <span className="meta">{a.note}</span>}
                  </span>
                  {a.id === sel && <span className="tag tag-here">Shown</span>}
                </button>
              </li>
            ))}
        </ul>
      </section>

      <External href={VENUE.maps} className="btn btn-soft btn-block">
        Directions in Maps
      </External>
    </main>
  )
}

function FloorPlan({ areas, sel, onPick, label }: { areas: Area[]; sel?: string; onPick: (id: string) => void; label: string }) {
  const h = Math.max(...areas.map((a) => a.y + a.h)) + 10
  return (
    <svg className="floor-plan" viewBox={`0 0 340 ${h}`} role="img" aria-label={label}>
      {areas.map((a) => {
        const on = a.id === sel
        const words = a.name.split(' ')
        const lines = a.w < 90 && words.length > 1 ? [words.slice(0, -1).join(' '), words[words.length - 1]] : [a.name]
        return (
          <g key={a.id} className={`fp-area fp-${a.kind}${on ? ' on' : ''}`} onClick={() => a.kind !== 'way' && onPick(a.id)}>
            <rect x={a.x} y={a.y} width={a.w} height={a.h} rx={8} />
            <text x={a.x + a.w / 2} y={a.y + a.h / 2 - (lines.length - 1) * 7 + (on && a.h > 40 ? 8 : 0)} textAnchor="middle" dominantBaseline="middle">
              {lines.map((l, i) => (
                <tspan key={i} x={a.x + a.w / 2} dy={i ? 14 : 0}>
                  {l}
                </tspan>
              ))}
            </text>
            {on && a.h > 40 && (
              <path
                transform={`translate(${a.x + a.w / 2 - 7} ${a.y + a.h / 2 - 26}) scale(0.6)`}
                d="M12 2a8 8 0 0 0-8 8c0 5.4 7 11.5 7.3 11.8a1 1 0 0 0 1.4 0C13 21.5 20 15.4 20 10a8 8 0 0 0-8-8Zm0 11a3 3 0 1 1 0-6 3 3 0 0 1 0 6Z"
                className="fp-pin"
              />
            )}
          </g>
        )
      })}
    </svg>
  )
}
