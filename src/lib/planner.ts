import { days, sessionsIn, topicName, type Block, type Day, type Session } from './data'
import type { BlockEdit, Prefs } from './store'

export type Option = { session: Session; reason: string; locked: boolean }
export type PlannedBlock = {
  key: string
  day: Day
  block: Block
  /** A plenary item (keynote, awards) that is the whole block. */
  plenary?: Session
  options: Option[]
  /** Every non-plenary session in the block, best fit first (for "Pick from this slot"). */
  ranked: Session[]
  /** The block is a rest block (chosen by the user or planned for them). */
  rest: boolean
  autoRest: boolean
  /** Why Span kept the slot free: after a run of sessions, or nothing here matches the user's interests. */
  restWhy?: 'busy' | 'nomatch'
  /** Newcomer meet-ups and big shared moments in breaks, lunch and evenings. */
  extras: Session[]
}

/** The poster and demo hall is a place to wander, not a talk to pick. */
export const isHall = (s: Session) => s.type === 'Posters and demos'

const blockKey = (day: string, block: string) => `${day}.${block}`

function score(s: Session, p: Prefs): number {
  if (s.presenting) return 1000
  if (s.newcomer && p.firstChi && p.newcomerSessions) return 900
  if (isHall(s)) return 5
  let n = s.topics.filter((t) => p.topics.includes(t)).length * 10
  if (presenterMatch(s, p)) n += 15
  if (p.energy === 'low') n += s.seats >= 300 ? 3 : 0
  if (p.energy === 'high') n += s.seats < 150 ? 1 : 0
  // stable tiebreak: bigger rooms first, easier to get a seat
  return n + s.seats / 10000
}

function presenterMatch(s: Session, p: Prefs): string | undefined {
  if (!p.people.length) return
  for (const t of s.talks)
    for (const pr of t.presenters)
      for (const q of p.people) {
        const ql = q.toLowerCase()
        if (pr.name.toLowerCase().includes(ql) || pr.org.toLowerCase().includes(ql)) return q
      }
}

export function reasonFor(s: Session, p: Prefs): { reason: string; locked: boolean } {
  if (s.presenting) return { reason: 'You’re presenting here', locked: true }
  if (isHall(s)) return { reason: 'Drop in any time, no seat needed', locked: false }
  if (s.newcomer && p.firstChi && p.newcomerSessions) return { reason: 'Kept because you’re new here', locked: true }
  const who = presenterMatch(s, p)
  if (who) return { reason: `${who} is presenting here`, locked: false }
  const hits = s.topics.filter((t) => p.topics.includes(t))
  if (hits.length >= 2) return { reason: `Matches ${hits.length} of your topics`, locked: false }
  if (hits.length === 1) return { reason: `Matches your topic: ${topicName(hits[0])}`, locked: false }
  if (s.seats >= 400) return { reason: 'Big room, easy to get a seat', locked: false }
  return { reason: 'Something new to explore', locked: false }
}

/** Ranked options for one session block, before user edits. */
export function rank(day: string, block: string, p: Prefs): Session[] {
  return sessionsIn(day, block)
    .filter((s) => !s.plenary)
    .sort((a, b) => score(b, p) - score(a, p))
}

export function planDay(day: Day, prefs: Prefs, plan: Record<string, BlockEdit>): PlannedBlock[] {
  let busyRun = 0
  return day.blocks.map((block) => {
    const key = blockKey(day.id, block.id)
    const edit = plan[key] ?? {}
    const all = sessionsIn(day.id, block.id)
    const base: PlannedBlock = { key, day, block, options: [], ranked: [], rest: false, autoRest: false, extras: [] }

    if (block.kind !== 'session') {
      base.extras = all.filter((s) => (s.newcomer && prefs.firstChi && prefs.newcomerSessions) || s.bigMoment)
      return base
    }

    const plenary = all.find((s) => s.plenary)
    if (plenary) {
      // A plenary can be taken off too; it is never rested automatically.
      const rest = edit.rest === true
      busyRun = rest ? 0 : busyRun + 1
      return { ...base, plenary, rest }
    }

    const removed = edit.removed ?? []
    const ranked = rank(day.id, block.id, prefs)
    // Once the user has edited a block, show exactly their picks: a removed option leaves a gap
    // (the block offers "Pick something else") instead of a new suggestion sliding in.
    let top = edit.order
      ? (edit.order.map((id) => ranked.find((s) => s.id === id)).filter((s) => s && !removed.includes(s.id)) as Session[])
      : ranked.filter((s) => !removed.includes(s.id)).slice(0, 3)
    // Sessions that must stay (presenting, newcomer events for first-timers) are always the 1st choice.
    const isLocked = (s: Session) => reasonFor(s, prefs).locked
    top = [...top.filter(isLocked), ...top.filter((s) => !isLocked(s))]
    const options = top.map((s) => ({ session: s, ...reasonFor(s, prefs) }))
    const mustStay = options.some((o) => o.locked)

    let rest = edit.rest === true
    let autoRest = false
    let restWhy: PlannedBlock['restWhy']
    const limit = prefs.energy === 'high' ? 3 : 2
    // Nothing in the slot matches the user's topics or people: suggest a break instead of filler.
    const matches = (s: Session) => s.topics.some((t) => prefs.topics.includes(t)) || !!presenterMatch(s, prefs)
    const noMatch = (prefs.topics.length > 0 || prefs.people.length > 0) && !ranked.some(matches)
    if (edit.rest === undefined && !mustStay && !edit.order && noMatch) {
      rest = true
      autoRest = true
      restWhy = 'nomatch'
    } else if (edit.rest === undefined && prefs.planBreak && busyRun >= limit && !mustStay) {
      rest = true
      autoRest = true
      restWhy = 'busy'
    }
    if (rest && mustStay && edit.rest === undefined) rest = false
    busyRun = rest ? 0 : busyRun + 1
    return { ...base, options, ranked, rest, autoRest, restWhy: autoRest ? restWhy : undefined }
  })
}

export const dayById = (id: string) => days.find((d) => d.id === id) ?? days[0]

/** The user's 1st choice for a block, or the plenary item. */
export const firstChoice = (b: PlannedBlock): Session | undefined => (b.rest ? undefined : b.plenary ?? b.options[0]?.session)

export const ordinal = (i: number) => ['1st', '2nd', '3rd'][i] ?? `${i + 1}th`
