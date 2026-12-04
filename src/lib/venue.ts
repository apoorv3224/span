/**
 * A simple, not-to-scale site map of the venue for the demo.
 * Real floor plans would come from the venue or the CHI organisers.
 */
export type Area = { id: string; name: string; x: number; y: number; w: number; h: number; kind: 'room' | 'food' | 'service' | 'way'; note?: string }
export type Floor = { id: string; name: string; short: string; areas: Area[]; note?: string }

const room = (n: string, x: number, y: number, w = 74, h = 50): Area => ({ id: `room-${n}`, name: `Room ${n}`, x, y, w, h, kind: 'room' })

export const FLOORS: Floor[] = [
  {
    id: 'l1',
    name: 'Level 1',
    short: 'L1',
    areas: [
      { id: 'hall-a', name: 'Hall A', x: 10, y: 10, w: 200, h: 130, kind: 'room', note: 'Big sessions, demos and posters' },
      { id: 'hall-b-foyer', name: 'Hall B foyer', x: 220, y: 10, w: 110, h: 80, kind: 'room', note: 'Meet-ups and receptions' },
      { id: 'registration', name: 'Badges', x: 220, y: 100, w: 110, h: 40, kind: 'service', note: 'Badges from 07:30 on Monday' },
      { id: 'lunch', name: 'Lunch desk', x: 10, y: 150, w: 100, h: 40, kind: 'food', note: 'Lunch boxes, about $18. Buy in the morning' },
      { id: 'coffee', name: 'Coffee', x: 120, y: 150, w: 90, h: 40, kind: 'food', note: 'Coffee and snacks at every break' },
      { id: 'lifts-1', name: 'Lifts, toilets', x: 220, y: 150, w: 110, h: 40, kind: 'service', note: 'Step-free lifts to every level' },
      { id: 'entrance', name: 'Main entrance', x: 10, y: 200, w: 320, h: 30, kind: 'way', note: 'Fort Duquesne Blvd' },
    ],
  },
  {
    id: 'l3',
    name: 'Level 3',
    short: 'L3',
    areas: [
      room('301', 10, 10),
      room('302', 92, 10),
      room('304', 174, 10),
      room('306', 256, 10),
      room('311', 10, 66),
      room('315', 92, 66),
      room('316', 174, 66),
      room('317', 256, 66),
      { id: 'corridor-3', name: 'Corridor', x: 10, y: 122, w: 320, h: 20, kind: 'way' },
      room('319', 10, 148),
      room('320', 92, 148),
      room('321', 174, 148),
      { id: 'quiet', name: 'Quiet room', x: 256, y: 148, w: 74, h: 50, kind: 'service', note: 'Low light, no talking. Open all day' },
      { id: 'coffee-3', name: 'Coffee', x: 10, y: 204, w: 100, h: 30, kind: 'food', note: 'Coffee and snacks at every break' },
      { id: 'lifts-3', name: 'Lifts, toilets', x: 120, y: 204, w: 110, h: 30, kind: 'service', note: 'Step-free lifts to every level' },
      { id: 'nursing', name: 'Nursing room', x: 240, y: 204, w: 90, h: 30, kind: 'service', note: 'Private, with a fridge and sink' },
    ],
  },
  {
    id: 'l4',
    name: 'Level 4',
    short: 'L4',
    areas: [
      { id: 'ballroom', name: 'Spirit of Pittsburgh Ballroom', x: 10, y: 10, w: 320, h: 140, kind: 'room', note: 'Keynotes and awards' },
      { id: 'foyer-4', name: 'Ballroom foyer, coffee', x: 10, y: 160, w: 210, h: 40, kind: 'food', note: 'Coffee before keynotes' },
      { id: 'lifts-4', name: 'Lifts, toilets', x: 230, y: 160, w: 100, h: 40, kind: 'service', note: 'Step-free lifts to every level' },
      { id: 'terrace', name: 'River terrace', x: 10, y: 210, w: 320, h: 24, kind: 'way', note: 'Outdoor seating with a view' },
    ],
  },
  {
    id: 'off',
    name: 'Off site',
    short: 'Off',
    note: 'Shuttle buses leave from the main entrance on Level 1 every 10 minutes from 18:30.',
    areas: [{ id: 'carnegie', name: 'Carnegie Science Center', x: 10, y: 10, w: 320, h: 120, kind: 'room', note: '10 minutes by shuttle. CHI party on Wednesday' }],
  },
]

/** Which area a programme room name points to. */
export function areaForRoom(roomName: string): { floor: Floor; area: Area } | undefined {
  const r = roomName.toLowerCase()
  for (const floor of FLOORS)
    for (const area of floor.areas) {
      const n = area.name.toLowerCase()
      if (n === r || (area.id === 'ballroom' && r.includes('ballroom')) || (area.id === 'carnegie' && r.includes('carnegie'))) return { floor, area }
    }
  return undefined
}

export function findArea(id: string): { floor: Floor; area: Area } | undefined {
  for (const floor of FLOORS) {
    const area = floor.areas.find((a) => a.id === id)
    if (area) return { floor, area }
  }
  return undefined
}

/** Link to the site map with a room highlighted. */
export const mapHref = (roomName: string) => {
  const hit = areaForRoom(roomName)
  return hit ? `#/map/${hit.area.id}` : '#/map'
}
