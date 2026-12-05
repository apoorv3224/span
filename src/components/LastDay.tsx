import { useCallback, useState } from 'react'
import { Check, ChevronRight, Copy, HeartHandshake, NotebookPen, ScanLine } from 'lucide-react'
import { Mascot } from './Mascot'
import { Sheet } from './Sheet'
import { days, sessions } from '../lib/data'
import { planDay } from '../lib/planner'
import { setState, useStore } from '../lib/store'
import type { Now } from '../lib/time'

const toMin = (hhmm: string) => {
  const [h, m] = hhmm.split(':').map(Number)
  return h * 60 + m
}

/** Day 5: the mascot says goodbye, with the closing keynote as the moment to do it. */
export function LastDayHello({ now }: { now: Now }) {
  const day = days[now.dayIndex]
  const closing = sessions.find((s) => s.day === day.id && s.plenary && /closing/i.test(s.title))
  const block = closing && day.blocks.find((b) => b.id === closing.block)
  const over = block && toMin(block.end) <= now.minutes
  const people = useStore((s) => s.people.length)
  return (
    <section className="last-day" aria-labelledby="last-h">
      <Mascot pose={over ? 'cheer' : 'wave'} size={84} className="last-mascot" />
      <div className="last-bubble">
        <h2 id="last-h">{over ? 'That’s a wrap. Safe travels!' : 'Last day! Time for one more hello.'}</h2>
        <p>
          {closing && block && !over
            ? `The closing keynote at ${block.start} is a good moment to say goodbye to the people you met.`
            : 'Your week stays saved on this phone. Tomorrow, Span shows you your CHI recap.'}
        </p>
        {people > 0 && (
          <p className="last-stat">
            You saved <strong>{people}</strong> {people === 1 ? 'person' : 'people'} this week.
          </p>
        )}
      </div>
    </section>
  )
}

type Open = 'reflect' | 'thank' | null

/** Day 5: three small things to do before leaving. Each one is a real action, not a checklist. */
export function BeforeYouGo({ now }: { now: Now }) {
  const [open, setOpen] = useState<Open>(null)
  const close = useCallback(() => setOpen(null), [])
  const words = useStore((s) => s.words) ?? {}
  const thanked = useStore((s) => s.thanked) ?? []
  const myDays = useStore((s) => s.prefs.days)
  const soFar = days.slice(0, now.dayIndex + 1).filter((d) => myDays.includes(d.id))
  const filled = soFar.filter((d) => words[d.id]?.trim()).length

  return (
    <section className="section" aria-labelledby="bye-h">
      <h2 id="bye-h">Before you go</h2>
      <ul className="card bye-list">
        <li>
          <button className="bye-row" onClick={() => setOpen('reflect')} aria-haspopup="dialog">
            <span className={`tile-icon${filled === soFar.length && filled ? ' done' : ''}`} aria-hidden="true">
              {filled === soFar.length && filled ? <Check size={18} /> : <NotebookPen size={18} />}
            </span>
            <span className="bye-text">
              <strong>Reflect on each day</strong>
              <span className="meta">
                One line per day · {filled} of {soFar.length} done
              </span>
            </span>
            <ChevronRight size={20} aria-hidden="true" />
          </button>
        </li>
        <li>
          <a className="bye-row" href="#/scan/camera">
            <span className="tile-icon" aria-hidden="true">
              <ScanLine size={18} />
            </span>
            <span className="bye-text">
              <strong>Swap cards with one more person</strong>
              <span className="meta">Scan a badge or a Span code</span>
            </span>
            <ChevronRight size={20} aria-hidden="true" />
          </a>
        </li>
        <li>
          <button className="bye-row" onClick={() => setOpen('thank')} aria-haspopup="dialog">
            <span className={`tile-icon${thanked.length ? ' done' : ''}`} aria-hidden="true">
              {thanked.length ? <Check size={18} /> : <HeartHandshake size={18} />}
            </span>
            <span className="bye-text">
              <strong>Thank one speaker</strong>
              <span className="meta">{thanked.length ? `You thanked ${thanked[0]}` : 'Whose talk stayed with you?'}</span>
            </span>
            <ChevronRight size={20} aria-hidden="true" />
          </button>
        </li>
      </ul>
      {open === 'reflect' && <ReflectSheet dayIds={soFar.map((d) => d.id)} onClose={close} />}
      {open === 'thank' && <ThankSheet now={now} onClose={close} />}
    </section>
  )
}

