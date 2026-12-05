import programme from '../../data/programme.json'

export type Person = { name: string; org: string }
export type Talk = { title: string; time: string; presenters: Person[]; video: boolean; abstract: string }
export type Session = {
  id: string
  day: string
  block: string
  title: string
  type: string
  topics: string[]
  newcomer: boolean
  bigMoment: boolean
  plenary?: boolean
  presenting?: boolean
  meetup?: boolean
  room: string
  level: string
  seats: number
  walkMin: number
  chair: { name: string; email: string }
  summary: string
  talks: Talk[]
}
export type BlockKind = 'session' | 'break' | 'lunch' | 'evening'
export type Block = { id: string; start: string; end: string; kind: BlockKind; title?: string }
export type Highlight = { title: string; body: string; where?: string }
export type Day = { id: string; date: string; short: string; label: string; highlights: Highlight[]; blocks: Block[] }
export type Topic = { id: string; name: string; hidden?: boolean }

export const topics: Topic[] = programme.topics
export const days: Day[] = programme.days as Day[]
export const sessions: Session[] = programme.sessions as Session[]
export const lunch = programme.lunch
export const conference = programme.conference

export const topicName = (id: string) => topics.find((t) => t.id === id)?.name ?? id
export const sessionById = (id: string) => sessions.find((s) => s.id === id)
export const sessionsIn = (day: string, block: string) => sessions.filter((s) => s.day === day && s.block === block)

/** Small rooms fill fast. */
export const SMALL_ROOM = 100
export const isSmall = (s: Session) => s.seats <= SMALL_ROOM

export const toMin = (hhmm: string) => {
  const [h, m] = hhmm.split(':').map(Number)
  return h * 60 + m
}
export const durationLabel = (b: Block) => {
  const d = toMin(b.end) - toMin(b.start)
  const h = Math.floor(d / 60)
  const m = d % 60
  return h ? `${h} h${m ? ` ${m}` : ''}` : `${m} min`
}
