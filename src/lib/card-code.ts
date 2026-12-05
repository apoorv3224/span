import { cleanLinkedIn, type Card } from './store'

/**
 * A Span code carries only the small card, as short JSON. Nothing is stored on a server.
 * Example: {"span":1,"n":"Kenji Park","r":"PhD student","f":"Seoul","a":"Accessible maps"}
 */
/** A photo is too big for a QR code, so it is never in the code. */
export function encodeCard(c: Card, firstChi?: boolean): string {
  return JSON.stringify({ span: 1, c: firstChi === undefined ? undefined : firstChi ? 1 : 0, n: c.name, r: c.role, o: c.org ?? '', f: c.from, a: c.askMeAbout, l: cleanLinkedIn(c.linkedin), w: c.openToWork ? 1 : 0, s: c.field ?? '', g: (c.languages ?? []).join(',') })
}

export type Decoded = { kind: 'span'; card: Card } | { kind: 'badge'; raw: string }

const clip = (v: unknown, max: number) => (typeof v === 'string' ? v.slice(0, max) : '')

export function decodeCode(raw: string): Decoded {
  try {
    const o = JSON.parse(raw)
    if (o && o.span === 1 && typeof o.n === 'string' && o.n.trim()) {
      return { kind: 'span', card: { name: clip(o.n, 60), role: clip(o.r, 80), org: clip(o.o, 80), from: clip(o.f, 60), askMeAbout: clip(o.a, 120), linkedin: cleanLinkedIn(clip(o.l, 200)), openToWork: o.w === 1, field: clip(o.s, 60), languages: clip(o.g, 120).split(',').map((x) => x.trim()).filter(Boolean).slice(0, 6), firstChi: o.c === 1 ? true : o.c === 0 ? false : undefined } }
    }
  } catch {
    /* not a Span code */
  }
  // Anything else is treated as a CHI badge QR. Reading real badges needs the CHI badge system,
  // so the demo turns it into a demo attendee.
  return { kind: 'badge', raw }
}

const DEMO_BADGES: Card[] = [
  { name: 'Nomvula Dlamini', role: 'Researcher', org: 'University of Cape Town', from: 'Cape Town, South Africa', askMeAbout: 'Community health apps, isiZulu interfaces', field: 'Health', languages: ['English', 'isiZulu'], firstChi: true, linkedin: 'https://www.linkedin.com/in/nomvula-dlamini-demo' },
  { name: 'Lukas Becker', role: 'UX researcher', org: 'ETH Zürich', from: 'Zürich, Switzerland', askMeAbout: 'Haptics, VR for training', field: 'Haptics', languages: ['German', 'English'], openToWork: true, firstChi: false },
  { name: 'Priya Nair', role: 'Assistant professor', org: 'IIT Bombay', from: 'Mumbai, India', askMeAbout: 'Accessible education, sign language', field: 'Accessibility', languages: ['English', 'Hindi', 'Marathi'], firstChi: false, linkedin: 'https://www.linkedin.com/in/priya-nair-demo' },
]

/** Demo: a stable attendee for a badge code, so the same badge gives the same person. */
export function demoBadgePerson(raw: string): Card {
  let h = 0
  for (const ch of raw) h = (h * 31 + ch.charCodeAt(0)) >>> 0
  return DEMO_BADGES[h % DEMO_BADGES.length]
}
