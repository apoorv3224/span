import { useSyncExternalStore } from 'react'

/**
 * Everything the user enters lives only in this browser (localStorage).
 * Nothing is ever sent to a server.
 */

export type Energy = 'high' | 'medium' | 'low'
export type Prefs = {
  topics: string[]
  people: string[]
  firstChi: boolean
  meetups: string[]
  energy: Energy
  planBreak: boolean
}
/** role is the position, org the university or company. */
export type Card = { name: string; role: string; org?: string; from: string; askMeAbout: string }
export type SavedPerson = Card & {
  id: string
  /** How we met: scanned their Span code, scanned their CHI badge, or they scanned mine. */
  source: 'span' | 'badge' | 'theyScanned'
  metAt: string
  note: string
  savedAt: string
}
export type BlockEdit = { order?: string[]; removed?: string[]; rest?: boolean }
export type State = {
  card: Card
  prefs: Prefs
  plan: Record<string, BlockEdit>
  checklist: string[]
  people: SavedPerson[]
  /** The user pressed "I'm ready" on the arrival checklist. */
  ready: boolean
  /** Before-CHI tasks the user has finished: profile, talks. */
  tasks: string[]
  demoTime: string
}

export const KENJI: Card = {
  name: 'Kenji Park',
  role: 'PhD student',
  org: 'Seoul National University',
  from: 'Seoul, South Korea',
  askMeAbout: 'Accessible maps, blind navigation, Korean food in Pittsburgh',
}

const defaults: State = {
  card: KENJI,
  prefs: { topics: ['access', 'ai', 'health'], people: [], firstChi: true, meetups: [], energy: 'medium', planBreak: true },
  plan: {},
  checklist: [],
  people: [],
  ready: false,
  tasks: [],
  demoTime: 'before',
}

const KEY = 'span.v2'
let state: State = load()
const listeners = new Set<() => void>()

function load(): State {
  try {
    const raw = localStorage.getItem(KEY)
    if (raw) {
      const saved = { ...defaults, ...JSON.parse(raw) } as State
      // Older demo card had position and organisation in one field
      if (saved.card.role === 'PhD student, Seoul National University' && !saved.card.org) saved.card = KENJI
      return saved
    }
  } catch {
    /* ignore broken storage */
  }
  return defaults
}

export function setState(fn: (s: State) => State) {
  state = fn(state)
  try {
    localStorage.setItem(KEY, JSON.stringify(state))
  } catch {
    /* storage full or blocked: keep working in memory */
  }
  listeners.forEach((l) => l())
}

export function useStore<T>(select: (s: State) => T): T {
  return useSyncExternalStore(
    (l) => {
      listeners.add(l)
      return () => listeners.delete(l)
    },
    () => select(state),
  )
}

export const getState = () => state

export function editBlock(key: string, fn: (e: BlockEdit) => BlockEdit) {
  setState((s) => ({ ...s, plan: { ...s.plan, [key]: fn(s.plan[key] ?? {}) } }))
}

export function savePerson(p: Omit<SavedPerson, 'id' | 'savedAt' | 'note'> & { note?: string }): SavedPerson {
  const existing = state.people.find((x) => x.name.toLowerCase() === p.name.toLowerCase())
  if (existing) return existing
  const person: SavedPerson = { note: '', ...p, id: `p${Date.now().toString(36)}`, savedAt: new Date().toISOString() }
  setState((s) => ({ ...s, people: [person, ...s.people] }))
  return person
}

export const markTask = (id: string) => setState((s) => (s.tasks.includes(id) ? s : { ...s, tasks: [...s.tasks, id] }))
