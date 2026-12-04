import { sessions, type Session, type Talk } from './data'

/** Talks where the user's card name is listed as a presenter. */
export function myTalks(name: string): { session: Session; talk: Talk }[] {
  const n = name.trim().toLowerCase()
  if (!n) return []
  const out: { session: Session; talk: Talk }[] = []
  for (const s of sessions) for (const t of s.talks) if (t.presenters.some((p) => p.name.toLowerCase() === n)) out.push({ session: s, talk: t })
  return out
}

export const OFFICIAL_SITE = 'https://chi2027.acm.org/'
export const OFFICIAL_ATTENDEES = 'https://chi2027.acm.org/attendees/'
export const OFFICIAL_PROGRAMME = 'https://programs.sigchi.org/'
export const VENUE = {
  name: 'David L. Lawrence Convention Center',
  address: '1000 Fort Duquesne Blvd, Pittsburgh, PA 15222',
  maps: 'https://www.google.com/maps/search/?api=1&query=David+L.+Lawrence+Convention+Center+Pittsburgh',
}
