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
  /** Days the person is at CHI, by day id. */
  days: string[]
  /** Wants newcomer sessions kept in the plan. */
  newcomerSessions: boolean
}
/** role is the position, org the university or company. */
export type Card = { name: string; role: string; org?: string; from: string; askMeAbout: string; linkedin?: string; openToWork?: boolean; field?: string; languages?: string[]; firstChi?: boolean; photo?: string }
export type SavedPerson = Card & {
  id: string
  /** How we met: scanned their Span code, scanned their CHI badge, or they scanned mine. */
  source: 'span' | 'badge' | 'theyScanned'
  metAt: string
  note: string
  savedAt: string
}
export type ManualContrib = { id: string; kind: string; title: string; day: string; time: string; room: string; session?: string; track?: string }
export type Contribs = { confirmed: string[]; manual: ManualContrib[]; none?: boolean }
export type BlockEdit = { order?: string[]; removed?: string[]; rest?: boolean }
export type State = {
  card: Card
  prefs: Prefs
  plan: Record<string, BlockEdit>
  checklist: string[]
  people: SavedPerson[]
  /** The user pressed "I'm ready" on the arrival checklist. */
  ready: boolean
  /** Resume file name and size. The file itself is kept in its own storage key on this phone. */
  resume?: { name: string; size: number }
  /** The plan was just built: show the tentative-plan note on the agenda. */
  planFresh?: boolean
  storiesSeen: string[]
  /** The user closed the "people scanned your badge" note on Home. */
  badgeAlertClosed?: boolean
  /** Names of people who scanned my badge that I chose not to save. */
  dismissedScans?: string[]
  /** Profile photo, shrunk to 256 px, as a data URL. Never leaves the phone. */
  photo?: string
  /** What the user presents: programme talks they confirmed, and ones they added by hand. */
  contribs: Contribs
  /** Before-CHI tasks the user has finished: profile, talks. */
  tasks: string[]
  demoTime: string
  /** The 3 intro screens were seen or skipped. */
  introSeen?: boolean
  /** Last day: one word or line that stuck, per day id. */
  words?: Record<string, string>
  /** Last day: speakers the user marked as thanked. */
  thanked?: string[]
  /** After CHI: yes, ask me next year to meet a first-timer. */
  bridge?: boolean
}

export const KENJI: Card = {
  name: 'Kenji Park',
  role: 'PhD student',
  org: 'Seoul National University',
  from: 'South Korea',
  askMeAbout: 'Accessible maps, blind navigation, Korean food in Pittsburgh',
  linkedin: 'https://www.linkedin.com/in/kenji-park-demo',
  openToWork: true,
  field: 'Accessibility',
  languages: ['Korean', 'English'],
}

export const EMPTY_CARD: Card = { name: '', role: '', org: '', from: '', askMeAbout: '' }

const defaults: State = {
  card: EMPTY_CARD,
  prefs: { topics: [], people: [], firstChi: true, meetups: [], energy: 'medium', planBreak: true, days: ['mon', 'tue', 'wed', 'thu', 'fri'], newcomerSessions: true },
  plan: {},
  checklist: [],
  people: [],
  ready: false,
  tasks: [],
  storiesSeen: [],
  contribs: { confirmed: [], manual: [] },
  demoTime: 'before',
}

const KEY = 'span.v3'
let state: State = load()
const listeners = new Set<() => void>()

function load(): State {
  try {
    const raw = localStorage.getItem(KEY)
    if (raw) {
      const parsed = JSON.parse(raw)
      const saved = { ...defaults, ...parsed, prefs: { ...defaults.prefs, ...parsed.prefs } } as State
      // Day 3 and Day 4 are no longer demo states: open those phones on Day 2.
      if (saved.demoTime === 'wed' || saved.demoTime === 'thu') saved.demoTime = 'tue'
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

/** Start over: clears everything Span saved on this phone. */
export function resetAll() {
  try {
    localStorage.removeItem(KEY)
    localStorage.removeItem(RESUME_KEY)
  } catch {
    /* ignore */
  }
  setState(() => ({ ...defaults, demoTime: state.demoTime }))
}

export const RESUME_KEY = 'span.resume'

/** A LinkedIn link we are happy to show and open: https and linkedin.com only. */
export function cleanLinkedIn(v?: string): string {
  if (!v) return ''
  let u = v.trim()
  if (!u) return ''
  if (!/^https?:\/\//i.test(u)) u = 'https://' + u
  try {
    const url = new URL(u)
    if (url.protocol !== 'https:' && url.protocol !== 'http:') return ''
    if (!/(^|\.)linkedin\.com$/i.test(url.hostname)) return ''
    url.protocol = 'https:'
    return url.toString()
  } catch {
    return ''
  }
}