function ReflectSheet({ dayIds, onClose }: { dayIds: string[]; onClose: () => void }) {
  const saved = useStore((s) => s.words) ?? {}
  const [draft, setDraft] = useState<Record<string, string>>(saved)
  const save = () => {
    setState((s) => ({ ...s, words: { ...(s.words ?? {}), ...draft } }))
    onClose()
  }
  return (
    <Sheet title="Reflect on each day" onClose={onClose}>
      <p className="meta">One word or one line that stuck with you. It stays on this phone and shows up in your recap.</p>
      <div className="reflect-list">
        {dayIds.map((id, i) => {
          const d = days.find((x) => x.id === id)!
          return (
            <div className="field" key={id}>
              <label htmlFor={`w-${id}`}>
                Day {days.indexOf(d) + 1} · {d.label}
              </label>
              <input
                id={`w-${id}`}
                className="input"
                maxLength={80}
                value={draft[id] ?? ''}
                onChange={(e) => setDraft({ ...draft, [id]: e.target.value })}
                placeholder={['For example: care', 'For example: trust', 'For example: “measure what matters”', 'For example: repair', 'For example: bridges'][i % 5]}
              />
            </div>
          )
        })}
      </div>
      <button className="btn btn-dark btn-block" onClick={save}>
        <Check size={18} aria-hidden="true" /> Save
      </button>
    </Sheet>
  )
}

/** Speakers from the talks in the user's plan so far. Thanking is done in person or by message; Span drafts the note. */
function ThankSheet({ now, onClose }: { now: Now; onClose: () => void }) {
  const prefs = useStore((s) => s.prefs)
  const plan = useStore((s) => s.plan)
  const thanked = useStore((s) => s.thanked) ?? []
  const [copied, setCopied] = useState('')
  const seen = new Map<string, { speaker: string; org: string; talk: string }>()
  for (const d of days.slice(0, now.dayIndex + 1)) {
    if (!prefs.days.includes(d.id)) continue
    for (const b of planDay(d, prefs, plan)) {
      const s = b.rest ? undefined : b.plenary ?? b.options[0]?.session
      if (!s) continue
      for (const t of s.talks) for (const p of t.presenters) if (!seen.has(p.name) && !/volunteer|team|committee/i.test(`${p.name} ${p.org}`)) seen.set(p.name, { speaker: p.name, org: p.org, talk: t.title })
    }
  }
  const list = [...seen.values()].slice(0, 12)
  const note = (x: { speaker: string; talk: string }) => `Hi ${x.speaker.split(' ')[0]}, thank you for your talk “${x.talk}” at CHI 2027. It stayed with me.`
  const copy = async (x: { speaker: string; talk: string }) => {
    try {
      await navigator.clipboard.writeText(note(x))
      setCopied(x.speaker)
    } catch {
      setCopied('')
    }
    setState((s) => ({ ...s, thanked: [...new Set([x.speaker, ...(s.thanked ?? [])])] }))
  }
  return (
    <Sheet title="Thank one speaker" onClose={onClose}>
      <p className="meta">Speakers from the talks in your plan. Say it in person, or copy a short note to send.</p>
      <ul className="thank-list">
        {list.map((x) => {
          const done = thanked.includes(x.speaker)
          return (
            <li key={x.speaker}>
              <span className="thank-text">
                <strong>{x.speaker}</strong>
                <span className="meta">
                  {x.org} · {x.talk}
                </span>
              </span>
              <button className="btn btn-soft btn-sm" onClick={() => copy(x)} aria-label={`Copy a thank-you note for ${x.speaker}`}>
                {done ? <Check size={16} aria-hidden="true" /> : <Copy size={16} aria-hidden="true" />} {copied === x.speaker ? 'Copied' : done ? 'Thanked' : 'Copy note'}
              </button>
            </li>
          )
        })}
        {list.length === 0 && <li className="meta">Plan your agenda to see the speakers you heard.</li>}
      </ul>
      <p className="sr-only" role="status">
        {copied ? `Note for ${copied} copied.` : ''}
      </p>
    </Sheet>
  )
}
