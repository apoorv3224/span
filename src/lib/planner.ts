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
  /** The block is a rest block (chosen by the user or planned for them). */
  rest: boolean
  autoRest: boolean
  /** Newcomer meet-ups and big shared moments in breaks, lunch and evenings. */
  extras: Session[]
}

const blockKey = (day: string, block: string) => `${day}.${block}`

function score(s: Session, p: Prefs): number {
  if (s.presenting) return 1000
  if (s.newcomer && p.firstChi && p.newcomerSessions) return 900
  let n = s.topics.filter((t) => p.topics.includes(t)).length * 10
  if (presenterMatch(s, p)) n += 15
  if (p.energy === 'low') n += (s.walkMin <= 4 ? 3 : 0) + (s.seats >= 300 ? 2 : 0)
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
  if (s.newcomer && p.firstChi && p.newcomerSessions) return { reason: 'Kept because you’re new here', locked: true }
  const who = presenterMatch(s, p)
  if (who) return { reason: `${who} is presenting here`, locked: false }
  const hits = s.topics.filter((t) => p.topics.includes(t))
  if (hits.length >= 2) return { reason: `Matches ${hits.length} of your topics`, locked: false }
  if (hits.length === 1) return { reason: `Matches your topic: ${topicName(hits[0])}`, locked: false }
  if (p.energy === 'low' && s.walkMin <= 4) return { reason: 'Short walk, easy on your energy', locked: false }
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
    const base: PlannedBlock = { key, day, block, options: [], rest: false, autoRest: false, extras: [] }

    if (block.kind !== 'session') {
      base.extras = all.filter((s) => (s.newcomer && prefs.firstChi && prefs.newcomerSessions) || s.bigMoment)
      return base
    }

    const plenary = all.find((s) => s.plenary)
    if (plenary) {
      busyRun++
      return { ...base, plenary }
    }

    const ranked = rank(day.id, block.id, prefs).filter((s) => !(edit.removed ?? []).includes(s.id))
    let top = ranked.slice(0, 3)
    if (edit.order) {
      const ordered = edit.order.map((id) => top.find((s) => s.id === id) ?? ranked.find((s) => s.id === id)).filter(Boolean) as Session[]
      const rest = top.filter((s) => !ordered.includes(s))
      top = [...ordered, ...rest].slice(0, 3)
    }
    const options = top.map((s) => ({ session: s, ...reasonFor(s, prefs) }))
    const mustStay = options.some((o) => o.locked)

    let rest = edit.rest === true
    let autoRest = false
    const limit = prefs.energy === 'high' ? 3 : 2
    if (edit.rest === undefined && prefs.planBreak && busyRun >= limit && !mustStay) {
      rest = true
      autoRest = true
    }
    if (rest && mustStay && edit.rest === undefined) rest = false
    busyRun = rest ? 0 : busyRun + 1
    return { ...base, options, rest, autoRest }
  })
}

export const dayById = (id: string) => days.find((d) => d.id === id) ?? days[0]

/** The user's 1st choice for a block, or the plenary item. */
export const firstChoice = (b: PlannedBlock): Session | undefined => (b.rest ? undefined : b.plenary ?? b.options[0]?.session)

export const ordinal = (i: number) => ['1st', '2nd', '3rd'][i] ?? `${i + 1}th`
